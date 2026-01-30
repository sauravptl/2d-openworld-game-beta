## 2024-05-22 - Semantic Elements vs Event Delegation
**Learning:** Using `div`s for interactive elements like inventory slots required complex event delegation logic (`e.target.closest`) that initially broke when the slot content became more complex (nested divs).
**Action:** Always start with semantic interactive elements (`<button>`) for clickable UI components. They handle click propagation more predictably and provide keyboard accessibility out of the box, avoiding the need to patch behavior with JavaScript later.
