import os
from playwright.sync_api import sync_playwright
import time

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    try:
        page.goto("http://localhost:5173")
    except Exception as e:
        print(f"Error loading page: {e}")
        return

    try:
        page.wait_for_selector("#inventory", timeout=5000)
    except Exception as e:
        print(f"Error waiting for inventory: {e}")
        return

    # Add item
    # Note: Vite serves /js directly if it's in the root, but here it's inside js/ folder.
    # The import path depends on how Vite serves it.
    # Let's try to find gameState on window or import it.
    page.evaluate("""
        import('/js/gameState.js').then(m => {
            window.gameState = m.gameState;
            m.gameState.inventory.addItem({type: 'health', value: 1});
        });
    """)

    # Wait for UI update
    time.sleep(1)

    # Check first slot again
    buttons = page.locator(".inventory-slot")
    first_slot = buttons.first
    aria_label = first_slot.get_attribute("aria-label")
    print(f"First slot aria-label after adding item: {aria_label}")

    # Check inner HTML structure (spans)
    spans = first_slot.locator("span").count()
    print(f"Found {spans} spans in first slot")

    if spans != 2:
        print("Error: Expected 2 spans in filled slot")
        inner_html = first_slot.inner_html()
        print(f"Inner HTML: {inner_html}")

    os.makedirs("/home/jules/verification", exist_ok=True)
    page.screenshot(path="/home/jules/verification/inventory_filled.png")
    print("Screenshot saved to /home/jules/verification/inventory_filled.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
