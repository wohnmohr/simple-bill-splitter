"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, Lock } from "lucide-react";
import type { Group, GroupSyncLink } from "@/types";
import { MAX_GROUPS } from "@/constants";
import { secondsBucket, track } from "@/lib/analytics";
import { ReportProblem } from "@/components/Feedback/ReportProblem";
import { SETTLE_PARAM, forgetSync, joinGroup } from "@/utils/groupSync";
import { openOnSettleUp } from "@/utils/shareImport";
import { type GroupLink, parseGroupFragment, stretchPassphrase } from "@/utils/groupVault";
import { newId } from "@/utils/ids";
import { awaitWelcome } from "@/utils/joinWelcome";
import { loadGroupsFromStorage, saveGroupsToStorage } from "@/utils/storage";

type State =
	| { step: "opening" }
	| { step: "passphrase"; wrong?: boolean }
	| { step: "error"; title: string; body: string; retry?: boolean };

const ERRORS = {
	invalid: ["This link can't be opened", "It looks incomplete. Ask the person who shared it to send it again."],
	gone: ["This group isn't available", "It was deleted, or its link was reset. Ask someone in the group for the new link."],
	offline: ["Couldn't reach SplitBiller", "Check your connection and try again."],
	limit: ["Too many groups on this device", `You already have ${MAX_GROUPS} groups. Remove one, then open this link again.`],
} as const;

const openOnDashboard = (router: ReturnType<typeof useRouter>, groupId: string) => {
	try {
		sessionStorage.setItem("splitbiller-select-group", groupId);
	} catch {
		/* the dashboard opens on the list instead */
	}
	router.replace("/dashboard");
};

/**
 * A personal link says who's opening it: that member becomes "you" on this
 * device, unless the device already has someone (a shared phone keeps its own).
 */
const asMe = (group: Group, me: string | undefined): Group =>
	me && group.meId == null && group.members.some((m) => m.id === me) ? { ...group, meId: me } : group;

/** Opens a group link: asks for the passphrase if needed, decrypts, and saves the group on this device. */
export const GroupJoin = () => {
	const router = useRouter();
	const link = useRef<GroupLink | null>(null);
	const lastTried = useRef<GroupSyncLink | null>(null);
	const [state, setState] = useState<State>({ step: "opening" });
	const [passphrase, setPassphrase] = useState("");
	const [working, setWorking] = useState(false);

	const fail = (kind: keyof typeof ERRORS, retry = false, cause?: string) => {
		track("group_join_failed", { reason: kind, cause });
		setState({ step: "error", title: ERRORS[kind][0], body: ERRORS[kind][1], retry });
	};

	/** Opened again on a device that already has it: same group, same "you". No second join. */
	const openExisting = (groups: Group[], existing: Group, me: string | undefined) => {
		if (me) saveGroupsToStorage(groups.map((g) => (g === existing ? asMe(g, me) : g)));
		openOnDashboard(router, existing.id);
	};

	const open = async (sync: GroupSyncLink) => {
		lastTried.current = sync;
		const me = link.current?.me;
		const groups = loadGroupsFromStorage();
		const existing = groups.find((g) => g.sync?.secret === sync.secret);
		if (existing) return openExisting(groups, existing, me);
		if (groups.length >= MAX_GROUPS) return fail("limit");
		const localId = newId("group");
		const started = Date.now();
		const result = await joinGroup(sync, localId);
		const seconds = secondsBucket(Date.now() - started);
		if (!result.ok) {
			if (result.reason === "wrong-passphrase") return setState({ step: "passphrase", wrong: true });
			return fail(result.reason, result.reason === "offline", result.cause);
		}
		// The link opened twice at once (two taps, two tabs): the first one to finish keeps the group.
		const now = loadGroupsFromStorage();
		const twin = now.find((g) => g.sync?.secret === sync.secret);
		if (twin) {
			forgetSync(localId);
			return openExisting(now, twin, me);
		}
		const joined: Group = asMe({ ...result.group, sync }, me);
		saveGroupsToStorage([...now, joined]);
		awaitWelcome(localId);
		track("group_joined", { passphrase: Boolean(sync.pass), members: joined.members.length, personal: Boolean(me), seconds });
		// Someone joining a group with bills in it wants to know what they owe first.
		if (joined.expenses.some((e) => e.kind !== "payment")) openOnSettleUp();
		openOnDashboard(router, localId);
	};

	useEffect(() => {
		const parsed = parseGroupFragment(window.location.hash);
		if (new URLSearchParams(window.location.search).has(SETTLE_PARAM)) openOnSettleUp();
		// Keep the key out of the address bar and session history once read.
		if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
		link.current = parsed;
		if (!parsed) return fail("invalid");
		if (parsed.needsPassphrase) {
			const groups = loadGroupsFromStorage();
			const known = groups.find((g) => g.sync?.secret === parsed.secret);
			if (known) return openExisting(groups, known, parsed.me);
			return setState({ step: "passphrase" });
		}
		void open({ secret: parsed.secret });
		// eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per page load
	}, []);

	const submitPassphrase = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!link.current || !passphrase || working) return;
		setWorking(true);
		try {
			await open({ secret: link.current.secret, pass: await stretchPassphrase(link.current.secret, passphrase) });
		} finally {
			setWorking(false);
		}
	};

	return (
		<div className="mx-auto max-w-md px-4 py-16">
			{state.step === "opening" && (
				<p className="flex items-center justify-center gap-2 text-ink-muted" aria-live="polite">
					<Loader2 className="h-4 w-4 animate-spin" />
					Decrypting group…
				</p>
			)}

			{state.step === "passphrase" && (
				<form onSubmit={submitPassphrase} className="surface p-6">
					<span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
						<KeyRound className="h-5 w-5" />
					</span>
					<h1 className="mt-4 font-display text-2xl font-semibold text-ink">Enter the group passphrase</h1>
					<p className="mt-1 text-ink-muted">
						This group needs a passphrase as well as the link. Ask the person who shared it.
					</p>
					<input
						type="password"
						autoComplete="current-password"
						autoFocus
						value={passphrase}
						onChange={(e) => setPassphrase(e.target.value)}
						aria-invalid={state.wrong || undefined}
						aria-describedby={state.wrong ? "pass-error" : undefined}
						className="mt-4 w-full rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-base text-ink focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
					/>
					{state.wrong && (
						<p id="pass-error" role="alert" className="mt-2 text-sm text-negative">
							That passphrase doesn&apos;t open this group.
						</p>
					)}
					<button type="submit" disabled={!passphrase || working} className="btn-primary mt-4 w-full !py-3">
						{working ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
						{working ? "Unlocking…" : "Open group"}
					</button>
				</form>
			)}

			{state.step === "error" && (
				<div className="text-center">
					<h1 className="font-display text-2xl font-semibold text-ink">{state.title}</h1>
					<p className="mt-2 text-ink-muted">{state.body}</p>
					<div className="mt-6 flex justify-center gap-2">
						{state.retry && lastTried.current && (
							<button type="button" className="btn-primary" onClick={() => { setState({ step: "opening" }); void open(lastTried.current!); }}>
								Try again
							</button>
						)}
						<Link href="/dashboard" className="btn-secondary">Your groups</Link>
					</div>
					<ReportProblem problem="join_failed" className="mt-5" />
				</div>
			)}
		</div>
	);
};
