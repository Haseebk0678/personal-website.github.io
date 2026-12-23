for (const spine of document.querySelectorAll(".shelf > div > button")) {
	const book = spine.nextElementSibling;
	spine.onclick = () => {
		const start = spine.getBoundingClientRect();
		book.showModal();
		const cover = book.querySelector("a");
		const end = cover.getBoundingClientRect();
		const dx = start.left + start.width / 2 - end.right;
		const dy = start.top + start.height / 2 - end.top - end.height / 2;
		if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
			cover.animate(
				[
					{
						transform: `translate(${dx}px,${dy}px) perspective(900px) rotateY(-78deg)`,
					},
					{
						transform: `translate(${dx / 2}px,${dy / 2 - 30}px) perspective(900px) rotateY(-55deg)`,
					},
					{ transform: "translate(0,0) perspective(900px) rotateY(0)" },
				],
				{ duration: 550, easing: "ease-out" },
			);
		}
	};
}

const bonus = document.querySelector("#bonus");
const egg = document.querySelector("#egg");
const discovery = document.querySelector("#discovery");

// Animate the actual spine in document coordinates so it stays aligned as the page scrolls.
function flyToShelf(square) {
	const start = square.getBoundingClientRect();
	const end = bonus.getBoundingClientRect();
	const x = start.left + start.width / 2 - end.left - end.width / 2;
	const y = start.top + start.height / 2 - end.top - end.height / 2;
	const pose = (dx, dy, angle, scale) =>
		`translate(${dx}px,${dy}px) rotate(${angle}deg) scale(${scale})`;

	const flight = bonus.animate(
		[
			{ transform: pose(x, y, -20, 0.05), offset: 0 },
			{ transform: pose(x, y - 45, -14, 0.38), offset: 0.2 },
			{ transform: pose(x * 0.55 + 36, y * 0.55 - 68, 9, 0.78), offset: 0.52 },
			{ transform: pose(0, -20, -3, 1), offset: 0.84 },
			{ transform: pose(0, 0, 0, 1), offset: 0.94 },
			{ transform: pose(0, -5, 0, 1), offset: 0.97 },
			{ transform: pose(0, 0, 0, 1) },
		],
		{ duration: 1550, easing: "ease-in-out" },
	);
	bonus.classList.add("flying");
	const follow = setTimeout(() => {
		if (end.top < 0 || end.bottom > innerHeight) {
			document
				.querySelector(".shelf")
				.scrollIntoView({ behavior: "smooth", block: "center" });
		}
	}, 410);
	function finish() {
		clearTimeout(follow);
		bonus.classList.remove("flying");
	}
	flight.onfinish = () => {
		finish();
		discovery.hidden = false;
	};
	flight.oncancel = finish;
}

egg.onclick = () => {
	if (egg.disabled) return;
	const hits = Number(egg.dataset.hits || 0) + 1;
	egg.dataset.hits = String(hits);
	if (hits < 3) {
		document.querySelector("#result").textContent =
			hits === 1 ? "The shell cracked! Two more hits." : "One more hit!";
		if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
			egg.animate({ rotate: ["0deg", "-9deg", "7deg", "-3deg", "0deg"] }, 180);
		}
		return;
	}
	egg.disabled = true;
	for (const animation of egg.getAnimations()) animation.cancel();
	egg.classList.add("cracked");
	bonus.hidden = false;
	const reward = document.querySelector("#reward");
	reward.hidden = false;
	document.querySelector("#result").textContent =
		"Nice, you found the secret Easter egg!";
	reward.focus({ preventScroll: true });
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
		discovery.hidden = false;
	} else {
		flyToShelf(egg);
	}
};

document.querySelector("#reset").addEventListener("click", () => {
	for (const animation of bonus.getAnimations()) animation.cancel();
	bonus.classList.remove("flying");
	bonus.hidden = true;
	discovery.hidden = true;
	egg.hidden = true;
	delete egg.dataset.hits;
	egg.disabled = false;
	egg.classList.remove("cracked");
});
