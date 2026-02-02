## 2024-05-23 - [Interaction Robustness]
**Learning:** Event delegation on complex components fails when children obscure the target. Clicking text inside a div-button didn't trigger the handler.
**Action:** Always use `.closest('.interactive-element')` instead of checking `.classList.contains()` on `e.target` directly.

## 2024-05-23 - [Semantic Controls]
**Learning:** Inventory slots implemented as `div`s lack native keyboard support and ARIA roles.
**Action:** Convert interactive `div`s to `<button>` elements and use `aria-label` to communicate state (empty vs filled) to screen readers.
