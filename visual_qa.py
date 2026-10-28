import os
import sys
import time
import json
from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:5173"
SCREENSHOTS_DIR = os.path.join(os.path.dirname(__file__), "qa_screenshots")
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

ROUTES = [
    {"name": "01_landing", "path": "/", "auth_required": False},
    {"name": "02_login", "path": "/login", "auth_required": False},
    {"name": "03_register", "path": "/register", "auth_required": False},
    {"name": "04_dashboard", "path": "/dashboard", "auth_required": True},
    {"name": "05_resume", "path": "/resume-analyzer", "auth_required": True},
    {"name": "06_careers", "path": "/careers", "auth_required": True},
    {"name": "07_skill_gap", "path": "/skill-gaps", "auth_required": True},
    {"name": "08_recommendations", "path": "/recommendations", "auth_required": True},
    {"name": "09_projects", "path": "/projects", "auth_required": True},
    {"name": "10_roadmap", "path": "/roadmap", "auth_required": True},
    {"name": "11_progress", "path": "/progress", "auth_required": True},
    {"name": "12_profile", "path": "/profile", "auth_required": True},
    {"name": "13_onboarding", "path": "/onboarding", "auth_required": True},
]

VIEWPORTS = [
    {"type": "desktop", "width": 1280, "height": 800},
    {"type": "mobile", "width": 390, "height": 844},
]

def run_qa():
    report = {
        "timestamp": time.time(),
        "routes_checked": [],
        "console_errors": [],
        "network_errors": [],
        "layout_issues": []
    }

    with sync_playwright() as p:
        chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
        browser = p.chromium.launch(executable_path=chrome_path, headless=True)

        for vp in VIEWPORTS:
            context = browser.new_context(
                viewport={"width": vp["width"], "height": vp["height"]},
                user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            )
            page = context.new_page()

            # Listen to console & network
            def handle_console(msg):
                if msg.type in ["error", "warning"]:
                    report["console_errors"].append({
                        "viewport": vp["type"],
                        "url": page.url,
                        "type": msg.type,
                        "text": msg.text
                    })
            page.on("console", handle_console)

            def handle_response(resp):
                if resp.status >= 400 and not "favicon" in resp.url:
                    report["network_errors"].append({
                        "viewport": vp["type"],
                        "url": resp.url,
                        "status": resp.status,
                        "status_text": resp.status_text
                    })
            page.on("response", handle_response)

            # First login to set localStorage token
            print(f"[{vp['type']}] Navigating to login...")
            page.goto(f"{BASE_URL}/login", wait_until="networkidle")
            # Click instant demo button
            try:
                demo_btn = page.locator("button:has-text('Quick Demo Student Login')")
                if demo_btn.count() > 0:
                    demo_btn.click()
                    page.wait_for_url("**/dashboard", timeout=8000)
                    print(f"[{vp['type']}] Demo login successful, current URL: {page.url}")
                else:
                    print(f"[{vp['type']}] Demo button not found, checking inputs...")
            except Exception as e:
                print(f"[{vp['type']}] Error during demo login: {e}")

            for r in ROUTES:
                route_url = f"{BASE_URL}{r['path']}"
                print(f"[{vp['type']}] Inspecting {r['name']} ({r['path']})...")
                try:
                    page.goto(route_url, wait_until="networkidle", timeout=12000)
                    time.sleep(1.5) # allow charts and transitions to settle

                    # Check horizontal overflow
                    overflow = page.evaluate("""() => {
                        const docWidth = document.documentElement.scrollWidth;
                        const winWidth = window.innerWidth;
                        const bodyWidth = document.body.scrollWidth;
                        return {
                            hasOverflow: docWidth > winWidth || bodyWidth > winWidth,
                            docWidth,
                            winWidth,
                            bodyWidth
                        };
                    }""")

                    if overflow["hasOverflow"]:
                        report["layout_issues"].append({
                            "route": r["name"],
                            "viewport": vp["type"],
                            "issue": f"Horizontal scroll overflow: docWidth={overflow['docWidth']} > winWidth={overflow['winWidth']}"
                        })

                    # Check basic elements render
                    title_text = page.title()
                    
                    screenshot_name = f"{r['name']}_{vp['type']}.png"
                    screenshot_path = os.path.join(SCREENSHOTS_DIR, screenshot_name)
                    page.screenshot(path=screenshot_path, full_page=True)

                    report["routes_checked"].append({
                        "route": r["name"],
                        "path": r["path"],
                        "viewport": vp["type"],
                        "screenshot": screenshot_path,
                        "hasOverflow": overflow["hasOverflow"]
                    })

                except Exception as ex:
                    print(f"Error on {r['name']} ({vp['type']}): {ex}")
                    report["layout_issues"].append({
                        "route": r["name"],
                        "viewport": vp["type"],
                        "issue": str(ex)
                    })

            context.close()
        browser.close()

    result_file = os.path.join(os.path.dirname(__file__), "qa_report.json")
    with open(result_file, "w") as f:
        json.dump(report, f, indent=2)
    print("QA run finished! Report saved to", result_file)

if __name__ == "__main__":
    run_qa()
