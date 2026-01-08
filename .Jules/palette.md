## 2024-05-23 - Inventory Accessibility Retrofit
**Learning:** Vanilla JS games often rely on `div`s for UI, leading to poor accessibility. Converting to `<button>` requires robust CSS resets (`appearance: none`, `padding: 0`) and event delegation updates (`closest()`) to maintain visual fidelity and functionality.
**Action:** Always check `event.target` logic when refactoring from `div` to semantic elements, as children elements (like text spans) may become the click target.
