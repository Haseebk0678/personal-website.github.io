const { test: base, expect } = require("@playwright/test");
const test = base.extend({
	page: async ({ page }, use, info) => {
		await page.coverage.startJSCoverage({ resetOnNavigation: false });
		await use(page);
		const entries = await page.coverage.stopJSCoverage();
		const scripts = entries.filter((entry) =>
			entry.url.includes("/assets/app.js"),
		);
		await info.attach("coverage", {
			body: JSON.stringify(scripts),
			contentType: "application/json",
		});
	},
});
module.exports = { test, expect };
