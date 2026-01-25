## 2025-05-01 - Div-based Interactive Elements via innerHTML
**Learning:** The application heavily relies on `innerHTML` to render interactive elements (like inventory slots) as `div`s, utilizing event delegation on the document body. This pattern makes standard accessibility (keyboard focus, ARIA) difficult to maintain as the DOM is constantly thrashed.
**Action:** When refactoring for accessibility, prioritize converting these container `div`s to semantic `<button>` elements and ensuring event delegation uses `.closest()` to handle the nested structure changes (e.g., spans inside buttons).
