const { AxeBuilder } = require("@axe-core/playwright");
const { test, expect } = require("./fixtures");
for (const title of ["The Secret History", "The Song of Achilles"]) {
	test(title, async ({ page }) => {
		const spine = page.getByRole("button", { name: title });
		const dialog = page.getByRole("dialog", { name: title });
		await test.step("GIVEN the portfolio is open", async () => {
			await page.goto("/");
		});
		await test.step("WHEN a spine is selected", async () => {
			await spine.click();
		});
		await test.step("THEN the thoughts page opens", async () => {
			await expect(dialog.locator(".page p")).toHaveText("To be added");
		});
		await test.step("WHEN the book is returned", async () => {
			await dialog.getByText("Put back").click();
		});
		await test.step("THEN the spine is back on the shelf", async () => {
			await expect(dialog).toBeHidden();
			await expect(spine).toBeVisible();
		});
	});
}

test("dedicated bookshelf supports keyboard reading", async ({
	page,
}, info) => {
	await test.step("GIVEN the portfolio is open", async () => {
		await page.goto("/");
	});
	await test.step("WHEN Books is selected", async () => {
		await page.getByRole("link", { name: "Books", exact: true }).click();
	});
	const cover = page.getByRole("button", { name: "The Secret History" });
	await test.step("THEN only the public recommendations appear", async () => {
		await expect(page).toHaveURL(/books\.html$/);
		await expect(page.locator("[data-testid=reading-shelf] > div:visible")).toHaveCount(2);
		await expect(page.locator("#board")).toHaveCount(0);
		await expect(page.locator("#bonus")).toBeHidden();
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBe(true);
		const scan = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
			.analyze();
		expect(scan.violations.map((v) => v.id)).toEqual([]);
		await page.screenshot({
			path: info.outputPath(`books-${info.project.name}.png`),
			fullPage: true,
		});
	});
	await test.step("WHEN Enter opens a cover", async () => {
		await cover.press("Enter");
	});
	await test.step("THEN the book opens", async () => {
		await expect(page.getByRole("dialog")).toBeVisible();
	});
	await test.step("WHEN Escape returns the book", async () => {
		await page.keyboard.press("Escape");
	});
	await test.step("THEN focus returns to the cover", async () => {
		await expect(cover).toBeFocused();
	});
});
