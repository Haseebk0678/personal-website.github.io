import { useLayoutEffect, useRef, useState } from "react";
const books = [
	{
		title: "The Secret History",
		url: "https://www.penguinrandomhouse.com/books/176619/the-secret-history-by-donna-tartt/9781400031702/",
		art: "M12 25L50 8L88 25Z M13 31H87 M13 84H87 M9 91H91 M22 37V78 M28 37V78 M47 37V78 M53 37V78 M72 37V78 M78 37V78",
		author: "Donna Tartt",
	},
	{
		title: "The Song of Achilles",
		url: "https://madelinemiller.com/the-song-of-achilles/",
		art: "M36 90Q50 79 64 90 M50 84V73 M18 8C45 31 1 62 50 73C99 62 55 31 82 8 M25 22H75 M36 22V67 M43 22V70 M50 22V73 M57 22V70 M64 22V67",
		author: "Madeline Miller",
	},
	{
		title: "Ready Player One",
		secret: true,
		url: "https://www.penguinrandomhouse.com/books/209887/ready-player-one-by-ernest-cline/",
		art: "M20 22H60V12H80V42H70V52H60V62H50V72H40V82H20V62H30V52H40V42H20Z M50 22V32H60V22Z",
		author: "Ernest Cline",
	},
];

type Title = (typeof books)[number];
function Cover({ book }: { book: Title }) {
	return (
		<>
			{book.title}
			<svg viewBox="0 0 100 100" aria-hidden="true">
				<path d={book.art} />
			</svg>
			<em>{book.author}</em>
		</>
	);
}
function Book({
	book,
	bonusRef,
	hidden,
	facing = false,
}: {
	book: Title;
	bonusRef?: React.RefObject<HTMLDivElement | null>;
	hidden: boolean;
	facing?: boolean;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	function open(event: React.MouseEvent<HTMLButtonElement>) {
		const spine = event.currentTarget;
		const book = dialog.current;
		if (!book) return;
		const start = spine.getBoundingClientRect();
		book.showModal();
		const cover = book.querySelector("a");
		if (!cover) return;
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
	}
	return (
		<div ref={bonusRef} id={book.secret ? "bonus" : undefined} hidden={hidden}>
			<button
				type="button"
				aria-haspopup="dialog"
				onClick={open}
			>
				{facing ? <Cover book={book} /> : book.title}
			</button>
			<dialog ref={dialog} aria-label={book.title}>
				<a href={book.url}>
					<Cover book={book} />
				</a>
				<div className="page">
					<h3>My thoughts</h3>
					<p>To be added</p>
				</div>
				<form method="dialog">
					<button type="submit">Put back</button>
				</form>
			</dialog>
		</div>
	);
}
// Animate the actual spine in document coordinates so it stays aligned as the page scrolls.
function flyToShelf(
	square: HTMLElement,
	bonus: HTMLElement,
	onFinish: () => void,
) {
	const start = square.getBoundingClientRect();
	const end = bonus.getBoundingClientRect();
	const x = start.left + start.width / 2 - end.left - end.width / 2;
	const y = start.top + start.height / 2 - end.top - end.height / 2;
	const pose = (dx: number, dy: number, angle: number, scale: number) =>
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
				?.scrollIntoView({ behavior: "smooth", block: "center" });
		}
	}, 410);
	function finish() {
		clearTimeout(follow);
		bonus.classList.remove("flying");
	}
	flight.onfinish = () => {
		finish();
		onFinish();
	};
	return () => {
		flight.onfinish = null;
		flight.cancel();
		finish();
	};
}

export default function Bookshelf({
	reward,
}: {
	reward: HTMLButtonElement | null;
}) {
	const bonus = useRef<HTMLDivElement>(null);
	const [discovered, setDiscovered] = useState(false);
	useLayoutEffect(() => {
		try {
			if (reward) sessionStorage.setItem("bonusBook", "yes");
			else sessionStorage.removeItem("bonusBook");
		} catch {
			/* Browsing still works with storage disabled. */
		}
		if (!reward || !bonus.current) {
			setDiscovered(false);
			return;
		}
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setDiscovered(true);
			return;
		}
		return flyToShelf(reward, bonus.current, () => setDiscovered(true));
	}, [reward]);
	return (
		<section id="books">
			<div>
				<h2>
					Favorite <i>books.</i>
				</h2>
				<p>
					<a href="books.html">Browse my bookshelf ↗</a>
				</p>
				<p id="discovery" hidden={!discovered}>
					Nice, you found the secret Easter egg! My third book recommendation is{" "}
					<i>Ready Player One</i>. (If you’ve read it, the Easter egg will make
					more sense.)
				</p>
			</div>
			<div className="shelf">
				{books.map((book) => (
					<Book
						key={book.title}
						book={book}
						bonusRef={book.secret ? bonus : undefined}
						hidden={!!book.secret && !reward}
					/>
				))}
			</div>
		</section>
	);
}

export function Library() {
	const [unlocked] = useState(() => {
		try {
			return sessionStorage.getItem("bonusBook") === "yes";
		} catch {
			return false;
		}
	});
	return (
		<main className="library">
			<nav aria-label="Bookshelf navigation">
				<a href="index.html">← Haseeb Khan</a>
				<i>Reading room</i>
			</nav>
			<h1>
				My <i>bookshelf.</i>
			</h1>
			<p>Pick a book to open it.</p>
			<div className="shelf display-shelf">
				{books.map((book) => (
					<Book
						key={book.title}
						book={book}
						facing
						hidden={!!book.secret && !unlocked}
					/>
				))}
			</div>
		</main>
	);
}
