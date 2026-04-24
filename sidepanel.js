// VertiBar - Side Panel Script
// IDE-style vertical tab management for Opera GX

const tabsList = document.getElementById('tabsList');
const searchInput = document.getElementById('searchInput');
const searchCount = document.getElementById('searchCount');
const footerInfo = document.getElementById('footerInfo');
const newTabBtn = document.getElementById('newTabBtn');

let allTabs = [];
let activeTabId = null;
let draggedTab = null;
let dragOverIndex = -1;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  document.title = 'VertiBar — Tab Panel';
  loadTabs();
  setupEventListeners();
});

function setupEventListeners() {
  // New tab button
  newTabBtn.addEventListener('click', () => {
    chrome.tabs.create({});
  });

  // Search input
  searchInput.addEventListener('input', debounce(handleSearch, 100));

  // Tab events
  chrome.tabs.onActivated.addListener(handleTabActivated);
  chrome.tabs.onCreated.addListener(handleTabCreated);
  chrome.tabs.onRemoved.addListener(handleTabRemoved);
  chrome.tabs.onUpdated.addListener(handleTabUpdated);
  chrome.tabs.onMoved.addListener(handleTabMoved);
}

// Load all tabs
async function loadTabs() {
  try {
    const tabs = await chrome.tabs.query({});
    allTabs = sortTabs(tabs);

    const activeTab = await chrome.tabs.query({ active: true, currentWindow: true });
    activeTabId = activeTab[0]?.id || null;

    renderTabs();
    updateFooter();
  } catch (error) {
    console.error('Failed to load tabs:', error);
  }
}

// Sort tabs: pinned first, then by index
function sortTabs(tabs) {
  return [...tabs].sort((a, b) => {
    if (a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }
    return a.index - b.index;
  });
}

// Render tabs
function renderTabs(filter = '') {
  const searchTerm = filter.toLowerCase();

  const filteredTabs = allTabs.filter(tab =>
    tab.title?.toLowerCase().includes(searchTerm) ||
    tab.url?.toLowerCase().includes(searchTerm)
  );

  tabsList.innerHTML = '';

  if (filteredTabs.length === 0) {
    tabsList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">∅</div>
        <div class="empty-text">${filter ? 'No tabs match your filter' : 'No tabs open'}</div>
      </div>
    `;
    searchCount.textContent = '';
    return;
  }

  // Update search count if filtering
  if (filter) {
    searchCount.textContent = `${filteredTabs.length}/${allTabs.length}`;
  } else {
    searchCount.textContent = '';
  }

  filteredTabs.forEach((tab, index) => {
    const tabElement = createTabElement(tab, index);
    tabsList.appendChild(tabElement);
  });
}

// Create a tab element
function createTabElement(tab, index) {
  const div = document.createElement('div');
  div.className = `tab-item ${tab.active ? 'active' : ''} ${tab.pinned ? 'pinned' : ''}`;
  div.dataset.tabId = tab.id;
  div.draggable = true;

  // Favicon
  const favicon = document.createElement('div');
  favicon.className = 'tab-favicon';

  if (tab.favIconUrl) {
    const img = document.createElement('img');
    img.src = tab.favIconUrl;
    img.alt = '';
    img.onerror = () => {
      img.style.display = 'none';
      favicon.textContent = getDomainInitials(tab.url);
    };
    favicon.appendChild(img);
  } else {
    favicon.textContent = getDomainInitials(tab.url);
  }

  // Title
  const title = document.createElement('div');
  title.className = 'tab-title';
  title.textContent = tab.title || 'Untitled';

  // Indicators
  const indicators = document.createElement('div');
  indicators.className = 'tab-indicators';

  if (tab.pinned) {
    const pinIndicator = document.createElement('span');
    pinIndicator.className = 'tab-indicator indicator-pin';
    pinIndicator.textContent = '📌';
    indicators.appendChild(pinIndicator);
  }

  if (tab.mutedInfo && tab.mutedInfo.muted) {
    const mutedIndicator = document.createElement('span');
    mutedIndicator.className = 'tab-indicator indicator-muted';
    mutedIndicator.textContent = '🔇';
    indicators.appendChild(mutedIndicator);
  }

  // Close button
  const closeBtn = document.createElement('button');
  closeBtn.className = 'tab-close';
  closeBtn.innerHTML = '×';
  closeBtn.title = 'Close tab';
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    chrome.tabs.remove(tab.id);
  });

  // Assemble
  div.appendChild(favicon);
  div.appendChild(title);
  div.appendChild(indicators);
  div.appendChild(closeBtn);

  // Click to activate
  div.addEventListener('click', () => {
    chrome.tabs.update(tab.id, { active: true });
    // Also highlight the window if needed
    chrome.windows.update(tab.windowId, { focused: true });
  });

  // Drag events
  div.addEventListener('dragstart', (e) => handleDragStart(e, tab));
  div.addEventListener('dragend', handleDragEnd);
  div.addEventListener('dragover', (e) => handleDragOver(e, index));
  div.addEventListener('dragleave', handleDragLeave);
  div.addEventListener('drop', (e) => handleDrop(e, tab));

  return div;
}

// Get domain initials for fallback favicon
function getDomainInitials(url) {
  try {
    const hostname = new URL(url).hostname;
    const parts = hostname.split('.');
    if (parts.length >= 2) {
      return parts[parts.length - 2].charAt(0).toUpperCase();
    }
    return hostname.charAt(0).toUpperCase();
  } catch {
    return '?';
  }
}

// Handle search
function handleSearch(e) {
  renderTabs(e.target.value);
}

// Tab event handlers
function handleTabActivated(activeInfo) {
  activeTabId = activeInfo.tabId;
  // Update active state
  const tabElements = tabsList.querySelectorAll('.tab-item');
  tabElements.forEach(el => {
    const tabId = parseInt(el.dataset.tabId);
    el.classList.toggle('active', tabId === activeTabId);
  });
  updateFooter();
}

function handleTabCreated(tab) {
  allTabs.push(tab);
  allTabs = sortTabs(allTabs);
  renderTabs(searchInput.value);
  updateFooter();
}

function handleTabRemoved(tabId) {
  allTabs = allTabs.filter(t => t.id !== tabId);
  renderTabs(searchInput.value);
  updateFooter();
}

function handleTabUpdated(tabId, changeInfo, tab) {
  const index = allTabs.findIndex(t => t.id === tabId);
  if (index !== -1) {
    allTabs[index] = tab;
    renderTabs(searchInput.value);
  }
}

function handleTabMoved(tabId, moveInfo) {
  const index = allTabs.findIndex(t => t.id === tabId);
  if (index !== -1) {
    const tab = allTabs.splice(index, 1)[0];
    allTabs.splice(moveInfo.to, 0, tab);
    allTabs = sortTabs(allTabs);
    renderTabs(searchInput.value);
  }
}

// Drag and drop handlers
function handleDragStart(e, tab) {
  draggedTab = tab;
  e.target.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
  e.target.classList.remove('dragging');
  document.querySelectorAll('.tab-item').forEach(el => {
    el.classList.remove('drag-over');
  });
  draggedTab = null;
  dragOverIndex = -1;
}

function handleDragOver(e, index) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';

  const target = e.target.closest('.tab-item');
  if (target && draggedTab && target.dataset.tabId !== draggedTab.id.toString()) {
    target.classList.add('drag-over');
  }
}

function handleDragLeave(e) {
  const target = e.target.closest('.tab-item');
  if (target) {
    target.classList.remove('drag-over');
  }
}

function handleDrop(e, targetTab) {
  e.preventDefault();

  if (!draggedTab || draggedTab.id === targetTab.id) {
    return;
  }

  // Move tab in Chrome
  chrome.tabs.move(draggedTab.id, { index: targetTab.index });

  // Clean up
  document.querySelectorAll('.tab-item').forEach(el => {
    el.classList.remove('drag-over');
  });
}

// Update footer info
function updateFooter() {
  const pinned = allTabs.filter(t => t.pinned).length;
  const total = allTabs.length;
  const windowIds = [...new Set(allTabs.map(t => t.windowId))];
  footerInfo.innerHTML = `${total} tab${total !== 1 ? 's' : ''} · ${pinned} pinned · ${windowIds.length} window${windowIds.length !== 1 ? 's' : ''}`;
}

// Debounce utility
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
