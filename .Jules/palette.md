## 2024-05-22 - Inventory Accessibility Refactor
**Learning:** Interactive elements implemented as `div`s with click listeners often fail to handle clicks on child elements unless `pointer-events: none` is used or event delegation checks `closest()`. Converting to semantic `<button>` elements with `closest()` in the handler solves this while providing free keyboard accessibility.
**Action:** When refactoring custom interactive elements, always use semantic HTML (buttons) and verify click targets on children.
