
from playwright.sync_api import sync_playwright

def verify_inventory(page):
    page.goto("http://localhost:5173/index.html")

    # Wait for inventory to be visible
    page.wait_for_selector("#inventory")

    # Check if inventory slots are buttons
    slots = page.locator(".inventory-slot")
    count = slots.count()
    print(f"Found {count} inventory slots")

    for i in range(count):
        slot = slots.nth(i)
        # Verify tag name is button
        tag_name = slot.evaluate("el => el.tagName")
        print(f"Slot {i} tag name: {tag_name}")
        if tag_name.lower() != "button":
            raise Exception(f"Slot {i} is not a button!")

        # Verify aria-label
        aria_label = slot.get_attribute("aria-label")
        print(f"Slot {i} aria-label: {aria_label}")
        if not aria_label:
            raise Exception(f"Slot {i} missing aria-label!")

    # Take screenshot
    page.screenshot(path="verification/inventory.png")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        try:
            verify_inventory(page)
        finally:
            browser.close()
