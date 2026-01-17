## 2024-05-22 - Converting Interactive Divs to Buttons
**Learning:** When converting `div` elements to `button` elements for accessibility, `div` children inside the button (which are technically invalid HTML, though often rendered) can block click events on the button itself if the event listener checks `e.target` instead of `e.target.closest('button')`.
**Action:** Always use `e.target.closest('.interactive-class')` for delegated event handling on complex interactive elements, and consider using `span` with `display: block` instead of `div` inside buttons to maintain valid HTML semantics.
