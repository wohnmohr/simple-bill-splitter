"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, SendHorizontal, Share2, Sparkles } from "lucide-react";
import { DEFAULT_CURRENCY } from "@/constants";
import { formatCurrency, joinNames } from "@/utils/formatting";
import { localCurrency } from "@/utils/localCurrency";
import { prefersStillMedia } from "@/utils/media";
import { DEMO_FRIENDS, sentenceDemo } from "@/utils/sentenceDemo";

const TYPE_MS = 45;
const SEND_MS = 500;
const HOLD_MS = 4000;

/**
 * The hero's picture: a sentence typed into the box becomes a group, on a loop.
 * It renders finished (the server, no script, reduced motion and data saver
 * all see the group), then replays the typing only while it is on screen.
 * Height never changes, so nothing below it moves.
 */
export const SentenceDemo = () => {
	const [currency, setCurrency] = useState(DEFAULT_CURRENCY);
	const { sentence, amount, share } = sentenceDemo(currency.code);
	const done = sentence.length + 1;
	// Letters typed so far; `done` means sent, with the group showing.
	const [typed, setTyped] = useState(Infinity);
	const [playing, setPlaying] = useState(false);
	const box = useRef<HTMLDivElement>(null);

	useEffect(() => {
		setCurrency(localCurrency());
		const el = box.current;
		if (!el || prefersStillMedia() || !("IntersectionObserver" in window)) return;
		const observer = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting));
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	const step = Math.min(typed, done);
	useEffect(() => {
		if (!playing) return;
		const wait = step === done ? HOLD_MS : step === 0 || step === sentence.length ? SEND_MS : TYPE_MS;
		const timer = setTimeout(() => setTyped(step === done ? 0 : step + 1), wait);
		return () => clearTimeout(timer);
	}, [playing, step, done, sentence.length]);

	const sent = step === done;
	const money = (n: number) => formatCurrency(n, currency);
	const reveal = (delay: number) => ({
		className: `transition duration-500 ease-out ${sent ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`,
		style: { transitionDelay: sent ? `${delay}ms` : "0ms" },
	});

	return (
		<div
			ref={box}
			role="img"
			aria-label={`Example: typing “${sentence}” makes a group called Pizza where ${joinNames(DEMO_FRIENDS)} each owe you ${money(share)}.`}
			className="relative mx-auto w-full max-w-sm"
		>
			<div className="surface shadow-raised p-4 sm:p-5" aria-hidden>
				{/* The box, as on the page. The untyped rest holds its place so the height never jumps. */}
				<div className="flex items-end gap-2">
					<div className="flex min-h-11 flex-1 items-start gap-2 rounded-3xl border border-line bg-paper py-2.5 pl-4 pr-3">
						<Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
						<p className="text-[15px] leading-snug text-ink">
							{sentence.slice(0, step)}
							{!sent && <span className="ml-px inline-block h-[1.1em] w-0.5 animate-caret bg-brand-700 align-[-0.2em]" />}
							<span className="invisible">{sentence.slice(step)}</span>
						</p>
					</div>
					<span
						className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-on-brand transition-transform duration-150 ${step === sentence.length ? "scale-90" : ""}`}
					>
						<SendHorizontal className="h-5 w-5" />
					</span>
				</div>

				{/* The group it becomes. */}
				<div className="mt-4 border-t border-line pt-4">
					<div {...reveal(0)}>
						<div className="flex items-start justify-between">
							<div>
								<p className="font-display text-xl font-semibold text-ink">Pizza</p>
								<p className="text-sm text-ink-muted">{DEMO_FRIENDS.length + 1} people · split equally</p>
							</div>
							<div className="text-right">
								<p className="text-sm text-ink-muted">You paid</p>
								<p className="font-semibold tabular-nums text-ink">{money(amount)}</p>
							</div>
						</div>
					</div>
					<div className="mt-3 space-y-2.5">
						{DEMO_FRIENDS.map((name, i) => (
							<div key={name} {...reveal(150 + i * 120)}>
								<div className="flex items-center justify-between gap-2 rounded-xl border border-line p-3">
									<span className="flex items-center gap-1.5 font-semibold text-ink">
										{name}
										<ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
										You
									</span>
									<span className="font-semibold tabular-nums text-ink">{money(share)}</span>
								</div>
							</div>
						))}
					</div>
					<div {...reveal(450)}>
						<div className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-brand-700 py-2 text-sm font-semibold text-on-brand">
							<Share2 className="h-3.5 w-3.5" />
							Share with {joinNames(DEMO_FRIENDS)}
						</div>
					</div>
				</div>
			</div>
			<div
				aria-hidden
				className={`surface absolute -bottom-5 -left-3 hidden items-center gap-2 px-3 py-2 shadow-raised transition duration-500 sm:-left-8 sm:flex ${sent ? "opacity-100" : "opacity-0"}`}
				style={{ transitionDelay: sent ? "600ms" : "0ms" }}
			>
				<span className="flex h-6 w-6 items-center justify-center rounded-full bg-positive-soft">
					<Check className="h-3.5 w-3.5 text-positive" strokeWidth={3} />
				</span>
				<span className="text-sm font-medium text-ink">One sentence, one group</span>
			</div>
		</div>
	);
};
