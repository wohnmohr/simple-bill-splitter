import type { Metadata } from "next";
import { LandingPage } from "@/components/Landing/LandingPage";
import { SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/UI/JsonLd";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Tells search and AI engines the site's name (shown above the result), who makes it, and that the app is free.
const jsonLd = {
	"@context": "https://schema.org",
	"@graph": [
		{ "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "SplitBiller", url: SITE_URL, inLanguage: "en-IN" },
		{
			"@type": "Organization",
			"@id": `${SITE_URL}/#org`,
			name: "SplitBiller",
			url: SITE_URL,
			logo: `${SITE_URL}/web-app-manifest-512x512.png`,
			description: "Free bill splitter that needs no signup, keeps groups on your phone and encrypts shared groups end to end, with one-tap UPI pay-back in India.",
			parentOrganization: { "@type": "Organization", name: "wohnmohr", url: "https://www.wohnmohr.com" },
			sameAs: ["https://www.producthunt.com/products/split-biller"],
		},
		{
			"@type": "WebApplication",
			name: "SplitBiller",
			url: `${SITE_URL}/dashboard`,
			applicationCategory: "FinanceApplication",
			operatingSystem: "Any",
			offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
			publisher: { "@id": `${SITE_URL}/#org` },
		},
	],
};

export default function Landing() {
	return (
		<>
			<JsonLd data={jsonLd} />
			<LandingPage />
		</>
	);
}
