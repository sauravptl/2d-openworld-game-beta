## 2024-05-22 - Inventory Slot Accessibility
**Learning:** Converting interactive `div`s to `button`s requires robust CSS resets (appearance, border, padding, font) to match existing custom designs, but provides immediate keyboard/screen reader benefits.
**Action:** When refactoring custom interactive elements, always check for child elements in event handlers (use `closest()`) and verify visual regression with default UA styles.
