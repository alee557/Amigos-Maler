export const SUBSCRIPTION_PLANS = [
  {
    id: "home-basic",
    name: "Basic Home Care",
    audience: "Privathäuser",
    monthlyCents: 8900,
    features: ["Jährliche Immobilienkontrolle", "Kleine Ausbesserungen", "Priorisierte Empfehlungen", "Persönliche Dokumentation"],
  },
  {
    id: "home-plus",
    name: "Plus Home Care",
    audience: "Privathäuser",
    monthlyCents: 19900,
    featured: true,
    features: ["Halbjährliche Immobilienkontrolle", "Kleine Ausbesserungen inklusive", "Saisonale Wartung", "Persönliche Betreuung"],
  },
  {
    id: "home-premium",
    name: "Premium Home Care",
    audience: "Privathäuser",
    monthlyCents: 39900,
    features: ["Monatliche Immobilienkontrolle", "Ausbesserungen und Wartung", "Frühzeitige Schadenserkennung", "Individueller Wartungsplan"],
  },
  {
    id: "business-partner",
    name: "Business Partner",
    audience: "Immobilienverwaltungen und Unternehmen",
    monthlyCents: 19900,
    features: ["Halbjährliche Kontrollen", "Planbare Wartung", "Bevorzugte Terminvergabe", "Dokumentierte Empfehlungen"],
  },
];

const planById = new Map(SUBSCRIPTION_PLANS.map((plan) => [plan.id, plan]));

export function getSubscriptionPlan(id) {
  return planById.get(String(id || "")) || null;
}

export function subscriptionAmount(plan, interval) {
  return interval === "annual" ? plan.monthlyCents * 12 : plan.monthlyCents;
}
