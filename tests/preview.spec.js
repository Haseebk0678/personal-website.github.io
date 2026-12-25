const { test, expect } = require("@playwright/test");
const { pathToFileURL } = require("node:url");

test("the downloaded preview works offline", async ({ page, context }) => {
	await test.step("GIVEN the packaged site without a network connection", async () => {
		await context.setOffline(true);
		await page.goto(pathToFileURL("preview/index.html").href);
		await expect(page.locator("#board button")).toHaveCount(64);
		await expect(page.getByRole("link", { name: "Roam ↗" })).toHaveAttribute(
			"href",
			"http://127.0.0.1:8040/",
		);
	});
	await test.step("WHEN a visitor follows the bookshelf link", async () => {
		await page.getByRole("link", { name: "Browse my bookshelf" }).click();
	});
	await test.step("THEN the shelf and its local styles are available", async () => {
		await expect(
			page.getByRole("button", { name: "The Song of Achilles" }),
		).toHaveCSS("writing-mode", "horizontal-tb");
		await expect(page.locator("[data-testid=reading-shelf]")).toHaveCSS(
			"display",
			"flex",
		);
	});
});
