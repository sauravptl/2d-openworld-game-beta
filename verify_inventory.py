import os
from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    # Go to the game
    try:
        page.goto("http://localhost:5173")
    except Exception as e:
        print(f"Error loading page: {e}")
        return

    # Wait for the inventory to be visible
    try:
        page.wait_for_selector("#inventory", timeout=5000)
    except Exception as e:
        print(f"Error waiting for inventory: {e}")
        page.screenshot(path="/home/jules/verification/error.png")
        return

    # Check for buttons
    buttons = page.locator(".inventory-slot")
    count = buttons.count()
    print(f"Found {count} inventory slots")

    if count == 0:
        print("Error: No inventory slots found")
        browser.close()
        return

    # Check if they are buttons
    first_slot = buttons.first
    tag_name = first_slot.evaluate("el => el.tagName")
    print(f"Slot tag name: {tag_name}")

    if tag_name != "BUTTON":
        print("Error: Inventory slot is not a button")

    # Check ARIA label
    aria_label = first_slot.get_attribute("aria-label")
    print(f"First slot aria-label: {aria_label}")

    if aria_label != "Empty inventory slot":
        print(f"Error: Unexpected aria-label: {aria_label}")

    # Take screenshot
    os.makedirs("/home/jules/verification", exist_ok=True)
    page.screenshot(path="/home/jules/verification/inventory.png")
    print("Screenshot saved to /home/jules/verification/inventory.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
