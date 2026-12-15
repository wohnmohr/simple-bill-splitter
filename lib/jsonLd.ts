import { SITE_URL } from "@/lib/site";
import { CONTACT_EMAIL } from "@/content/contact";

/** Structured data that search engines and AI answer engines read (schema.org JSON-LD). */
export type JsonLdData = Record<string, unknown>;

export const faqPageLd = (faqs: { q: string; a: string }[]): JsonLdData => ({
	"@context": "https://schema.org",
	"@type": "FAQPage",
	mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

/** The brand entity. Pages point at it by @id so engines tie them to one organisation. */
export const ORGANIZATION_ID = `${SITE_URL}/#org`;
export const organizationLd: JsonLdData = {
	"@type": "Organization",
	"@id": ORGANIZATION_ID,
	name: "SplitBiller",
	url: SITE_URL,
	logo: `${SITE_URL}/web-app-manifest-512x512.png`,
	description:
		"Free bill splitter that needs no signup, keeps groups on your phone and encrypts shared groups end to end, with one-tap UPI pay-back in India.",
	email: CONTACT_EMAIL,
	parentOrganization: { "@type": "Organization", name: "wohnmohr", url: "https://www.wohnmohr.com" },
	sameAs: ["https://www.producthunt.com/products/split-biller"],
};

/** A page of a given schema.org type (AboutPage, ContactPage…) that is about SplitBiller itself. */
export const orgPageLd = (type: string, path: string): JsonLdData => ({
	"@context": "https://schema.org",
	"@graph": [{ "@type": type, url: `${SITE_URL}${path}`, about: { "@id": ORGANIZATION_ID } }, organizationLd],
});

/** Numbered steps, e.g. a tool page's "How it works". */
export const howToLd = (name: string, steps: { title: string; body: string }[]): JsonLdData => ({
	"@context": "https://schema.org",
	"@type": "HowTo",
	name,
	step: steps.map(({ title, body }, i) => ({ "@type": "HowToStep", position: i + 1, name: title, text: body })),
});

/** A hub page's list of linked pages, as [name, path] pairs. */
export const itemListLd = (items: [name: string, path: string][]): JsonLdData => ({
	"@context": "https://schema.org",
	"@type": "ItemList",
	itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, url: `${SITE_URL}${path}` })),
});

/** Trail from the home page to this one, as [name, path] pairs. Shown above the result in Google. */
export const breadcrumbLd = (trail: [name: string, path: string][]): JsonLdData => ({
	"@context": "https://schema.org",
	"@type": "BreadcrumbList",
	itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
});

/** JSON for a <script> tag: "<" is escaped so no string can close the tag early. */
/** A video whose own page is its watch page; `src` and `thumbnail` may be site paths or absolute URLs. */
export const videoLd = (v: { name: string; description: string; src: string; thumbnail: string; uploadDate: string; duration: string }): JsonLdData => {
	const abs = (u: string) => (u.startsWith("/") ? `${SITE_URL}${u}` : u);
	return {
		"@context": "https://schema.org",
		"@type": "VideoObject",
		name: v.name,
		description: v.description,
		thumbnailUrl: [abs(v.thumbnail)],
		contentUrl: abs(v.src),
		uploadDate: v.uploadDate,
		duration: v.duration,
		publisher: { "@id": ORGANIZATION_ID },
	};
};

export const toJsonLd = (data: JsonLdData) => JSON.stringify(data).replace(/</g, "\\u003c");
