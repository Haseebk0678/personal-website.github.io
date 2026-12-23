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
		const file = path.resolve("assets/app.js");
		const sourceMap = JSON.parse(fs.readFileSync(`${file}.map`, "utf8"));
		for (const entry of this.entries) {
			const script = convert(file, 0, {
				source: entry.source,
				sourceMap: { sourcemap: sourceMap },
			});
			await script.load();
			script.applyCoverage(entry.functions);
			map.merge(script.toIstanbul());
		}
		const root = path.resolve("src") + path.sep;
		map.filter((name) => name.startsWith(root));
		const { pct, covered, total } = map.getCoverageSummary().lines;
		if (!total || !covered) throw new Error("Missing browser coverage");
		const text = `JavaScript line coverage: ${pct}% (${covered}/${total})`;
		console.log(text);
		if (process.env.GITHUB_STEP_SUMMARY)
			fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
		if (process.env.GITHUB_OUTPUT)
			fs.appendFileSync(process.env.GITHUB_OUTPUT, `coverage=${pct}\n`);
	}
};
