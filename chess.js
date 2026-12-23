const board = document.querySelector("#board");
const result = document.querySelector("#result");
const initial = { e1: "♖", g1: "♔", g8: "♚", f7: "♟", g7: "♟", h7: "♟" };
const names = {
	"♖": "white rook",
	"♔": "white king",
	"♚": "black king",
	"♟": "black pawn",
};
// Legal first moves for this fixed mate-in-one position.
const moves = {
	e1: "a1 b1 c1 d1 f1 e2 e3 e4 e5 e6 e7 e8".split(" "),
	g1: "f1 f2 g2 h2 h1".split(" "),
};
let selected;
let drag;
function render(position) {
	selected = null;
	for (const cell of board.children) {
		const square = cell.dataset.square;
		const piece = position[square];
		cell.textContent = piece || "";
		cell.classList.toggle(
			"piece",
			Boolean(moves[square] && position === initial),
		);
		cell.classList.remove("target", "selected");
		cell.disabled = position !== initial || Boolean(piece && !moves[square]);
		cell.tabIndex = cell.classList.contains("piece") ? 0 : -1;
		cell.setAttribute("aria-label", [square, names[piece]].join(" ").trim());
	}
}
function select(square) {
	selected = square;
	for (const cell of board.children) {
		const target = moves[square].includes(cell.dataset.square);
		cell.classList.toggle("selected", cell.dataset.square === square);
		cell.classList.toggle("target", target);
		cell.tabIndex = target || cell.classList.contains("piece") ? 0 : -1;
	}
	result.textContent = `${names[initial[square]]} selected. Choose a marked square.`;
}
function play(square) {
	if (moves[square]) return select(square);
	if (!selected || !moves[selected].includes(square)) {
		result.textContent = selected
			? "Choose a marked square."
			: "Pick a white piece first.";
		return;
	}
	render({ ...initial, [selected]: null, [square]: initial[selected] });
	if (square === "e8") {
		result.textContent = "Re8# — checkmate! Crack the egg.";
		const egg = document.querySelector("#egg");
		egg.hidden = false;
		egg.focus({ preventScroll: true });
	} else {
		result.textContent = "No checkmate. Reset to try another move.";
	}
}
for (let rank = 8; rank > 0; rank--) {
	for (const file of "abcdefgh") {
		const cell = document.createElement("button");
		cell.type = "button";
		cell.dataset.square = file + rank;
		cell.classList.toggle("dark", (file.charCodeAt(0) + rank) % 2 === 0);
		cell.onclick = (event) => {
			if (event.detail === 0 || !cell.classList.contains("piece"))
				play(cell.dataset.square);
		};
		board.append(cell);
	}
}
board.onpointerdown = (event) => {
	const cell = event.target;
	if (!cell.classList.contains("piece") || event.button !== 0 || drag) return;
	event.preventDefault();
	select(cell.dataset.square);
	cell.setPointerCapture(event.pointerId);
	drag = { cell, x: event.clientX, y: event.clientY, id: event.pointerId };
};
board.onpointermove = (event) => {
	if (drag?.id !== event.pointerId) return;
	const dx = event.clientX - drag.x;
	const dy = event.clientY - drag.y;
	if (!drag.icon && Math.hypot(dx, dy) > 5) {
		drag.icon = document.createElement("b");
		drag.icon.textContent = drag.cell.textContent;
		drag.icon.className = "drag";
		drag.cell.replaceChildren(drag.icon);
	}
	if (drag.icon) drag.icon.style.transform = `translate(${dx}px,${dy}px)`;
};
function release(event) {
	if (drag?.id !== event.pointerId) return;
	const { cell, icon } = drag;
	drag = null;
	if (!icon) return;
	cell.textContent = initial[cell.dataset.square];
	const target = document.elementFromPoint(event.clientX, event.clientY);
	if (event.type === "pointerup" && target?.classList.contains("target"))
		play(target.dataset.square);
}
board.onpointerup = release;
board.onlostpointercapture = release;
document.querySelector("#reset").onclick = () => {
	render(initial);
	result.textContent = "";
	document.querySelector("#reward").hidden = true;
};
render(initial);
