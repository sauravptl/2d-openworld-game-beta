# Palette's Journal

## 2024-05-22 - Interactive Divs Pattern
**Learning:** Found critical accessibility anti-pattern where interactive inventory slots are `div`s with `onclick`, making them inaccessible to keyboard/screen reader users.
**Action:** Convert to `<button>` elements, reset styles to match design, and ensure event delegation handles nested elements via `closest()`.
