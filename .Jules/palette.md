## 2024-05-22 - Inventory Accessibility Refactor
**Learning:** Converting `div`-based interactive grids to `button` elements requires careful handling of internal content. `div` inside `button` is invalid HTML, so `span` with `display: block` must be used to maintain layout while strictly adhering to phrasing content rules.
**Action:** When refactoring interactive containers to semantic buttons, always check internal children and convert block-level elements to styled spans. Ensure click handlers use `.closest('button')` instead of target checks to support clicking on internal elements.
