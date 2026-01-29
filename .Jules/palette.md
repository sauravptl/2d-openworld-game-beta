# Palette's Journal

## 2024-05-22 - Inventory Accessibility Refactor
**Learning:** The game used `div` elements for interactive inventory slots, relying on click events without keyboard support. Converting to `<button>` provided native accessibility but required aggressive CSS resets (`appearance: none`, `padding: 0`) to maintain the custom pixel-art aesthetic.
**Action:** When refactoring custom UI elements to semantic HTML in this codebase, immediately apply CSS resets to prevent user-agent styles from altering the design.
