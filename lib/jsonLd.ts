import { SITE_URL } from "@/lib/site";

/** Structured data that search engines and AI answer engines read (schema.org JSON-LD). */
export type JsonLdData = Record<string, unknown>;

export const faqPageLd = (faqs: { q: string; a: string }[]): JsonLdData => ({
	"@context": "https://schema.org",
	"@type": "FAQPage",
	mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

/** Trail from the home page to this one, as [name, path] pairs. Shown above the result in Google. */
export const breadcrumbLd = (trail: [name: string, path: string][]): JsonLdData => ({
	"@context": "https://schema.org",
	"@type": "BreadcrumbList",
	itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
});

/** JSON for a <script> tag: "<" is escaped so no string can close the tag early. */
export const toJsonLd = (data: JsonLdData) => JSON.stringify(data).replace(/</g, "\\u003c");
