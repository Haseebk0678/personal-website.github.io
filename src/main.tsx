import "./style.css";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import Bookshelf, { Library, readUnlock } from "./Bookshelf";
import ChessPuzzle from "./ChessPuzzle";

function Experience() {
	return (
		<section id="work">
			<div className="index">
				<h2>Experience</h2>
				<a href="assets/docs/resume.pdf">Full résumé ↗</a>
			</div>
			<div className="timeline">
				<div>
					<h3>Bloomberg</h3>
					<p className="role">Software engineer · March 2024 – present</p>
					<ul className="impact">
						<li>
							<strong>Database migration.</strong> I led a Cassandra schema
							migration with no downtime. The new design cut p99 read latency by
							92% on the client-facing table.
						</li>
						<li>
							<strong>API performance.</strong> I batched requests and processed
							them in parallel. The API could then handle about 2 million
							securities per request, up from 500,000.
						</li>
						<li>
							<strong>Search indexing.</strong> I grouped Solr updates into
							batches so the system could process two to three times as many
							updates per second.
						</li>
					</ul>
				</div>
				<div>
					<h3>Haven Technologies</h3>
					<p className="role">Full-stack developer intern · Jun – Aug 2022</p>
					<p>
						I split a REST endpoint into smaller components, cutting response
						time by about 13%.
					</p>
				</div>
				<div>
					<h3>CVS Aetna</h3>
					<p className="role">Software engineering intern · Jan 2022</p>
					<p>
						I built a Python risk engine that reduced false high-priority alerts
						by about 40%.
					</p>
				</div>
				<div>
					<h3>Haven Life</h3>
					<p className="role">
						Full-stack software engineering intern · Jan 2021
					</p>
					<p>
						I connected our onboarding site to an API so new hire information
						stayed up to date automatically.
					</p>
				</div>
			</div>
		</section>
	);
}

const localPreview =
	location.protocol === "file:" ||
	["127.0.0.1", "localhost", "[::1]"].includes(location.hostname);

function Portfolio() {
	const [reward, setReward] = useState<HTMLButtonElement | null>(null);
	const [unlocked, setUnlocked] = useState(readUnlock);
	function updateReward(egg: HTMLButtonElement | null) {
		setReward(egg);
		if (!egg) return;
		setUnlocked(true);
		try {
			localStorage.setItem("portfolio.egg.cracked", "yes");
		} catch {
			/* Private browsing may disable storage. */
		}
	}
	return (
		<>
			{" "}
			<header>
				<a className="logo" href="#home">
					Haseeb Khan<span>.</span>
				</a>
				<nav aria-label="Main">
					<a href="#work">Work</a>
					<a href="#about">About</a>
					<a href="books.html">Books</a>
					{localPreview && (
						<a
							href="http://127.0.0.1:8040/"
							target="_blank"
							rel="noopener noreferrer"
						>
							Roam ↗
						</a>
					)}
					<a href="#contact">Contact ↘</a>
				</nav>
			</header>
			<main>
				<section className="hero">
					<div>
						<small>New York, NY · Software engineer</small>
						<h1>
							Haseeb
							<br />
							<i>Khan.</i>
						</h1>
						<p>
							At Bloomberg, I work on how we store, search and retrieve
							financial data.
						</p>
						<a className="jump" href="#work">
							Explore my work ↓
						</a>
					</div>
					<figure>
						<img
							src="assets/images/portrait.png"
							alt="Haseeb Khan"
							width="800"
							height="800"
						/>
						<a href="books.html">
							<span className="visually-hidden">Explore the bookshelf</span>
							<svg viewBox="0 0 140 120" aria-hidden="true">
								<path
									fill="#f25332"
									d="M0 53L139 0 99 119 53 80 32 98 36 64Z"
								/>
								<path fill="#992e18" d="M36 64L139 0 47 75 32 98Z" />
								<path fill="#ce3519" d="M32 98L47 75 53 80Z" />
							</svg>
						</a>
					</figure>
				</section>
				<Experience />
				<aside id="projects" aria-label="Side projects">
					<strong>Side projects</strong>
					<a href="https://github.com/Haseebk0678/CISC-4900">
						Face mask detection ↗
					</a>
					<a href="https://github.com/Haseebk0678/codepath-project">
						Memory game ↗
					</a>
				</aside>
				<section id="about">
					<h2>
						About <i>me</i>
					</h2>
					<p>
						I’m based in New York. I studied computer science at Brooklyn
						College, where I co-founded the Macaulay Computer Science Club.
						Outside work, I’m into <a href="#chess">chess</a>, reading and
						origami.
					</p>
				</section>
				<Bookshelf reward={reward} unlocked={unlocked} />
				<ChessPuzzle onReward={updateReward} />
			</main>
			<footer id="contact">
				<h2>
					Say <i>hello.</i>
				</h2>
				<div>
					<a href="mailto:haseebkhan0678@gmail.com">
						haseebkhan0678@gmail.com ↗
					</a>
					<nav aria-label="More links">
						<a href="https://github.com/Haseebk0678">GitHub ↗</a>
						<a href="https://www.linkedin.com/in/haseeb-khan0678/">
							LinkedIn ↗
						</a>
						<a href="./assets/docs/resume.pdf">Résumé ↗</a>
					</nav>
				</div>
			</footer>
		</>
	);
}
const root = document.getElementById("root");
if (root)
	createRoot(root).render(
		location.pathname.endsWith("/books.html") ? <Library /> : <Portfolio />,
	);
