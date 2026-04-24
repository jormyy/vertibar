# VertiBar — IDE-Style Vertical Tabs for Opera GX

A sleek, terminal-inspired browser extension that brings IDE-style vertical tab management to Opera GX.

## Aesthetic

**Tokyo Night Terminal** — Deep navy backgrounds, phosphor blue accents, monospace typography, subtle scanlines, and VS Code-inspired density. Designed for developers who live in their browser.

## Features

- **Vertical tab sidebar** — All tabs in a compact, scannable list
- **IDE aesthetics** — Dark theme with Tokyo Night colors and monospace font
- **Pin support** — Pinned tabs appear at the top with a pin indicator
- **Mute indicator** — See which tabs are muted at a glance
- **Drag to reorder** — Drag tabs to rearrange them
- **Tab search** — Filter tabs by title or URL instantly
- **Active tab highlighting** — Blue glow and border for the active tab
- **Keyboard shortcuts** — Focus search with natural tab flow
- **Multi-window support** — See tabs from all windows, grouped together
- **Compact footprint** — 36px rows like your favorite code editor

## Installation

### Step 1: Generate Icons

The SVG icon needs to be converted to PNGs. Use any of these methods:

**Using ImageMagick:**
```bash
convert icon.svg -resize 16x16 icon16.png
convert icon.svg -resize 48x48 icon48.png
convert icon.svg -resize 128x128 icon128.png
```

**Using online tools:**
- Visit [svgtopng.com](https://svgtopng.com) or [cloudconvert.com](https://cloudconvert.com/svg-to-png)
- Upload `icon.svg`
- Download at 16x16, 48x48, and 128x128 sizes
- Rename to `icon16.png`, `icon48.png`, `icon128.png`

### Step 2: Load in Opera GX

1. Open Opera GX
2. Navigate to `opera://extensions`
3. Enable **Developer mode** (toggle in top-right)
4. Click **Load unpacked**
5. Select the `vertibar` folder

### Step 3: Access VertiBar

- Click the VertiBar icon in the toolbar
- Click "Open Tab Panel" in the popup
- A vertical panel will open on the right side of your screen
- Click the icon again to close the panel

## Usage Tips

- **Hide native tabs**: For the full IDE experience, right-click the tab bar and select "Tab Bar" → "Hide"
- **Quick search**: Type in the search box to filter tabs instantly
- **Pin frequently used**: Pin your docs, dashboards, and tools to keep them at the top
- **Drag to organize**: Reorder tabs by dragging them to new positions

## Technical Details

- **Manifest Version**: V3
- **APIs Used**: `tabs`, `windows`
- **Permissions**: Minimal — only what's needed
- **Implementation**: Popup window positioned as sidebar (Opera GX doesn't support Side Panel API yet)
- **Styling**: Pure CSS with CSS custom properties for theming
- **Font**: Falls back from JetBrains Mono → SF Mono → Fira Code → Cascadia Code → Consolas → system monospace

## File Structure

```
vertibar/
├── manifest.json       # Extension manifest
├── background.js       # Service worker
├── popup.html          # Popup menu
├── popup.js            # Popup logic
├── sidepanel.html      # Panel markup
├── sidepanel.css       # Tokyo Night styling
├── sidepanel.js        # Tab management logic
├── icon.svg            # Source icon (convert to PNGs)
└── README.md           # This file
```

## Color Palette

| Role | Color | Hex |
|------|-------|-----|
| Background (deep) | Midnight Navy | `#0a0e14` |
| Background (surface) | Dark Navy | `#11161d` |
| Background (hover) | Slate | `#1a1f28` |
| Background (active) | Gradient Base | `#0f2027` |
| Accent | Phosphor Blue | `#89b4fa` |
| Text (primary) | Soft White | `#cdd6f4` |
| Text (secondary) | Muted Lavender | `#6c7086` |
| Pin | Soft Purple | `#cba6f7` |
| Mute | Soft Pink | `#f5c2e7` |
| Success | Soft Green | `#a6e3a1` |

## Known Limitations

- **Separate window**: The panel opens as a popup window, not integrated into the browser UI (Opera GX doesn't support the Side Panel API yet)
- **Manual positioning**: The panel tries to position itself on the right side, but you may need to adjust window placement
- **Native tabs can't be hidden**: Browser security prevents extensions from hiding the native tab bar. Users must manually hide it via Opera's menu.
- **Multi-window tabs**: Tabs from all windows appear together. Clicking a tab from another window will focus that window.

## License

MIT — Do whatever you want with it.

## Contributing

Ideas for improvements:
- Tab groups support
- Custom themes
- Tab stacks/nesting
- Tab sessions save/restore
- Keyboard navigation

---

Made for developers who live in their browser.
