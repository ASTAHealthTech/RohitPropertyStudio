/**
 * Embassy Millennium (Embassy's working name "Codename Millennium"), Whitefield.
 * Every figure here is from Embassy's pre-launch price sheet and launch note (Dec 2026),
 * shared with 100 Yards as a channel partner. No RERA number yet: the page says so.
 * Pictures under /embassy/ are AI-made artistic impressions, not Embassy's renders,
 * and the page labels them that way.
 */
export const EMBASSY_SLUG = "embassy-millennium";
export const EMBASSY_NAME = "Embassy Millennium";

export const embassyUnits = [
  { code: "2B + 2T", label: "2 BHK, 2 baths", what: "2 bedrooms, 2 bathrooms", size: "1,250", price: "1.47", eoi: "₹2 lakh" },
  { code: "3B + 2T", label: "3 BHK, 2 baths", what: "3 bedrooms, 2 bathrooms", size: "1,560", price: "1.81", eoi: "₹2 lakh" },
  { code: "3B + 3T", label: "3 BHK, 3 baths", what: "3 bedrooms, 3 bathrooms", size: "1,890", price: "2.19", eoi: "₹3 lakh" },
  { code: "3B + 3T + SR", label: "3 BHK, 3 baths + SR", what: "3 bedrooms, 3 bathrooms and an extra room (SR)", size: "2,140", price: "2.47", eoi: "₹3 lakh" },
] as const;

/** Value used by the form's "Home you want" question; also what the price table's buttons pick. */
export const unitOption = (unit: (typeof embassyUnits)[number]) => `${unit.code} (${unit.size} sq ft)`;

export const embassyFacts = [
  { value: "4.65", count: null, suffix: "", label: "acre Miyawaki forest inside the project" },
  { value: "16", count: 16, suffix: "", label: "acre lake beside the site" },
  { value: "6", count: 6, suffix: "", label: "towers, each ground + 36 floors" },
  { value: "45,000+", count: 45000, suffix: "+", label: "sq ft clubhouse, ground + 1" },
  { value: "30+", count: 30, suffix: "+", label: "amenities" },
] as const;
