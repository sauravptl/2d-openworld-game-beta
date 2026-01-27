# Palette's Journal

## 2024-05-22 - Accessibility in Canvas Games
**Learning:** Even in canvas-heavy games, the UI often relies on HTML overlays. Converting these to semantic elements (like buttons) provides huge accessibility wins without rewriting the game engine.
**Action:** Always check `div` elements with `onclick` or `cursor: pointer` and convert them to `<button>` or `<a>` with proper ARIA labels.
