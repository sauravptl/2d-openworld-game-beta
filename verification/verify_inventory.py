from playwright.sync_api import sync_playwright, expect

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context(viewport={'width': 800, 'height': 600})
    page = context.new_page()

    # Go to game
    page.goto("http://localhost:5173")

    # Wait for game to load
    page.wait_for_selector("#gameCanvas")

    # Check if slots are buttons
    slots = page.locator(".inventory-slot")

    # actually check tag name
    handle = slots.first.element_handle()
    tag_name = handle.evaluate("el => el.tagName")
    print(f"Slot tag name: {tag_name}")
    assert tag_name == "BUTTON"

    # Check default aria-label
    expect(slots.first).to_have_attribute("aria-label", "Empty inventory slot")
    print("Empty slot label verified.")

    # Add an item to inventory via console
    page.evaluate("""
        import('/js/gameState.js').then(m => {
            window.gameState = m.gameState;
            // Add health potion
            window.gameState.inventory.addItem({type: 'health', value: 1});
        })
    """)

    # Wait for UI update - check for filled class or just wait a bit
    page.wait_for_selector(".inventory-slot.filled")

    # Check new aria-label
    # item.type is 'health', count is 1. Logic: `${item.type}, quantity ${item.count}`
    # 'health', quantity 1
    filled_slot = slots.first
    expect(filled_slot).to_have_attribute("aria-label", "health, quantity 1")
    print("Filled slot label verified.")

    # Focus the slot to verify focus styles (visually in screenshot)
    filled_slot.focus()

    # Take screenshot
    page.screenshot(path="verification/inventory_check.png")
    print("Screenshot saved.")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
