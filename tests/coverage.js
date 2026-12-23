const fs = require("node:fs");
const path = require("node:path");
const { createCoverageMap } = require("istanbul-lib-coverage");
const convert = require("v8-to-istanbul");

module.exports = class Coverage {
	entries = [];
	onTestEnd(_, result) {
		for (const attachment of result.attachments) {
			if (attachment.name === "coverage")
				this.entries.push(...JSON.parse(attachment.body.toString()));
		}
	}
	async onEnd(result) {
		if (result.status !== "passed") return;
		const map = createCoverageMap({});
		for (const name of fs
			.readdirSync("assets/js")
			.filter((file) => file.endsWith(".js"))) {
			const file = path.resolve("assets/js", name);
			const entries = this.entries.filter(
				(entry) => new URL(entry.url).pathname === `/assets/js/${name}`,
			);
			if (!entries.length) throw new Error(`No coverage recorded for ${name}`);
			for (const entry of entries) {
				const script = convert(file, 0);
				await script.load();
				script.applyCoverage(entry.functions);
				map.merge(script.toIstanbul());
			}
		}
		const { pct, covered, total } = map.getCoverageSummary().lines;
		if (!total || !covered) throw new Error("Missing browser coverage");
		const text =
			`JavaScript line coverage: ${pct}% (${covered}/${total})`;
		console.log(text);
		if (process.env.GITHUB_STEP_SUMMARY)
			fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
		if (process.env.GITHUB_OUTPUT)
			fs.appendFileSync(process.env.GITHUB_OUTPUT, `coverage=${pct}\n`);
	}
};
