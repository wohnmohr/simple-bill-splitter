/**
 * The homepage demo: a sentence typed into the box, and the group it becomes.
 * The amount is believable for pizza in the visitor's currency.
 * scripts/sentence-demo.test.mjs checks the real parser reads it exactly so.
 */
const PIZZA: Record<string, number> = { INR: 1200, JPY: 3600 };

export const DEMO_FRIENDS = ["Sam", "Jo"];

export const sentenceDemo = (currencyCode: string) => {
	const amount = PIZZA[currencyCode] ?? 120;
	return {
		sentence: `I paid ${amount} for pizza with ${DEMO_FRIENDS.join(" and ")}`,
		amount,
		share: amount / (DEMO_FRIENDS.length + 1),
	};
};
