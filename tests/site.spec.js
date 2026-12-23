const { test, expect } = require("./fixtures");
const { AxeBuilder } = require("@axe-core/playwright");
test("navigation, assets, layout and accessibility", async ({
	page,
	request,
}, info) => {
	await test.step("GIVEN the portfolio is open", async () => {
		await page.goto("/");
	});
	const broken =
		await test.step("WHEN navigation links are followed", async () =>
			page.evaluate(() =>
				Array.from(document.querySelectorAll('a[href^="#"]'))
					.filter((a) => !document.querySelector(a.hash))
					.map((a) => a.hash),
			));
	await test.step("THEN links, assets, layout and accessibility checks pass", async () => {
		expect(broken).toEqual([]);
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBe(true);
		for (const path of [
			"assets/docs/resume.pdf",
			"assets/images/portrait.png",
			"assets/images/chai.svg",
			"assets/css/style.css",
			"assets/js/books.js",
			"assets/js/chess.js",
		]) {
			expect((await request.get(`/${path}`)).ok(), path).toBe(true);
		}
		const scan = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
			.analyze();
		expect(
			scan.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
		).toEqual([]);
		await page.screenshot({
			path: info.outputPath(`${info.project.name}.png`),
			fullPage: true,
			animations: "disabled",
		});
	});
});
