## 2025-02-28 - Inventory Accessibility
**Learning:** Vanilla JS apps that rebuild DOM via `innerHTML` need explicit re-initialization of accessibility attributes. Also, focus management is critical when replacing elements.
**Action:** Always call UI update methods in constructors and use `.closest()` for event delegation on dynamic elements.
