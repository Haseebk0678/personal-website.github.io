const { test, expect } = require("./fixtures");
test.beforeEach(async ({ page }) => {
	await test.step("GIVEN a fresh chess puzzle", async () => {
		await page.goto("/");
		await expect(page.locator("#board button")).toHaveCount(64);
	});
});

test("move king, reset, and solve with rook", async ({ page }, info) => {
	const square = (id) => page.locator(`[data-square="${id}"]`);
	const press = async (id) =>
		info.project.name === "phone" ? square(id).tap() : square(id).click();
	const bonus = page.locator("#bonus");
	await expect(bonus).toBeHidden();
	const egg = page.getByRole("button", { name: "Crack the egg" });
	await test.step("WHEN the king moves", async () => {
		await press("g1");
		await press("g2");
	});
	await test.step("THEN no reward appears", async () => {
		await expect(bonus).toBeHidden();
		await expect(square("g2")).toHaveAccessibleName("g2 white king");
		await expect(square("g2").locator("svg")).toHaveCSS(
			"fill",
			"rgb(255, 255, 255)",
		);
	});
	await test.step("WHEN reset is pressed", async () => {
		await page.locator("#reset").click();
	});
	await test.step("THEN the king returns", async () => {
		await expect(square("g1")).toHaveAccessibleName("g1 white king");
		await expect(square("g1").locator("svg")).toHaveCSS(
			"fill",
			"rgb(255, 255, 255)",
		);
	});
	await test.step("WHEN the rook moves diagonally", async () => {
		await press("e1");
		await press("d2");
	});
	await test.step("THEN the move is rejected", async () => {
		await expect(square("e1")).toHaveAccessibleName("e1 white rook");
		await expect(square("e1").locator("svg")).toHaveCSS(
			"fill",
			"rgb(255, 255, 255)",
		);
	});
	await test.step("WHEN the rook delivers mate", async () => {
		if (info.project.name === "desktop") {
			await page.locator("#reset").click();
			await square("e1").dragTo(square("e8"));
		} else await press("e8");
	});
	await test.step("THEN only the egg appears", async () => {
		await expect(square("e8")).toHaveAccessibleName("e8 white rook");
		await expect(square("e8").locator("svg")).toHaveCSS(
			"fill",
			"rgb(255, 255, 255)",
		);
		await expect(page.locator("#result")).toContainText("Re8#");
		await expect(bonus).toBeHidden();
	});
	const hit = () => (info.project.name === "phone" ? egg.tap() : egg.click());
	await expect(egg.locator("path:visible")).toHaveCount(0);
	for (const count of [1, 2]) {
		await test.step("WHEN the egg is hit", async () => {
			await hit();
		});
		await test.step("THEN another crack appears without revealing the book", async () => {
			await expect(egg.locator("path:visible")).toHaveCount(count);
			await expect(bonus).toBeHidden();
		});
	}
	await test.step("WHEN the shell breaks", async () => {
		await hit();
	});
	await test.step("THEN the secret book is available", async () => {
		await expect(page.locator("#result")).toContainText("secret Easter egg");
		if (info.project.name === "phone") {
			expect(await bonus.evaluate((book) => book.getAnimations().length)).toBe(
				0,
			);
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
	});
	await test.step("WHEN the full bookshelf opens", async () => {
		await page.getByRole("link", { name: "Browse my bookshelf" }).click();
	});
	await test.step("THEN the unlocked recommendation appears on the full shelf", async () => {
		await expect(page.locator("#bonus")).toBeVisible();
	});
	await test.step("WHEN the visitor returns home and reloads", async () => {
		await page.getByRole("link", { name: "← Haseeb Khan" }).click();
		await page.evaluate(() =>
			localStorage.setItem("portfolio.mateInOne", "solved"),
		);
		await page.reload();
	});
	await test.step("THEN the book stays unlocked and the puzzle is fresh", async () => {
		await expect(bonus).toBeVisible();
		await expect(egg).toBeHidden();
	});
});
test("the reward flies from the egg to the shelf and resets", async ({
	page,
}) => {
	await test.step("WHEN checkmate and three rapid taps occur", async () => {
		await page.emulateMedia({ reducedMotion: "no-preference" });
		await page.evaluate(async () => {
			document.querySelector("#chess").scrollIntoView({ behavior: "instant" });

			document.querySelector('[data-square="e1"]').click();
			await Promise.resolve();
			document.querySelector('[data-square="e8"]').click();
			await Promise.resolve();
			for (let hit = 0; hit < 3; hit++) {
				document.querySelector("#egg").click();
				await Promise.resolve();
			}
		});
	});
	await test.step("THEN the reward flies from the egg to the shelf", async () => {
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
	});
	await test.step("WHEN the puzzle resets", async () => {
		await page.locator("#reset").click();
	});
	await test.step("THEN the egg disappears but the book stays unlocked", async () => {
		await expect(page.locator("#bonus")).toBeVisible();
		await expect(page.locator("#egg")).toBeHidden();
	});
});
