// The homepage demo shows what the app really does with its sentence.
//   node --test --experimental-strip-types scripts/sentence-demo.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { ME, parseQuickAdd } from "../utils/quickAdd.ts";
import { DEMO_FRIENDS, sentenceDemo } from "../utils/sentenceDemo.ts";

test("the demo sentence parses into the group the demo shows, in every currency", () => {
	for (const code of ["INR", "JPY", "USD", "EUR", "GBP"]) {
		const { sentence, amount, share } = sentenceDemo(code);
		const { expenses } = parseQuickAdd(sentence);
		assert.equal(expenses.length, 1, sentence);
		const [e] = expenses;
		assert.equal(e.description, "Pizza", sentence);
		assert.equal(e.amount, amount, sentence);
		assert.equal(e.payer, ME, sentence);
		assert.deepEqual(e.participants, [ME, ...DEMO_FRIENDS], sentence);
		assert.deepEqual(e.split, { method: "equally" }, sentence);
		assert.deepEqual(e.unsure, [], sentence);
		assert.ok(Number.isInteger(share), `${sentence} splits evenly`);
	}
});
