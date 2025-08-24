#!/bin/bash

echo "🚀 Starting Law Case Management System..."
echo ""
echo "Opening in your default web browser..."
echo ""

# Try to open with default browser
if command -v xdg-open > /dev/null; then
    # Linux
    xdg-open index.html
elif command -v open > /dev/null; then
    # macOS
    open index.html
else
    # Fallback
    echo "Please open index.html in your web browser manually"
fi

echo ""
echo "✅ App launched successfully!"
echo ""
echo "If the app doesn't open automatically:"
echo "1. Make sure all files are in the same folder"
echo "2. Try double-clicking index.html directly"
echo "3. Check if your browser supports HTML5"
echo ""
read -p "Press Enter to continue..."
