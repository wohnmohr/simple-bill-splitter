import type { Metadata } from "next";
import { LandingPage } from "@/components/Landing/LandingPage";
import { SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/UI/JsonLd";
import { ORGANIZATION_ID, organizationLd } from "@/lib/jsonLd";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Tells search and AI engines the site's name (shown above the result), who makes it, and that the app is free.
const jsonLd = {
	"@context": "https://schema.org",
	"@graph": [
		{ "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "SplitBiller", url: SITE_URL, inLanguage: "en-IN" },
		organizationLd,
		{
			"@type": "WebApplication",
			name: "SplitBiller",
			url: `${SITE_URL}/dashboard`,
			applicationCategory: "FinanceApplication",
			operatingSystem: "Any",
			offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
			publisher: { "@id": ORGANIZATION_ID },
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
