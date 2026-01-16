## 2024-05-22 - Inventory Accessibility Refactor
**Learning:** Interactive UI elements implemented as `div`s with `innerHTML` injection require both semantic tag replacement (to `<button>`) and internal content refactoring (from `div` to `span`) to maintain HTML validity and accessibility.
**Action:** When retrofitting accessibility, always verify the internal structure of the component, not just the container tag, to ensure the resulting HTML structure is valid (e.g. no block elements inside buttons).
