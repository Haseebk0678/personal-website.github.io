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
