# Palette's Journal

## 2024-05-22 - Converting Legacy Divs to Buttons
**Learning:** Converting interactive `div` elements to `button` elements in a vanilla JS app requires careful handling of internal click targets. Using `e.target.closest('button')` is essential because the click target might be a child `span` or `div`. Also, `display: block` on internal `span`s is needed to mimic `div` stacking behavior within a button.
**Action:** When refactoring for accessibility, always verify event delegation logic and ensure CSS resets (especially `appearance: none`, `border: none`, `padding: 0`, `font-family: inherit`) are applied to buttons to maintain the original design.
