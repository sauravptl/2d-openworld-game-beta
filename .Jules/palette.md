## 2024-05-22 - Inventory Accessibility Pattern
**Learning:** Interactive grid elements (inventory) were using non-semantic `div`s, making them inaccessible to keyboard and screen reader users.
**Action:** Use `<button>` for grid items, ensure `aria-label` describes content dynamically, and handle nested click targets with `closest()`.
