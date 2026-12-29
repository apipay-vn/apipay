import {useLocale} from "@/lib/i18n";
import {useEffect, useState} from "react";

export function BackToTop() {
	const locale = useLocale();
	const [visible, setVisible] = useState(false);
	const label = locale === "en" ? "Back to top" : "Lên đầu trang";

	useEffect(() => {
		const update = () => setVisible(window.scrollY > window.innerHeight);
		update();
		window.addEventListener("scroll", update, {passive: true});
		return () => window.removeEventListener("scroll", update);
	}, []);

	const handleClick = () => {
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		window.scrollTo({top: 0, behavior: reducedMotion ? "instant" : "smooth"});
		// The button is about to hide, so keyboard users continue from the top of the page.
		document.querySelector<HTMLElement>(".main-content")?.focus({preventScroll: true});
	};

	return (
		<div className={`back-to-top ${visible ? "back-to-top-visible" : ""}`}>
			<button type="button" data-slot="button" data-variant="outline" aria-label={label} title={label} onClick={handleClick}>
				<svg
					aria-hidden="true"
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M12 19V5M5 12l7-7 7 7" />
				</svg>
			</button>

			<style>{`
				.back-to-top {
					position: fixed;
					right: calc(var(--spacing-toc) + 1.5rem);
					bottom: calc(1.5rem + env(safe-area-inset-bottom));
					z-index: 20;
					opacity: 0;
					visibility: hidden;
					transform: translateY(0.5rem);
					transition: opacity 0.2s, transform 0.2s, visibility 0.2s;
				}

				.back-to-top-visible {
					opacity: 1;
					visibility: visible;
					transform: none;
				}

				.back-to-top button {
					display: grid;
					place-items: center;
					width: 2.75rem;
					height: 2.75rem;
					border: 1px solid transparent;
					color: var(--color-text-secondary);
					cursor: pointer;
				}

				.back-to-top button:hover {
					color: var(--color-text);
				}

				@media (max-width: 1280px) {
					.back-to-top {
						right: 1.5rem;
					}
				}

				@media (max-width: 640px) {
					.back-to-top {
						right: 1rem;
						bottom: calc(1rem + env(safe-area-inset-bottom));
					}
				}

				@media (prefers-reduced-motion: reduce) {
					.back-to-top {
						transition: none;
					}
				}

				@media print {
					.back-to-top {
						display: none;
					}
				}
			`}</style>
		</div>
	);
}
