// Tests for the structured-data helpers (lib/jsonLd.ts).
//   node --test --experimental-strip-types scripts/json-ld.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("./fixtures/alias.mjs", import.meta.url);
const { breadcrumbLd, faqPageLd, toJsonLd } = await import("../lib/jsonLd.ts");

test("FAQ pairs become schema.org questions with accepted answers", () => {
	const ld = faqPageLd([{ q: "Free?", a: "Yes." }]);
	assert.equal(ld["@type"], "FAQPage");
	assert.deepEqual(ld.mainEntity, [{ "@type": "Question", name: "Free?", acceptedAnswer: { "@type": "Answer", text: "Yes." } }]);
});

test("breadcrumbs are numbered from 1 with absolute www URLs", () => {
	const ld = breadcrumbLd([["Home", "/"], ["Tools", "/tools"]]);
	assert.deepEqual(
		ld.itemListElement.map((i) => [i.position, i.item]),
		[[1, "https://www.splitbiller.com/"], [2, "https://www.splitbiller.com/tools"]],
	);
});

test("text can't close the script tag early", () => {
	const json = toJsonLd(faqPageLd([{ q: "</script><script>alert(1)</script>", a: "a < b" }]));
	assert.ok(!json.includes("<"));
	assert.equal(JSON.parse(json).mainEntity[0].name, "</script><script>alert(1)</script>");
});
