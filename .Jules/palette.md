## 2024-05-22 - [Inventory Slots Accessibility]
**Learning:** Converting `div` based interactive elements to `button` elements requires careful CSS handling. Specifically, `flex-direction` needs to be considered if internal elements (like spans) rely on block behavior, and default button styles (padding, margin, font-family) must be reset to match the existing design.
**Action:** Always check `display` and `flex-direction` properties when refactoring flex containers, and explicitly inherit font properties for buttons.
