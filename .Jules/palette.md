# Palette's Journal

This journal records CRITICAL UX and accessibility learnings.
Format: `## YYYY-MM-DD - [Title]` followed by `**Learning:**` and `**Action:**` sections.

## 2024-05-22 - [Interactive Elements Conversion]
**Learning:** Converting `div` elements to `button` elements for accessibility often introduces regression in text color and font inheritance, as user-agent styles for buttons override inherited styles. Also, empty states in verification can hide these regressions.
**Action:** Always include `color: inherit` and `font-family: inherit` when resetting button styles for custom components. Ensure verification covers populated states, not just empty states.
