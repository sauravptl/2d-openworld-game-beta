## 2025-05-20 - [Inventory Initialization]
**Learning:** Components wrapping static DOM elements (like `Inventory` wrapping `#inventory` slots) must explicitly synchronize state on instantiation. The `Inventory` class was missing an initial `updateUI()` call, leaving DOM elements without accessibility attributes until the first interaction.
**Action:** Ensure all UI-managing classes call their update/render method in the constructor to establish the correct initial accessible state (ARIA labels, disabled states, etc.).
