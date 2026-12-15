"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { SUBSCRIPTION_PLANS, subscriptionAmount } from "@/lib/subscriptionCatalog";
import styles from "./Order.module.css";

const copy = {
  en: {
    kicker: "Amigos Home Care", title: "Care for your property. Clearly arranged.", intro: "Choose your plan and billing cycle. We confirm activation with you personally.",
    planProgress: "Plan", billingProgress: "Billing", detailsProgress: "Details", continueBilling: "Continue to billing", continueDetails: "Continue to details", back: "Back",
    planTitle: "Choose your plan", planText: "Select the level of care that suits your property.", perMonth: "/ month", mostPopular: "Most popular",
    billingTitle: "Choose billing", billingText: "Pay monthly or view the full annual amount.", monthly: "Monthly", annual: "Annually", perMonthLong: "per month", perYear: "per year",
    detailsTitle: "Your details", detailsText: "We use this information for the agreement and activation.", name: "Name", namePlaceholder: "Your full name", email: "Email", phone: "Phone", phonePlaceholder: "+41", address: "Property address", addressPlaceholder: "Street, postcode and city", notes: "Notes (optional)", notesPlaceholder: "Anything we should know about the property?",
    termsBefore: "I accept the", termsLink: "Terms and Conditions", termsAfter: "and confirm this binding order.", summary: "Order summary", annualTotal: "Annual total", monthlyTotal: "Monthly total", addons: "Add-ons will appear here once their final prices have been approved.", noCard: "No card payment today", noCardText: "Activation and invoicing are confirmed personally by our team.", submit: "Place binding order", sending: "Saving your order…", submitError: "Your order could not be placed. Please review the details and try again.", confirmed: "Order confirmed", thanks: "Thank you.", orderNumber: "Your order number is", activation: "Our team will contact you personally to arrange activation.", createAccount: "Create customer account", accountOrder: "This order is now available in your customer account.", viewOrders: "View my orders & subscriptions",
  },
  de: {
    kicker: "Amigos Home Care", title: "Pflege für Ihre Immobilie. Klar zusammengestellt.", intro: "Wählen Sie Plan und Abrechnung. Die Aktivierung bestätigen wir persönlich mit Ihnen.",
    planProgress: "Paket", billingProgress: "Abrechnung", detailsProgress: "Angaben", continueBilling: "Weiter zur Abrechnung", continueDetails: "Weiter zu den Angaben", back: "Zurück",
    planTitle: "Paket auswählen", planText: "Wählen Sie die Betreuung, die zu Ihrer Immobilie passt.", perMonth: "/ Monat", mostPopular: "Am beliebtesten",
    billingTitle: "Abrechnung wählen", billingText: "Monatlich bezahlen oder den vollständigen Jahresbetrag anzeigen.", monthly: "Monatlich", annual: "Jährlich", perMonthLong: "pro Monat", perYear: "pro Jahr",
    detailsTitle: "Ihre Angaben", detailsText: "Diese Daten verwenden wir für Vertrag und Aktivierung.", name: "Name", namePlaceholder: "Ihr vollständiger Name", email: "E-Mail", phone: "Telefon", phonePlaceholder: "+41", address: "Adresse der Immobilie", addressPlaceholder: "Strasse, PLZ und Ort", notes: "Hinweise (optional)", notesPlaceholder: "Was sollten wir über die Immobilie wissen?",
    termsBefore: "Ich akzeptiere die", termsLink: "AGB", termsAfter: "und bestätige diese verbindliche Bestellung.", summary: "Bestellübersicht", annualTotal: "Jahresbetrag", monthlyTotal: "Monatlicher Betrag", addons: "Zusatzleistungen erscheinen hier, sobald die finalen Preise freigegeben sind.", noCard: "Heute keine Kartenzahlung", noCardText: "Aktivierung und Rechnungsstellung bestätigt unser Team persönlich.", submit: "Zahlungspflichtig bestellen", sending: "Bestellung wird gespeichert…", submitError: "Die Bestellung konnte nicht gespeichert werden. Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.", confirmed: "Bestellung bestätigt", thanks: "Vielen Dank.", orderNumber: "Ihre Bestellnummer ist", activation: "Unser Team meldet sich persönlich bei Ihnen, um die Aktivierung zu vereinbaren.", createAccount: "Kundenkonto erstellen", accountOrder: "Diese Bestellung ist jetzt in Ihrem Kundenkonto verfügbar.", viewOrders: "Meine Bestellungen & Abos anzeigen",
  },
  es: {
    kicker: "Amigos Home Care", title: "Cuidado para su propiedad. Todo claramente organizado.", intro: "Elija su plan y ciclo de facturación. Confirmamos la activación personalmente.",
    planProgress: "Plan", billingProgress: "Facturación", detailsProgress: "Datos", continueBilling: "Continuar a facturación", continueDetails: "Continuar a los datos", back: "Atrás",
    planTitle: "Elija su plan", planText: "Seleccione el nivel de cuidado adecuado para su propiedad.", perMonth: "/ mes", mostPopular: "Más popular",
    billingTitle: "Elija la facturación", billingText: "Pague mensualmente o consulte el importe anual completo.", monthly: "Mensual", annual: "Anual", perMonthLong: "al mes", perYear: "al año",
    detailsTitle: "Sus datos", detailsText: "Usamos estos datos para el contrato y la activación.", name: "Nombre", namePlaceholder: "Nombre completo", email: "Correo electrónico", phone: "Teléfono", phonePlaceholder: "+41", address: "Dirección de la propiedad", addressPlaceholder: "Calle, código postal y ciudad", notes: "Notas (opcional)", notesPlaceholder: "¿Qué debemos saber sobre la propiedad?",
    termsBefore: "Acepto los", termsLink: "Términos y condiciones", termsAfter: "y confirmo este pedido vinculante.", summary: "Resumen del pedido", annualTotal: "Total anual", monthlyTotal: "Total mensual", addons: "Los servicios adicionales aparecerán cuando se aprueben los precios finales.", noCard: "Sin pago con tarjeta hoy", noCardText: "Nuestro equipo confirma personalmente la activación y la facturación.", submit: "Realizar pedido vinculante", sending: "Guardando su pedido…", submitError: "No se pudo realizar el pedido. Revise los datos e inténtelo de nuevo.", confirmed: "Pedido confirmado", thanks: "Gracias.", orderNumber: "Su número de pedido es", activation: "Nuestro equipo se pondrá en contacto con usted para organizar la activación.", createAccount: "Crear cuenta de cliente", accountOrder: "Este pedido ya está disponible en su cuenta de cliente.", viewOrders: "Ver mis pedidos y suscripciones",
  },
};

const planCopy = {
  en: {
    "home-basic": { name: "Basic Home Care", audience: "Private homes", features: ["Annual property inspection", "Minor touch-ups", "Priority recommendations", "Personal documentation"] },
    "home-plus": { name: "Plus Home Care", audience: "Private homes", features: ["Twice-yearly property inspection", "Minor touch-ups included", "Seasonal maintenance", "Personal support"] },
    "home-premium": { name: "Premium Home Care", audience: "Private homes", features: ["Monthly property inspection", "Touch-ups and maintenance", "Early damage detection", "Individual maintenance plan"] },
    "business-partner": { name: "Business Partner", audience: "Property managers and businesses", features: ["Twice-yearly inspections", "Plannable maintenance", "Priority scheduling", "Documented recommendations"] },
  },
  de: {
    "home-basic": { name: "Basis-Hausbetreuung", audience: "Privathäuser", features: ["Jährliche Immobilienkontrolle", "Kleine Ausbesserungen", "Priorisierte Empfehlungen", "Persönliche Dokumentation"] },
    "home-plus": { name: "Plus-Hausbetreuung", audience: "Privathäuser", features: ["Halbjährliche Immobilienkontrolle", "Kleine Ausbesserungen inklusive", "Saisonale Wartung", "Persönliche Betreuung"] },
    "home-premium": { name: "Premium-Hausbetreuung", audience: "Privathäuser", features: ["Monatliche Immobilienkontrolle", "Ausbesserungen und Wartung", "Frühzeitige Schadenserkennung", "Individueller Wartungsplan"] },
    "business-partner": { name: "Geschäftspartner", audience: "Immobilienverwaltungen und Unternehmen", features: ["Halbjährliche Kontrollen", "Planbare Wartung", "Bevorzugte Terminvergabe", "Dokumentierte Empfehlungen"] },
  },
  es: {
    "home-basic": { name: "Cuidado básico del hogar", audience: "Viviendas privadas", features: ["Inspección anual", "Pequeños retoques", "Recomendaciones prioritarias", "Documentación personal"] },
    "home-plus": { name: "Cuidado Plus del hogar", audience: "Viviendas privadas", features: ["Dos inspecciones al año", "Pequeños retoques incluidos", "Mantenimiento estacional", "Atención personal"] },
    "home-premium": { name: "Cuidado Premium del hogar", audience: "Viviendas privadas", features: ["Inspección mensual", "Retoques y mantenimiento", "Detección temprana de daños", "Plan de mantenimiento individual"] },
    "business-partner": { name: "Socio empresarial", audience: "Administradores y empresas", features: ["Dos inspecciones al año", "Mantenimiento planificable", "Citas prioritarias", "Recomendaciones documentadas"] },
  },
};

const money = (cents, locale) => new Intl.NumberFormat(locale === "de" ? "de-CH" : locale === "es" ? "es-CH" : "en-CH", { style: "currency", currency: "CHF", minimumFractionDigits: 0 }).format(cents / 100);

export default function OrderConfigurator({ initialPlan, customerEmail = "" }) {
  const { locale } = useLanguage();
  const c = copy[locale] || copy.en;
  const localizedPlans = planCopy[locale] || planCopy.en;
  const [planId, setPlanId] = useState(initialPlan);
  const [interval, setInterval] = useState("monthly");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);
  const checkoutRef = useRef(null);
  const plan = useMemo(() => SUBSCRIPTION_PLANS.find((item) => item.id === planId) || SUBSCRIPTION_PLANS[0], [planId]);
  const planText = localizedPlans[plan.id];
  const total = subscriptionAmount(plan, interval);

  useEffect(() => {
    const form = checkoutRef.current;
    if (!form) return;
    form.elements.name?.setAttribute("placeholder", c.namePlaceholder);
    form.elements.phone?.setAttribute("placeholder", c.phonePlaceholder);
    form.elements.propertyAddress?.setAttribute("placeholder", c.addressPlaceholder);
    form.elements.notes?.setAttribute("placeholder", c.notesPlaceholder);
  }, [locale, c]);

  async function submit(event) {
    event.preventDefault(); setError(""); setSending(true);
    const data = new FormData(event.currentTarget);
    data.set("planId", plan.id); data.set("billingInterval", interval); data.set("locale", locale);
    try {
      const response = await fetch("/api/subscription-orders", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(c.submitError);
      setOrder(result.order);
    } catch { setError(c.submitError); }
    finally { setSending(false); }
  }

  if (order) {
    const hasCustomerAccount = Boolean(customerEmail);
    return <main className={styles.page} data-i18n-skip><section className={styles.success} aria-live="polite"><i aria-hidden="true">✓</i><p>{c.confirmed}</p><h1>{c.thanks}</h1><span>{c.orderNumber} <strong>{order.orderNo}</strong>. {c.activation}</span>{hasCustomerAccount && <small>{c.accountOrder}</small>}<Link href={hasCustomerAccount ? "/customer/orders" : "/customer/register"}>{hasCustomerAccount ? c.viewOrders : c.createAccount}</Link></section></main>;
  }

  return <main className={styles.page} data-i18n-skip>
    <header className={styles.intro}>
      <div className={styles.introCopy}><p>{c.kicker}</p><h1>{c.title}</h1><span>{c.intro}</span></div>
    </header>

    <form ref={checkoutRef} id="checkout" className={styles.checkout} onSubmit={submit}>
      <div className={styles.configurator}>
        <section className={styles.step}>
          <div className={styles.stepTitle}><span>01</span><div><h2>{c.planTitle}</h2><p>{c.planText}</p></div></div>
          <div className={styles.planGrid}>{SUBSCRIPTION_PLANS.map((item) => { const active = item.id === plan.id; const localized = localizedPlans[item.id]; return <button type="button" key={item.id} onClick={() => setPlanId(item.id)} className={`${styles.planOption} ${active ? styles.selected : ""}`} aria-pressed={active}><span>{localized.audience}</span><strong>{localized.name}</strong><b>{money(item.monthlyCents, locale)} <small>{c.perMonth}</small></b>{item.featured && <em>{c.mostPopular}</em>}<i aria-hidden="true">{active ? "✓" : ""}</i></button>; })}</div>
        </section>

        <section className={styles.step}>
          <div className={styles.stepTitle}><span>02</span><div><h2>{c.billingTitle}</h2><p>{c.billingText}</p></div></div>
          <div className={styles.intervalGrid}><button type="button" className={interval === "monthly" ? styles.selected : ""} onClick={() => setInterval("monthly")} aria-pressed={interval === "monthly"}><i aria-hidden="true">{interval === "monthly" ? "✓" : ""}</i><strong>{c.monthly}</strong><span>{money(plan.monthlyCents, locale)} {c.perMonthLong}</span></button><button type="button" className={interval === "annual" ? styles.selected : ""} onClick={() => setInterval("annual")} aria-pressed={interval === "annual"}><i aria-hidden="true">{interval === "annual" ? "✓" : ""}</i><strong>{c.annual}</strong><span>{money(plan.monthlyCents * 12, locale)} {c.perYear}</span></button></div>
        </section>

        <section className={styles.step}>
          <div className={styles.stepTitle}><span>03</span><div><h2>{c.detailsTitle}</h2><p>{c.detailsText}</p></div></div>
          <div className={styles.fields}><label><span>{c.name}</span><input name="name" placeholder={c.namePlaceholder} required /></label><label><span>{c.email}</span><input type="email" name="email" defaultValue={customerEmail} readOnly={Boolean(customerEmail)} placeholder="you@example.com" required /></label><label><span>{c.phone}</span><input type="tel" name="phone" placeholder={c.phonePlaceholder} /></label><label><span>{c.address}</span><input name="propertyAddress" placeholder={c.addressPlaceholder} required /></label><label className={styles.full}><span>{c.notes}</span><textarea name="notes" rows="3" placeholder={c.notesPlaceholder} /></label></div>
          <label className={styles.terms}><input type="checkbox" name="terms" value="accepted" required /><span>{c.termsBefore} <Link href="/agb" target="_blank">{c.termsLink}</Link> {c.termsAfter}</span></label>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </section>
      </div>

      <aside className={styles.summary}>
        <div className={styles.summaryHead}><p>{c.summary}</p><span>✓</span></div><h2>{planText.name}</h2><p className={styles.audience}>{planText.audience}</p>
        <ul>{planText.features.map((feature) => <li key={feature}><i>✓</i><span>{feature}</span></li>)}</ul>
        <div className={styles.total}><span>{interval === "annual" ? c.annualTotal : c.monthlyTotal}</span><strong>{money(total, locale)}</strong></div>
        <div className={styles.noCard}><i aria-hidden="true">↗</i><div><strong>{c.noCard}</strong><span>{c.noCardText}</span></div></div>
        <p className={styles.summaryNote}>{c.addons}</p>
        <button type="submit" disabled={sending}><span>{sending ? c.sending : c.submit}</span><i aria-hidden="true">→</i></button>
      </aside>
    </form>
  </main>;
}
