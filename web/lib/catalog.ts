/**
 * Landing page catalog (tiles, with illustrations) and the fallback lead-form options used when
 * n8n is unreachable. The live in-stock list for the dropdown comes from lib/server/n8n.ts.
 */
export type CatalogItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  /** Short spec line shown on the landing page tile. */
  spec: string;
  art: "headphones" | "earbuds" | "speaker" | "watch" | "charger" | "powerbank";
};

export const LANDING_PRODUCTS: CatalogItem[] = [
  { id: "PRD-001", name: "אוזניות אלחוטיות עם סינון רעשים", category: "אוזניות", price: 449, spec: "סינון רעשים אקטיבי", art: "headphones" },
  { id: "PRD-002", name: "אוזניות ספורט בלוטות'", category: "אוזניות", price: 199, spec: "בלוטות' · לאימונים", art: "earbuds" },
  { id: "PRD-003", name: "רמקול בלוטות' נייד עמיד במים", category: "רמקולים", price: 279, spec: "נייד · עמיד במים", art: "speaker" },
  { id: "PRD-004", name: "שעון חכם עם מד דופק", category: "שעונים חכמים", price: 699, spec: "מד דופק מובנה", art: "watch" },
  { id: "PRD-005", name: "מטען מהיר USB-C 65W", category: "מטענים וכבלים", price: 149, spec: "USB-C · ‏65W", art: "charger" },
  { id: "PRD-006", name: "סוללה ניידת 20,000mAh", category: "מטענים וכבלים", price: 179, spec: "‏20,000mAh", art: "powerbank" },
];

/** Value of the "something else" option in the lead form's product dropdown. */
export const LEAD_OTHER_PRODUCT = "אחר";

export const FALLBACK_LEAD_PRODUCTS: string[] = [...LANDING_PRODUCTS.map((p) => p.name), LEAD_OTHER_PRODUCT];
