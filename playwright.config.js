const { defineConfig } = require("@playwright/test");
const baseURL = process.env.BASE_URL || "http://127.0.0.1:8179";
module.exports = defineConfig({
	testDir: "./tests",
	reporter: [["list"], ["./tests/coverage.js"]],
	webServer: process.env.BASE_URL
		? undefined
		: {
				command: "python3 -m http.server 8179 --bind 127.0.0.1",
				url: baseURL,
				stderr: "ignore",
			},
	use: { baseURL, channel: process.env.CHROME_CHANNEL },
	projects: [
		{ name: "desktop" },
		{
			name: "phone",
			use: {
				viewport: { width: 360, height: 780 },
				hasTouch: true,
				isMobile: true,
				reducedMotion: "reduce",
			},
		},
	],
});
