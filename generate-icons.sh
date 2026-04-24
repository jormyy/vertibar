#!/bin/bash
# Generate PNG icons from SVG

echo "🎨 VertiBar Icon Generator"
echo ""

# Check if icon.svg exists
if [ ! -f "icon.svg" ]; then
  echo "❌ Error: icon.svg not found"
  exit 1
fi

# Try different tools
if command -v magick &> /dev/null; then
  echo "✓ Using ImageMagick (magick)..."
  magick icon.svg -resize 16x16 icon16.png
  magick icon.svg -resize 48x48 icon48.png
  magick icon.svg -resize 128x128 icon128.png
  echo "✓ Icons generated: icon16.png, icon48.png, icon128.png"
  exit 0
elif command -v convert &> /dev/null; then
  echo "✓ Using ImageMagick (convert)..."
  convert icon.svg -resize 16x16 icon16.png
  convert icon.svg -resize 48x48 icon48.png
  convert icon.svg -resize 128x128 icon128.png
  echo "✓ Icons generated: icon16.png, icon48.png, icon128.png"
  exit 0
elif command -v sips &> /dev/null; then
  echo "✓ Using sips (macOS)..."
  # sips can't convert SVG directly, so we'll need to suggest online tools
  echo "⚠️  sips doesn't support SVG conversion."
  echo ""
  echo "Please use an online tool like:"
  echo "  → https://svgtopng.com"
  echo "  → https://cloudconvert.com/svg-to-png"
  echo ""
  echo "Upload icon.svg and download at 16x16, 48x48, and 128x128 sizes."
  exit 1
else
  echo "❌ No suitable image conversion tool found."
  echo ""
  echo "Please install ImageMagick:"
  echo "  macOS:   brew install imagemagick"
  echo "  Ubuntu:  sudo apt-get install imagemagick"
  echo ""
  echo "Or use an online tool:"
  echo "  → https://svgtopng.com"
  echo "  → https://cloudconvert.com/svg-to-png"
  exit 1
fi
