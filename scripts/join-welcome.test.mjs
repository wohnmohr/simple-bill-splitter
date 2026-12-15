// Tests for the welcome shown after joining a group from a link (utils/joinWelcome.ts).
//   node --test --experimental-strip-types scripts/join-welcome.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";

const store = new Map();
globalThis.localStorage = {
	getItem: (k) => (store.has(k) ? store.get(k) : null),
	setItem: (k, v) => store.set(k, String(v)),
	removeItem: (k) => store.delete(k),
};
const { awaitWelcome, endWelcome, needsWelcome, welcomePending } = await import("../utils/joinWelcome.ts");

test("a joined group waits for its welcome until it ends", () => {
	awaitWelcome("g1");
	awaitWelcome("g1"); // opened twice: still one entry
	awaitWelcome("g2");
	assert.ok(needsWelcome("g1"));
	assert.ok(welcomePending(["g1", "g9"]));
	endWelcome("g1");
	assert.equal(needsWelcome("g1"), false);
	assert.ok(needsWelcome("g2"));
	endWelcome("g2");
	assert.equal(store.size, 0, "nothing left behind once every welcome ends");
});

test("a deleted group's welcome doesn't hold anything back", () => {
	awaitWelcome("gone");
	assert.equal(welcomePending(["other"]), false);
	endWelcome("gone");
});

test("damaged or blocked storage means no welcome, never a crash", () => {
	store.set("splitbiller-join-welcome", "{not json");
	assert.equal(needsWelcome("g1"), false);
	store.set("splitbiller-join-welcome", JSON.stringify(["g1", 7, null]));
	assert.ok(needsWelcome("g1"));
	store.clear();
	const { setItem } = globalThis.localStorage;
	globalThis.localStorage.setItem = () => {
		throw new DOMException("full", "QuotaExceededError");
	};
	assert.doesNotThrow(() => awaitWelcome("g1"));
	globalThis.localStorage.setItem = setItem;
});
