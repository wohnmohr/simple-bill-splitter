import { JsonLdData, toJsonLd } from "@/lib/jsonLd";

export const JsonLd = ({ data }: { data: JsonLdData }) => (
	<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(data) }} />
);
