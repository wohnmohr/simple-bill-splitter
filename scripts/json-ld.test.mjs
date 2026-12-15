// Tests for the structured-data helpers (lib/jsonLd.ts).
//   node --test --experimental-strip-types scripts/json-ld.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("./fixtures/alias.mjs", import.meta.url);
const { breadcrumbLd, faqPageLd, howToLd, itemListLd, orgPageLd, toJsonLd } = await import("../lib/jsonLd.ts");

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

test("how-to steps are numbered in order", () => {
	const ld = howToLd("How to split", [{ title: "Add people", body: "Type names." }, { title: "Share", body: "Send the link." }]);
	assert.deepEqual(ld.step.map((s) => [s.position, s.name, s.text]), [[1, "Add people", "Type names."], [2, "Share", "Send the link."]]);
});

test("item lists point at absolute www URLs", () => {
	const ld = itemListLd([["Trip", "/split/trip"]]);
	assert.deepEqual(ld.itemListElement, [{ "@type": "ListItem", position: 1, name: "Trip", url: "https://www.splitbiller.com/split/trip" }]);
});

test("about and contact pages point at the one organization entity", () => {
	const [page, org] = orgPageLd("AboutPage", "/about")["@graph"];
	assert.equal(page.about["@id"], org["@id"]);
	assert.equal(page.url, "https://www.splitbiller.com/about");
});

test("the demo video's data uses absolute URLs and links to the organization", async () => {
	const { videoLd: v } = await import("../lib/jsonLd.ts");
	const ld = v({ name: "Demo", description: "d", src: "/promo/a.mp4", thumbnail: "/promo/a.jpg", uploadDate: "2026-10-30", duration: "PT42S" });
	assert.equal(ld.contentUrl, "https://www.splitbiller.com/promo/a.mp4");
	assert.deepEqual(ld.thumbnailUrl, ["https://www.splitbiller.com/promo/a.jpg"]);
	assert.equal(ld.publisher["@id"], "https://www.splitbiller.com/#org");
	assert.equal(v({ name: "x", description: "d", src: "https://cdn.example/a.mp4", thumbnail: "/a.jpg", uploadDate: "2026-10-30", duration: "PT1S" }).contentUrl, "https://cdn.example/a.mp4");
});
