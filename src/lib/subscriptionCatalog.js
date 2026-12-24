export const SUBSCRIPTION_PLANS = [
  {
    id: "home-basic",
    name: "Basic Home Care",
    audience: "Privathäuser",
    customerType: "consumer",
    monthlyCents: 7900,
    annualCents: 94800,
    annualTradeMinutes: 5 * 60,
    features: ["1–2 Objektkontrollen pro Jahr", "1 Stunde Begutachtung und Beratung pro Jahr", "5 Stunden flexible handwerkliche Leistungen pro Jahr", "Kleinere Maler-, Feuchtigkeits- und Ausbesserungsarbeiten", "Standard-Pflegematerial inklusive", "An- und Rückfahrt bis 10 km Luftlinie inklusive"],
  },
  {
    id: "home-plus",
    name: "Plus Home Care",
    audience: "Privathäuser",
    customerType: "consumer",
    monthlyCents: 22900,
    annualCents: 274800,
    annualTradeMinutes: 16 * 60,
    features: ["2–4 Objektkontrollen pro Jahr", "16 flexible Arbeitsstunden pro Jahr", "Begutachtung, Beratung und Feuchtigkeitscheck", "Kleinere Unterhalts- und Ausbesserungsarbeiten", "1 Entfeuchtungsgeräteeinsatz bis 20 Stunden inklusive", "Standard-Pflegematerial inklusive", "An- und Rückfahrt bis 10 km Luftlinie inklusive"],
  },
  {
    id: "home-premium",
    name: "Premium Home Care",
    audience: "Privathäuser",
    customerType: "consumer",
    monthlyCents: 39300,
    annualCents: 471600,
    annualTradeMinutes: 28 * 60,
    features: ["4–6 Objektkontrollen pro Jahr", "28 flexible Arbeitsstunden pro Jahr", "Erweiterte Begutachtung und Feuchtigkeitsmessung", "Lüftungs- und Entfeuchtungsarbeiten", "Unterhalts- und Wiederherstellungsarbeiten", "1 Entfeuchtungsgeräteeinsatz bis 7 Tage inklusive", "Dokumentation der ausgeführten Leistungen", "Standard-Pflegematerial inklusive", "An- und Rückfahrt bis 10 km Luftlinie inklusive"],
  },
  {
    id: "business-flex",
    name: "Business Care Flex",
    audience: "KMU, Büros und Gewerbeobjekte",
    customerType: "business",
    monthlyCents: 55900,
    annualReferenceCents: 670800,
    annualCents: 648000,
    annualTradeMinutes: 40 * 60,
    features: ["40 flexible Arbeitsstunden pro Jahr (1 Arbeitswoche)", "Jährliche Objektkontrolle", "Maler-, Unterhalts- und Ausbesserungsarbeiten", "Standard-Kleinmaterial inklusive", "Priorisierte Terminvergabe und persönlicher Ansprechpartner", "Digitale Arbeitsrapporte", "Kundenlogin und Stundenguthabenübersicht", "100 % Übertrag des ungenutzten einbezahlten Guthabens bei Verlängerung", "Optionale Firmenlogo-Präsenz im Amigos Partner Network", "An- und Rückfahrt bis 15 km Luftlinie inklusive"],
  },
  {
    id: "business-partner",
    name: "Business Care Partner",
    audience: "Unternehmen, Verwaltungen und grössere Gewerbeobjekte",
    customerType: "business",
    monthlyCents: 109900,
    annualReferenceCents: 1318800,
    annualCents: 1296000,
    annualTradeMinutes: 80 * 60,
    features: ["80 flexible Arbeitsstunden pro Jahr (2 Arbeitswochen)", "Regelmässige Objektkontrollen im Jahreskontingent", "Maler-, Unterhalts- und Ausbesserungsarbeiten", "Standard-Kleinmaterial inklusive", "Einsatzplanung während Betriebsferien", "Priorisierte Terminvergabe und persönlicher Ansprechpartner", "Digitale Arbeitsrapporte und Fotodokumentation", "Kundenlogin und Stundenguthabenübersicht", "100 % Übertrag des ungenutzten einbezahlten Guthabens bei Verlängerung", "Optionale Firmenlogo-Präsenz im Amigos Partner Network", "An- und Rückfahrt bis 15 km Luftlinie inklusive"],
  },
];

export const SWISS_VAT_RATE = 0.081;

const planById = new Map(SUBSCRIPTION_PLANS.map((plan) => [plan.id, plan]));

export function getSubscriptionPlan(id) {
  return planById.get(String(id || "")) || null;
}

export function subscriptionAmount(plan, interval) {
  return interval === "annual" ? (plan.annualCents ?? plan.monthlyCents * 12) : plan.monthlyCents;
}

export function amountIncludingVat(cents) {
  return Math.round(cents * (1 + SWISS_VAT_RATE));
}
