// Search results cut titles at about 600px (~60-70 characters), so longer ones lose their ending.
//   node --test --experimental-strip-types scripts/seo-titles.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("./fixtures/alias.mjs", import.meta.url);
const { TOOL_PAGES } = await import("../content/tools.ts");

test("tool page titles fit a search result", () => {
	const long = Object.values(TOOL_PAGES).filter((p) => p.metaTitle.length > 70).map((p) => p.slug);
	assert.deepEqual(long, []);
});

// Descriptions past ~160 characters get cut with an ellipsis in results and lose the call to action.
test("tool page descriptions fit a search result", () => {
	const long = Object.values(TOOL_PAGES).filter((p) => p.metaDescription.length > 160).map((p) => `${p.slug} (${p.metaDescription.length})`);
	assert.deepEqual(long, []);
});
