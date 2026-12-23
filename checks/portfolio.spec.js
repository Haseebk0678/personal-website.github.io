const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");

test.beforeEach(async ({ page }) => {
	await page.goto("/");
	await expect(page.locator("#board button")).toHaveCount(64);
});

test("navigation, assets, layout and accessibility", async ({
	page,
	request,
}) => {
	const broken = await page.evaluate(() =>
		Array.from(document.querySelectorAll('a[href^="#"]'))
			.filter((a) => !document.querySelector(a.hash))
			.map((a) => a.hash),
	);
	expect(broken).toEqual([]);
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBe(true);
	for (const path of [
		"resume.pdf",
		"images/portrait.png",
		"images/chai.svg",
		"style.css",
		"books.js",
		"chess.js",
	]) {
		expect((await request.get(`/${path}`)).ok(), path).toBe(true);
	}
	const scan = await new AxeBuilder({ page })
		.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
		.analyze();
	expect(
		scan.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
	).toEqual([]);
});

test("both books open to placeholder notes and return", async ({ page }) => {
	for (const title of ["The Secret History", "The Song of Achilles"]) {
		const spine = page.getByRole("button", { name: title });
		await spine.click();
		const dialog = page.getByRole("dialog", { name: title });
		await expect(dialog.locator(".page p")).toHaveText("To be added");
		await dialog.getByText("Put back").click();
		await expect(dialog).toBeHidden();
		await expect(spine).toBeVisible();
	}
});

test("move king, reset, and solve with rook", async ({ page }, info) => {
	const square = (id) => page.locator(`[data-square="${id}"]`);
	const press = async (id) =>
		info.project.name === "phone" ? square(id).tap() : square(id).click();
	const bonus = page.locator("#bonus");
	await expect(bonus).toBeHidden();
	await press("g1");
	await press("g2");
	await expect(bonus).toBeHidden();
	await expect(square("g2")).toHaveText("♔");
	await page.locator("#reset").click();
	await expect(square("g1")).toHaveText("♔");
	await press("e1");
	await press("d2");
	await expect(square("e1")).toHaveText("♖");
	if (info.project.name === "desktop") {
		await page.locator("#reset").click();
		await square("e1").dragTo(square("e8"));
	} else await press("e8");
	await expect(square("e8")).toHaveText("♖");
	await expect(page.locator("#result")).toContainText("Re8#");
	await expect(bonus).toBeHidden();
	const egg = page.getByRole("button", { name: "Crack the egg" });
	const hit = () => (info.project.name === "phone" ? egg.tap() : egg.click());
	await expect(egg.locator("path:visible")).toHaveCount(0);
	for (const count of [1, 2]) {
		await hit();
		await expect(egg.locator("path:visible")).toHaveCount(count);
		await expect(bonus).toBeHidden();
	}
	await hit();
	await expect(page.locator("#result")).toContainText("secret Easter egg");
	if (info.project.name === "phone") {
		expect(await bonus.evaluate((book) => book.getAnimations().length)).toBe(0);
		await page.locator("#reward").click();
	} else {
		await expect(bonus).toHaveClass(/flying/);
		await expect(bonus).not.toHaveClass(/flying/);
		await expect(bonus).toBeInViewport({ ratio: 0.95 });
	}
	await expect(bonus).toBeVisible();
	await bonus.getByRole("button", { name: "Ready Player One" }).click();
	await expect(bonus.locator("dialog .page p")).toHaveText("To be added");
	await page.keyboard.press("Escape");
	await expect(page.locator("#discovery")).toContainText("Ready Player One");
	await page.evaluate(() =>
		localStorage.setItem("portfolio.mateInOne", "solved"),
	);
	await page.reload();
	await expect(bonus).toBeHidden();
	await expect(page.locator("#egg")).toBeHidden();
});

test("the reward flies from the egg to the shelf and resets", async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await page.evaluate(() => {
		document.querySelector("#chess").scrollIntoView({ behavior: "instant" });

		document.querySelector('[data-square="e1"]').click();
		document.querySelector('[data-square="e8"]').click();
		for (let hit = 0; hit < 3; hit++) document.querySelector("#egg").click();
	});
	const offset = await page.locator("#bonus").evaluate((book) => {
		const [flight] = book.getAnimations();
		flight.pause();
		flight.currentTime = 0;
		const start = book.getBoundingClientRect();
		const square = document.querySelector("#egg").getBoundingClientRect();
		flight.play();
		return Math.hypot(
			start.x + start.width / 2 - square.x - square.width / 2,
			start.y + start.height / 2 - square.y - square.height / 2,
		);
	});
	expect(offset).toBeLessThan(1);
	await expect(page.locator("#bonus")).not.toHaveClass(/flying/);
	await expect(page.locator("#bonus")).toBeInViewport({ ratio: 0.95 });
	await page.locator("#reset").click();
	await expect(page.locator("#bonus")).toBeHidden();
	await expect(page.locator("#egg")).toBeHidden();
});
