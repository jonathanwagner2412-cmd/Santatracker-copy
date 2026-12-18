"""Run with a local server at port 8000 and Playwright for Python installed."""
from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(viewport={"width": 375, "height": 812})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto("http://127.0.0.1:8000")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click(".track")
    page.click("#mode")
    assert page.inner_text("#total") == "500,000"
    page.keyboard.press("Escape")

    cards = page.locator(".card")
    assert cards.count() == 12
    for card in cards.all():
        card.click()
        page.click("#start")
        page.wait_for_timeout(150)
        assert page.locator("#board > *").count() > 0
        page.locator("#board > *").first.click()
        page.click("#start")
        page.keyboard.press("Escape")

    for category in ["Arcade", "Puzzle", "Memory"]:
        page.get_by_role("button", name=category, exact=True).click()
        assert cards.count() == 4

    # A constant random source produces a repeatable shuffle for this round.
    page.evaluate("Math.random = () => 0")
    page.get_by_text("Cookie Pairs").click()
    page.click("#start")
    tiles = page.locator("#board button")
    for i in range(8):
        tiles.nth(i).click()
        tiles.nth(i + 8).click()
    assert "Solved!" in page.inner_text("#score")
    page.reload()
    page.get_by_text("Cookie Pairs").click()
    assert page.inner_text("#score") == "Best score · 192"
    assert not errors, errors
    browser.close()
