import os
import sys
import time
from playwright.sync_api import sync_playwright

SCREENSHOTS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "verification_screenshots"))
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

BASE_URL = "http://127.0.0.1:5174"

def run_verification():
    console_errors = []
    results = {}

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1440, "height": 900},
            device_scale_factor=1
        )
        page = context.new_page()

        # Track console errors
        page.on("pageerror", lambda err: console_errors.append(f"Page Error: {err}"))
        page.on("console", lambda msg: console_errors.append(f"Console {msg.type}: {msg.text}") if msg.type == "error" else None)

        print(f"Navigating to {BASE_URL}/...")
        page.goto(f"{BASE_URL}/", wait_until="networkidle")
        page.wait_for_timeout(1500) # Wait for entry animations

        # 1. Dashboard screenshot
        dashboard_shot = os.path.join(SCREENSHOTS_DIR, "01_dashboard.png")
        page.screenshot(path=dashboard_shot, full_page=False)
        results["dashboard_screenshot"] = dashboard_shot
        print(f"Captured dashboard screenshot: {dashboard_shot}")

        # Check gear icon in header
        gear_link = page.locator(".top__gear")
        gear_count = gear_link.count()
        gear_href = gear_link.get_attribute("href") if gear_count > 0 else None
        print(f"Header gear icon found: {gear_count > 0}, href: {gear_href}")
        results["gear_icon_in_header"] = {
            "found": gear_count > 0,
            "href": gear_href,
            "valid": gear_href == "/settings"
        }

        # Click gear icon to navigate to /settings
        gear_link.click()
        page.wait_for_url("**/settings", timeout=5000)
        page.wait_for_timeout(1000)
        print(f"Successfully navigated to: {page.url}")
        results["gear_navigates_to_settings"] = page.url.endswith("/settings")

        # 2. Settings - Account subtab (default)
        settings_account_shot = os.path.join(SCREENSHOTS_DIR, "02_settings_account.png")
        page.screenshot(path=settings_account_shot, full_page=False)
        results["settings_account_screenshot"] = settings_account_shot
        print(f"Captured settings account screenshot: {settings_account_shot}")

        # Check Account tab contents
        account_heading = page.locator("text=Profile Details").first
        results["account_tab_content"] = account_heading.is_visible()
        print(f"Account Profile visible: {results['account_tab_content']}")

        # 3. Subtab Dealership
        print("Clicking Dealership subtab...")
        dealership_btn = page.locator("button:has-text('Dealership')").first
        dealership_btn.click()
        page.wait_for_timeout(800)
        dealership_shot = os.path.join(SCREENSHOTS_DIR, "03_settings_dealership.png")
        page.screenshot(path=dealership_shot, full_page=False)
        results["dealership_screenshot"] = dealership_shot
        dealership_content = page.locator("text=Dealership & Legal Entity").first
        results["dealership_tab_content"] = dealership_content.is_visible()
        print(f"Captured Dealership screenshot: {dealership_shot}, content visible: {results['dealership_tab_content']}")

        # 4. Subtab Payout
        print("Clicking Payout subtab...")
        payout_btn = page.locator("button:has-text('Payout')").first
        payout_btn.click()
        page.wait_for_timeout(800)
        payout_shot = os.path.join(SCREENSHOTS_DIR, "04_settings_payout.png")
        page.screenshot(path=payout_shot, full_page=False)
        results["payout_screenshot"] = payout_shot
        payout_content = page.locator("text=Dealership Clearing Bank Account").first
        results["payout_tab_content"] = payout_content.is_visible()
        print(f"Captured Payout screenshot: {payout_shot}, content visible: {results['payout_tab_content']}")

        # 5. Subtab Notifications
        print("Clicking Notifications subtab...")
        notifications_btn = page.locator("button:has-text('Notifications')").first
        notifications_btn.click()
        page.wait_for_timeout(800)
        notifications_shot = os.path.join(SCREENSHOTS_DIR, "05_settings_notifications.png")
        page.screenshot(path=notifications_shot, full_page=False)
        results["notifications_screenshot"] = notifications_shot
        notif_content = page.locator("text=Alert Events & Channels").first
        results["notifications_tab_content"] = notif_content.is_visible()
        print(f"Captured Notifications screenshot: {notifications_shot}, content visible: {results['notifications_tab_content']}")

        # 6. Test interaction: Toast trigger on Notifications (Send Test Alert)
        test_alert_btn = page.locator("button:has-text('Send Test Alert')").first
        if test_alert_btn.is_visible():
            test_alert_btn.click()
            page.wait_for_timeout(500)
            toast_shot = os.path.join(SCREENSHOTS_DIR, "06_toast_interaction.png")
            page.screenshot(path=toast_shot, full_page=False)
            results["toast_screenshot"] = toast_shot
            results["toast_interactive"] = True
            print("Successfully tested Send Test Alert interaction")

        # 7. Check Dark Mode appearance on Settings
        theme_moon_btn = page.locator("button[aria-label='Dark mode']").first
        if theme_moon_btn.is_visible():
            theme_moon_btn.click()
            page.wait_for_timeout(600)
            dark_shot = os.path.join(SCREENSHOTS_DIR, "07_settings_dark_mode.png")
            page.screenshot(path=dark_shot, full_page=False)
            results["dark_mode_screenshot"] = dark_shot
            print("Captured dark mode screenshot")

        browser.close()

    results["console_errors"] = console_errors
    print("\n--- VERIFICATION SUMMARY ---")
    import json
    print(json.dumps(results, indent=2))
    return results

if __name__ == "__main__":
    run_verification()
