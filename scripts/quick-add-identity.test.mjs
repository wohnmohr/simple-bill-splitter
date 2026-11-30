// Tests for who "you" are in type-to-split, guessed shares, and "This is me" in the members list.
//   node --test --experimental-strip-types scripts/quick-add-identity.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("./fixtures/alias.mjs", import.meta.url);
const { NEW_ME, claimMe, parseQuickAdd, resolveQuickAdd } = await import("../utils/quickAdd.ts");
const { withMyName } = await import("../utils/myName.ts");
const { applyQuickAdd } = await import("../utils/quickAddSave.ts");
const { calculateBalances } = await import("../utils/calculations.ts");
const { claimMember } = await import("../utils/members.ts");
const { applyOp, diffGroup, emptyState, groupAsChanges, materialize } = await import("../utils/groupOps.ts");

const LISBON = "Lisbon trip: Adam 300 hotel, Maya 90 dinner, Leo 45 taxi, split equally";
const resolve = (text) => resolveQuickAdd(parseQuickAdd(text), []);
const EUR = { code: "EUR", symbol: "€", name: "Euro" };
const empty = { id: "g", name: "Lisbon trip", currency: EUR, members: [], expenses: [] };
const named = (quick) => quick.people.map((p) => (p.isMe ? `${p.name || "?"} (you)` : p.name));

test("a sentence that never says who's typing asks which one you are", () => {
	const quick = resolve(LISBON);
	assert.equal(quick.askMe, true);
	assert.deepEqual(named(quick), ["Adam", "Maya", "Leo", "? (you)"]);
});

test("picking Adam makes you Adam: three people, each expense split three ways", () => {
	const quick = claimMe(resolve(LISBON), "new:adam");
	assert.equal(quick.askMe, undefined);
	assert.deepEqual(named(quick), ["Adam (you)", "Maya", "Leo"]);
	assert.ok(quick.expenses.every((e) => e.participants.length === 3));

	const group = applyQuickAdd(empty, quick);
	assert.equal(group.members.length, 3);
	const adam = group.members.find((m) => m.name === "Adam");
	assert.equal(group.meId, adam.id);
	assert.equal(adam.joined, true);
	// Hotel 100, dinner 30, taxi 15 each: Adam paid 300 and his share is 145, so he's owed 155.
	const balances = calculateBalances(group.members, group.expenses);
	assert.equal(balances.find((b) => b.personId === adam.id).balance, 155);
});

test("a remembered name that matches someone in the sentence picks them without asking", () => {
	const quick = withMyName(resolve(LISBON), "adam");
	assert.equal(quick.askMe, undefined);
	assert.deepEqual(named(quick), ["Adam (you)", "Maya", "Leo"]);
});

test("a remembered name that matches no one still asks, with your name ready for None of these", () => {
	const quick = withMyName(resolve(LISBON), "Zoe");
	assert.equal(quick.askMe, true);
	assert.deepEqual(named(quick), ["Adam", "Maya", "Leo", "Zoe (you)"]);
});

test("when the sentence says I, you are a separate person and nobody is asked", () => {
	const quick = resolve("I paid 120 for pizza with Sam and Jo");
	assert.equal(quick.askMe, undefined);
	assert.deepEqual(named(quick), ["? (you)", "Sam", "Jo"]);
	// Typed as "with Sam", so a remembered "Sam" isn't you: the name is left for you to fill in.
	assert.equal(withMyName(quick, "Sam").people.find((p) => p.key === NEW_ME).name, "");
});

test("picking someone merges your shares into theirs", () => {
	const quick = {
		people: [
			{ key: "new:asha", name: "Asha", isNew: true, isMe: false, unsure: false },
			{ key: NEW_ME, name: "", isNew: true, isMe: true, unsure: true },
		],
		expenses: [{ description: "", amount: 100, paidBy: NEW_ME, participants: ["new:asha", NEW_ME], splitMethod: "exact", weights: { "new:asha": 60, [NEW_ME]: 40 }, monthly: false, unsure: [] }],
	};
	const [e] = claimMe(quick, "new:asha").expenses;
	assert.deepEqual([e.paidBy, e.participants, e.weights], ["new:asha", ["new:asha"], { "new:asha": 100 }]);
});

test("'Priya and Rahul each had 25' gives each of them 25, and the total is what everyone had", () => {
	const [e] = parseQuickAdd("Lunch: Adam 60, Priya and Rahul each had 25, Adam paid").expenses;
	assert.deepEqual(
		{ description: e.description, amount: e.amount, payer: e.payer, participants: e.participants, split: e.split, unsure: e.unsure },
		{ description: "Lunch", amount: 110, payer: "Adam", participants: ["Adam", "Priya", "Rahul"], split: { method: "exact", weights: { Adam: 60, Priya: 25, Rahul: 25 } }, unsure: [] },
	);
});

test("each before an amount, inside an expense and on its own", () => {
	const [dinner] = parseQuickAdd("Dinner 300, Asha and Ben each 100, I paid").expenses;
	assert.deepEqual(dinner.split, { method: "exact", weights: { Asha: 100, Ben: 100 } });
	const [had] = parseQuickAdd("Priya and Rahul each had 25, I paid").expenses;
	assert.deepEqual([had.amount, had.participants], [50, ["Priya", "Rahul"]]);
	// Without one payer for all of it, names with amounts are still who paid what.
	assert.deepEqual(parseQuickAdd("Adam 300 hotel, Maya 90 dinner").expenses.map((x) => x.payer), ["Adam", "Maya"]);
});

test("a share the sentence didn't state is flagged and named as guessed", () => {
	const [e] = resolve("Pizza 120, Sam and Jo each owe 40").expenses;
	assert.deepEqual(e.guessed, [NEW_ME]);
	assert.ok(e.unsure.includes("split"));
	assert.equal(e.weights[NEW_ME], 40);
	// Every share stated: nothing guessed.
	const [lunch] = resolve("Lunch: Adam 60, Priya and Rahul each had 25, Adam paid").expenses;
	assert.equal(lunch.guessed, undefined);
	assert.deepEqual(lunch.unsure, []);
});

// "This is me" in the members list.
const people = [{ id: "adam", name: "Adam" }, { id: "maya", name: "Maya" }, { id: "leo", name: "Leo" }, { id: "me", name: "Adam", joined: true }];
const everyone = people.map((p) => p.id);
const trip = {
	...empty,
	members: people,
	meId: "me",
	expenses: [
		{ id: "hotel", amount: 300, paidBy: "adam", participants: everyone, splitMethod: "equally" },
		{ id: "dinner", amount: 90, paidBy: "maya", participants: everyone, splitMethod: "exact", amounts: { adam: 20, maya: 20, leo: 20, me: 30 } },
		{ id: "taxi", amount: 45, paidBy: "me", payers: { me: 25, leo: 20 }, participants: ["me", "leo"], splitMethod: "equally" },
	],
	comments: [{ id: "c", expenseId: "hotel", by: "me", text: "nice", at: 1 }],
};

test("This is me moves your entries onto that person, so the duplicate goes and splits add up", () => {
	const after = claimMember(trip, "adam");
	assert.equal(after.meId, "adam");
	assert.deepEqual(after.members.map((m) => m.id), ["adam", "maya", "leo"]);
	assert.equal(after.members[0].joined, true);
	const [hotel, dinner, taxi] = after.expenses;
	assert.deepEqual(hotel.participants, ["adam", "maya", "leo"]);
	assert.deepEqual(dinner.amounts, { adam: 50, maya: 20, leo: 20 });
	assert.deepEqual([taxi.paidBy, taxi.payers, taxi.participants], ["adam", { adam: 25, leo: 20 }, ["adam", "leo"]]);
	assert.equal(after.comments[0].by, "adam");
	assert.equal(after.expenses.length, trip.expenses.length);
	// The money still adds up: balances sum to zero. Adam paid 325, his share is 100 + 50 + 22.5.
	const balances = calculateBalances(after.members, after.expenses);
	assert.ok(Math.abs(balances.reduce((s, b) => s + b.balance, 0)) < 0.01);
	assert.equal(balances.find((b) => b.personId === "adam").balance, 152.5);
});

test("in a shared group the duplicate is only marked as left, and no entry is deleted for anyone", () => {
	const shared = { ...trip, sync: { secret: "s" } };
	const after = claimMember(shared, "adam");
	assert.deepEqual(after.members.find((m) => m.id === "me"), { id: "me", name: "Adam", joined: true, left: true });
	const changes = diffGroup(shared, after);
	assert.ok(changes.every((c) => c.v !== null), "nothing is deleted");

	const state = emptyState();
	let t = 0;
	for (const c of [...groupAsChanges(shared), ...changes]) applyOp(state, { ...c, i: `o${++t}`, t });
	const other = materialize(state, { id: "g" });
	assert.deepEqual(other.expenses.map((e) => e.id), ["hotel", "dinner", "taxi"]);
	assert.deepEqual(other.expenses[0].participants, ["adam", "maya", "leo"]);
});

test("This is me with no you yet just says who you are", () => {
	const after = claimMember({ ...trip, meId: undefined }, "maya");
	assert.equal(after.meId, "maya");
	assert.deepEqual(after.expenses, trip.expenses);
	assert.equal(after.members.length, 4);
});
