import { copyFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

for (const file of [
	"index.html",
	"books.html",
	"assets/app.js",
	"src/style.css",
	"src/library.css",
	"assets/docs/resume.pdf",
	"assets/images/portrait.png",
	"assets/images/chai.svg",
]) {
	const output = `preview/${file}`;
	mkdirSync(dirname(output), { recursive: true });
	copyFileSync(file, output);
}
