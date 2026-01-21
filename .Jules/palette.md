## 2024-05-22 - Inventory Accessibility Refactor
**Learning:** `div` elements with click handlers are a common pattern in legacy/simple JS games but create significant accessibility barriers and interaction bugs (e.g., child elements blocking clicks). Converting to `<button>` solves both semantic and interaction issues (tab index, keyboard support) but requires careful CSS resets.
**Action:** Always check `e.target` handling in global listeners. If targeting a container, use `.closest()` or event delegation properly. Prefer semantic buttons over divs for clickable areas.
