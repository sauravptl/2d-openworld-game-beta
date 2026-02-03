## 2024-05-22 - Semantic Upgrade of Inventory
**Learning:** Converting `div` based interactive elements to `button` elements requires not just semantic tag changes but also explicit CSS resets (appearance, padding, margin, font inheritance) to match existing design, even if `box-sizing` is global. Also, inner content must be phrased content (e.g. `span`) to be valid HTML.
**Action:** When upgrading to semantic elements, always check for user-agent style interference and validate HTML nesting rules.
