from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch()
    page = browser.new_page()
    page.goto("http://localhost:5173")

    # Wait for the inventory to be visible
    page.wait_for_selector("#inventory")

    # Verify inventory slots are now buttons
    slots = page.locator(".inventory-slot")
    count = slots.count()
    print(f"Found {count} inventory slots")

    for i in range(count):
        slot = slots.nth(i)
        # Check if it is a button tag
        is_button = slot.evaluate("el => el.tagName === 'BUTTON'")
        if is_button:
            print(f"Slot {i} is a <button>")
        else:
            print(f"Slot {i} is NOT a <button> (FAIL)")

        # Check ARIA label
        aria_label = slot.get_attribute("aria-label")
        print(f"Slot {i} aria-label: {aria_label}")

    # Take screenshot
    page.screenshot(path="verification/inventory_check.png")
    browser.close()

with sync_playwright() as playwright:
    run(playwright)
