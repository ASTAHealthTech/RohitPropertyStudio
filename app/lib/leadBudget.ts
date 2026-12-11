/**
 * The budget bands every property form offers, and the rule that decides whether a budget
 * can buy into a project. Kept in one file so the form and the lead endpoint never disagree.
 */
export const BUDGET_BANDS = [
  { label: "Under ₹75 Lakh", topLakh: 75 },
  { label: "₹75 Lakh – ₹1.5 Cr", topLakh: 150 },
  { label: "₹1.5 Cr – ₹2 Cr", topLakh: 200 },
  { label: "₹2 Cr – ₹3 Cr", topLakh: 300 },
  { label: "Above ₹3 Cr", topLakh: Infinity },
] as const;

export const BUDGET_UNSURE = "Not sure yet";
/** Bands used before December 2026. Leads already on the desk still carry them. */
const RETIRED_BANDS: Record<string, number> = { "₹1.5 Cr – ₹3 Cr": 300 };

export const BUDGET_OPTIONS: string[] = [...BUDGET_BANDS.map((band) => band.label), BUDGET_UNSURE];

/** With no project price to compare against, only the lowest band is out of range. */
const FLOOR_LAKH = 75.01;

/**
 * True when the top of the chosen band is still below the project's starting price,
 * so the visitor has told us they cannot buy the smallest home there.
 */
export function budgetBelowStart(budget: string | undefined, startLakh?: number | null) {
  if (!budget || budget === BUDGET_UNSURE) return false;
  const top = BUDGET_BANDS.find((band) => band.label === budget)?.topLakh ?? RETIRED_BANDS[budget];
  if (top === undefined) return false;
  const start = typeof startLakh === "number" && startLakh > 0 ? startLakh : FLOOR_LAKH;
  return top < Math.max(start, FLOOR_LAKH);
}
