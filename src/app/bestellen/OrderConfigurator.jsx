"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { SUBSCRIPTION_PLANS, amountIncludingVat, subscriptionAmount } from "@/lib/subscriptionCatalog";
import styles from "./Order.module.css";

const copy = {
  en: {
    kicker: "Amigos Home Care", title: "Care for your property. Clearly arranged.", intro: "Choose your plan and billing cycle. We confirm activation with you personally.",
    planProgress: "Plan", billingProgress: "Billing", detailsProgress: "Details", continueBilling: "Continue to billing", continueDetails: "Continue to details", back: "Back",
    planTitle: "Choose your plan", planText: "Select the level of care that suits your property.", perMonthExVat: "/ month excl. VAT", mostPopular: "Most popular",
    billingTitle: "Choose billing", billingText: "All agreed package amounts are shown excluding VAT.", monthly: "Monthly", annual: "Annual prepayment", perMonthExVatLong: "per month, excl. VAT", perYearExVat: "per year, excl. VAT", finalInclVat: "Final amount incl. VAT", annualSaving: "Annual prepayment saving",
    detailsTitle: "Your details", detailsText: "We use this information for the agreement and activation.", name: "Name", namePlaceholder: "Your full name", email: "Email", phone: "Phone", phonePlaceholder: "+41", address: "Property address", addressPlaceholder: "Street, postcode and city", notes: "Notes (optional)", notesPlaceholder: "Anything we should know about the property?",
    termsBefore: "I accept the", termsLink: "Terms and Conditions", termsAfter: "and confirm this binding order.", summary: "Order summary", annualTotal: "Annual net total", monthlyTotal: "Monthly net total", addons: "Additional travel, equipment or material costs are confirmed separately where applicable.", noCard: "No card payment today", noCardText: "Activation and invoicing are confirmed personally by our team.", submit: "Place binding order", sending: "Saving your order…", submitError: "Your order could not be placed. Please review the details and try again.", confirmed: "Order confirmed", thanks: "Thank you.", orderNumber: "Your order number is", activation: "Our team will contact you personally to arrange activation.", createAccount: "Create customer account", accountOrder: "This order is now available in your customer account.", viewOrders: "View my orders & subscriptions",
  },
  de: {
    kicker: "Amigos Home Care", title: "Pflege für Ihre Immobilie. Klar zusammengestellt.", intro: "Wählen Sie Plan und Abrechnung. Die Aktivierung bestätigen wir persönlich mit Ihnen.",
    planProgress: "Paket", billingProgress: "Abrechnung", detailsProgress: "Angaben", continueBilling: "Weiter zur Abrechnung", continueDetails: "Weiter zu den Angaben", back: "Zurück",
    planTitle: "Paket auswählen", planText: "Wählen Sie die Betreuung, die zu Ihrer Immobilie passt.", perMonthExVat: "/ Monat exkl. MwSt.", mostPopular: "Am beliebtesten",
    billingTitle: "Abrechnung wählen", billingText: "Alle vereinbarten Paketbeträge werden exkl. MwSt. angezeigt.", monthly: "Monatlich", annual: "Jahresvorauszahlung", perMonthExVatLong: "pro Monat, exkl. MwSt.", perYearExVat: "pro Jahr, exkl. MwSt.", finalInclVat: "Endpreis inkl. MwSt.", annualSaving: "Ersparnis bei Jahresvorauszahlung",
    detailsTitle: "Ihre Angaben", detailsText: "Diese Daten verwenden wir für Vertrag und Aktivierung.", name: "Name", namePlaceholder: "Ihr vollständiger Name", email: "E-Mail", phone: "Telefon", phonePlaceholder: "+41", address: "Adresse der Immobilie", addressPlaceholder: "Strasse, PLZ und Ort", notes: "Hinweise (optional)", notesPlaceholder: "Was sollten wir über die Immobilie wissen?",
    termsBefore: "Ich akzeptiere die", termsLink: "AGB", termsAfter: "und bestätige diese verbindliche Bestellung.", summary: "Bestellübersicht", annualTotal: "Netto-Jahresbetrag", monthlyTotal: "Netto-Monatsbetrag", addons: "Zusätzliche Fahrt-, Geräte- oder Materialkosten werden, falls erforderlich, separat bestätigt.", noCard: "Heute keine Kartenzahlung", noCardText: "Aktivierung und Rechnungsstellung bestätigt unser Team persönlich.", submit: "Zahlungspflichtig bestellen", sending: "Bestellung wird gespeichert…", submitError: "Die Bestellung konnte nicht gespeichert werden. Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.", confirmed: "Bestellung bestätigt", thanks: "Vielen Dank.", orderNumber: "Ihre Bestellnummer ist", activation: "Unser Team meldet sich persönlich bei Ihnen, um die Aktivierung zu vereinbaren.", createAccount: "Kundenkonto erstellen", accountOrder: "Diese Bestellung ist jetzt in Ihrem Kundenkonto verfügbar.", viewOrders: "Meine Bestellungen & Abos anzeigen",
  },
  es: {
    kicker: "Amigos Home Care", title: "Cuidado para su propiedad. Todo claramente organizado.", intro: "Elija su plan y ciclo de facturación. Confirmamos la activación personalmente.",
    planProgress: "Plan", billingProgress: "Facturación", detailsProgress: "Datos", continueBilling: "Continuar a facturación", continueDetails: "Continuar a los datos", back: "Atrás",
    planTitle: "Elija su plan", planText: "Seleccione el nivel de cuidado adecuado para su propiedad.", perMonthExVat: "/ mes sin IVA", mostPopular: "Más popular",
    billingTitle: "Elija la facturación", billingText: "Todos los importes acordados se muestran sin IVA.", monthly: "Mensual", annual: "Pago anual anticipado", perMonthExVatLong: "al mes, sin IVA", perYearExVat: "al año, sin IVA", finalInclVat: "Importe final con IVA", annualSaving: "Ahorro por pago anual anticipado",
    detailsTitle: "Sus datos", detailsText: "Usamos estos datos para el contrato y la activación.", name: "Nombre", namePlaceholder: "Nombre completo", email: "Correo electrónico", phone: "Teléfono", phonePlaceholder: "+41", address: "Dirección de la propiedad", addressPlaceholder: "Calle, código postal y ciudad", notes: "Notas (opcional)", notesPlaceholder: "¿Qué debemos saber sobre la propiedad?",
    termsBefore: "Acepto los", termsLink: "Términos y condiciones", termsAfter: "y confirmo este pedido vinculante.", summary: "Resumen del pedido", annualTotal: "Total anual neto", monthlyTotal: "Total mensual neto", addons: "Los gastos adicionales de desplazamiento, equipos o materiales se confirman por separado cuando corresponda.", noCard: "Sin pago con tarjeta hoy", noCardText: "Nuestro equipo confirma personalmente la activación y la facturación.", submit: "Realizar pedido vinculante", sending: "Guardando su pedido…", submitError: "No se pudo realizar el pedido. Revise los datos e inténtelo de nuevo.", confirmed: "Pedido confirmado", thanks: "Gracias.", orderNumber: "Su número de pedido es", activation: "Nuestro equipo se pondrá en contacto con usted para organizar la activación.", createAccount: "Crear cuenta de cliente", accountOrder: "Este pedido ya está disponible en su cuenta de cliente.", viewOrders: "Ver mis pedidos y suscripciones",
  },
};

const planCopy = {
  en: {
    "home-basic": { name: "Basic Home Care", audience: "Private homes", features: ["1–2 property inspections per year", "1 hour of inspection and consultation per year", "5 flexible hours of skilled work per year", "Minor painting, moisture and touch-up work", "Standard care materials included", "Return travel up to 10 km as the crow flies included"] },
    "home-plus": { name: "Plus Home Care", audience: "Private homes", features: ["2–4 property inspections per year", "16 flexible working hours per year", "Inspection, consultation and moisture check", "Minor maintenance and touch-up work", "1 dehumidifier deployment up to 20 hours included", "Standard care materials included", "Return travel up to 10 km as the crow flies included"] },
    "home-premium": { name: "Premium Home Care", audience: "Private homes", features: ["4–6 property inspections per year", "28 flexible working hours per year", "Extended inspection and moisture measurement", "Ventilation and dehumidification work", "Maintenance and restoration work", "1 dehumidifier deployment up to 7 days included", "Documentation of completed work", "Standard care materials included", "Return travel up to 10 km as the crow flies included"] },
    "business-flex": { name: "Business Care Flex", audience: "SMEs, offices and commercial properties", features: ["40 flexible working hours per year", "Annual property inspection", "Painting, maintenance and touch-up work", "Standard small materials included", "Priority scheduling and personal contact", "Digital work reports", "Customer login and credit overview", "100% carryover of unused paid credit on renewal", "Optional company logo in the Amigos Partner Network", "Return travel up to 15 km as the crow flies included"] },
    "business-partner": { name: "Business Care Partner", audience: "Companies, property managers and larger commercial properties", features: ["80 flexible working hours per year", "Regular property inspections within the annual allowance", "Painting, maintenance and touch-up work", "Standard small materials included", "Scheduling during company holidays", "Priority scheduling and personal contact", "Digital work reports and photo documentation", "Customer login and credit overview", "100% carryover of unused paid credit on renewal", "Optional company logo in the Amigos Partner Network", "Return travel up to 15 km as the crow flies included"] },
  },
  de: {
    "home-basic": { name: "Basic Home Care", audience: "Privathäuser", features: ["1–2 Objektkontrollen pro Jahr", "1 Stunde Begutachtung und Beratung pro Jahr", "5 Stunden flexible handwerkliche Leistungen pro Jahr", "Kleinere Maler-, Feuchtigkeits- und Ausbesserungsarbeiten", "Standard-Pflegematerial inklusive", "An- und Rückfahrt bis 10 km Luftlinie inklusive"] },
    "home-plus": { name: "Plus Home Care", audience: "Privathäuser", features: ["2–4 Objektkontrollen pro Jahr", "16 flexible Arbeitsstunden pro Jahr", "Begutachtung, Beratung und Feuchtigkeitscheck", "Kleinere Unterhalts- und Ausbesserungsarbeiten", "1 Entfeuchtungsgeräteeinsatz bis 20 Stunden inklusive", "Standard-Pflegematerial inklusive", "An- und Rückfahrt bis 10 km Luftlinie inklusive"] },
    "home-premium": { name: "Premium Home Care", audience: "Privathäuser", features: ["4–6 Objektkontrollen pro Jahr", "28 flexible Arbeitsstunden pro Jahr", "Erweiterte Begutachtung und Feuchtigkeitsmessung", "Lüftungs- und Entfeuchtungsarbeiten", "Unterhalts- und Wiederherstellungsarbeiten", "1 Entfeuchtungsgeräteeinsatz bis 7 Tage inklusive", "Dokumentation der ausgeführten Leistungen", "Standard-Pflegematerial inklusive", "An- und Rückfahrt bis 10 km Luftlinie inklusive"] },
    "business-flex": { name: "Business Care Flex", audience: "KMU, Büros und Gewerbeobjekte", features: ["40 flexible Arbeitsstunden pro Jahr (1 Arbeitswoche)", "Jährliche Objektkontrolle", "Maler-, Unterhalts- und Ausbesserungsarbeiten", "Standard-Kleinmaterial inklusive", "Priorisierte Terminvergabe und persönlicher Ansprechpartner", "Digitale Arbeitsrapporte", "Kundenlogin und Stundenguthabenübersicht", "100 % Übertrag des ungenutzten einbezahlten Guthabens bei Verlängerung", "Optionale Firmenlogo-Präsenz im Amigos Partner Network", "An- und Rückfahrt bis 15 km Luftlinie inklusive"] },
    "business-partner": { name: "Business Care Partner", audience: "Unternehmen, Verwaltungen und grössere Gewerbeobjekte", features: ["80 flexible Arbeitsstunden pro Jahr (2 Arbeitswochen)", "Regelmässige Objektkontrollen im Jahreskontingent", "Maler-, Unterhalts- und Ausbesserungsarbeiten", "Standard-Kleinmaterial inklusive", "Einsatzplanung während Betriebsferien", "Priorisierte Terminvergabe und persönlicher Ansprechpartner", "Digitale Arbeitsrapporte und Fotodokumentation", "Kundenlogin und Stundenguthabenübersicht", "100 % Übertrag des ungenutzten einbezahlten Guthabens bei Verlängerung", "Optionale Firmenlogo-Präsenz im Amigos Partner Network", "An- und Rückfahrt bis 15 km Luftlinie inklusive"] },
  },
  es: {
    "home-basic": { name: "Cuidado básico del hogar", audience: "Viviendas privadas", features: ["1–2 inspecciones al año", "1 hora anual de inspección y asesoramiento", "5 horas flexibles de trabajos profesionales al año", "Pequeños trabajos de pintura, humedad y retoque", "Material de mantenimiento estándar incluido", "Desplazamiento de ida y vuelta hasta 10 km en línea recta incluido"] },
    "home-plus": { name: "Cuidado Plus del hogar", audience: "Viviendas privadas", features: ["2–4 inspecciones al año", "16 horas de trabajo flexibles al año", "Inspección, asesoramiento y control de humedad", "Pequeños trabajos de mantenimiento y retoque", "1 uso de deshumidificador de hasta 20 horas incluido", "Material de mantenimiento estándar incluido", "Desplazamiento de ida y vuelta hasta 10 km en línea recta incluido"] },
    "home-premium": { name: "Cuidado Premium del hogar", audience: "Viviendas privadas", features: ["4–6 inspecciones al año", "28 horas de trabajo flexibles al año", "Inspección ampliada y medición de humedad", "Trabajos de ventilación y deshumidificación", "Trabajos de mantenimiento y restauración", "1 uso de deshumidificador de hasta 7 días incluido", "Documentación de los trabajos realizados", "Material de mantenimiento estándar incluido", "Desplazamiento de ida y vuelta hasta 10 km en línea recta incluido"] },
    "business-flex": { name: "Business Care Flex", audience: "Pymes, oficinas y propiedades comerciales", features: ["40 horas de trabajo flexibles al año", "Inspección anual del inmueble", "Trabajos de pintura, mantenimiento y retoque", "Material pequeño estándar incluido", "Citas prioritarias y contacto personal", "Informes digitales de trabajo", "Acceso de cliente y resumen del crédito", "Traspaso del 100% del crédito pagado no utilizado al renovar", "Logotipo empresarial opcional en la red de socios Amigos", "Desplazamiento de ida y vuelta hasta 15 km en línea recta incluido"] },
    "business-partner": { name: "Business Care Partner", audience: "Empresas, administradores y propiedades comerciales grandes", features: ["80 horas de trabajo flexibles al año", "Inspecciones regulares dentro del contingente anual", "Trabajos de pintura, mantenimiento y retoque", "Material pequeño estándar incluido", "Planificación durante las vacaciones de la empresa", "Citas prioritarias y contacto personal", "Informes digitales y documentación fotográfica", "Acceso de cliente y resumen del crédito", "Traspaso del 100% del crédito pagado no utilizado al renovar", "Logotipo empresarial opcional en la red de socios Amigos", "Desplazamiento de ida y vuelta hasta 15 km en línea recta incluido"] },
  },
};

const money = (cents, locale) => new Intl.NumberFormat(locale === "de" ? "de-CH" : locale === "es" ? "es-CH" : "en-CH", { style: "currency", currency: "CHF", minimumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);

export default function OrderConfigurator({ initialPlan, appointmentRequested = false, customerEmail = "" }) {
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
  const isConsumerPlan = plan.customerType === "consumer";
  const grossTotal = isConsumerPlan ? amountIncludingVat(total) : null;
  const annualSaving = interval === "annual" && plan.annualReferenceCents ? plan.annualReferenceCents - plan.annualCents : 0;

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
      if (!response.ok) throw new Error(result.error || c.submitError);
      setOrder(result.order);
    } catch (failure) { setError(failure.message); }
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
          <div className={styles.planGrid}>{SUBSCRIPTION_PLANS.map((item) => { const active = item.id === plan.id; const localized = localizedPlans[item.id]; return <button type="button" key={item.id} onClick={() => setPlanId(item.id)} className={`${styles.planOption} ${active ? styles.selected : ""}`} aria-pressed={active}><span>{localized.audience}</span><strong>{localized.name}</strong><b>{money(item.monthlyCents, locale)} <small>{c.perMonthExVat}</small></b><i aria-hidden="true">{active ? "✓" : ""}</i></button>; })}</div>
        </section>

        <section className={styles.step}>
          <div className={styles.stepTitle}><span>02</span><div><h2>{c.billingTitle}</h2><p>{c.billingText}</p></div></div>
          <div className={styles.intervalGrid}>
            <button type="button" className={interval === "monthly" ? styles.selected : ""} onClick={() => setInterval("monthly")} aria-pressed={interval === "monthly"}>
              <i aria-hidden="true">{interval === "monthly" ? "✓" : ""}</i><strong>{c.monthly}</strong>
              <span>{money(plan.monthlyCents, locale)} {c.perMonthExVatLong}</span>
              {isConsumerPlan && <small>{c.finalInclVat}: {money(amountIncludingVat(plan.monthlyCents), locale)}</small>}
            </button>
            <button type="button" className={interval === "annual" ? styles.selected : ""} onClick={() => setInterval("annual")} aria-pressed={interval === "annual"}>
              <i aria-hidden="true">{interval === "annual" ? "✓" : ""}</i><strong>{c.annual}</strong>
              <span>{money(subscriptionAmount(plan, "annual"), locale)} {c.perYearExVat}</span>
              {isConsumerPlan && <small>{c.finalInclVat}: {money(amountIncludingVat(subscriptionAmount(plan, "annual")), locale)}</small>}
              {plan.annualReferenceCents && <small>{c.annualSaving}: {money(plan.annualReferenceCents - plan.annualCents, locale)}</small>}
            </button>
          </div>
        </section>

        <section className={styles.step}>
          <div className={styles.stepTitle}><span>03</span><div><h2>{c.detailsTitle}</h2><p>{c.detailsText}</p></div></div>
          <div className={styles.fields}><label><span>{c.name}</span><input name="name" placeholder={c.namePlaceholder} required /></label><label><span>{c.email}</span><input type="email" name="email" defaultValue={customerEmail} readOnly={Boolean(customerEmail)} placeholder="you@example.com" required /></label><label><span>{c.phone}</span><input type="tel" name="phone" placeholder={c.phonePlaceholder} /></label><label><span>{c.address}</span><input name="propertyAddress" placeholder={c.addressPlaceholder} required /></label><label className={styles.full}><span>{c.notes}</span><textarea name="notes" rows="3" placeholder={c.notesPlaceholder} /></label></div>
          {appointmentRequested && <div className={styles.fields}>
            <label><span>{locale === "de" ? "Wunschtermin" : locale === "es" ? "Fecha preferida" : "Preferred date"}</span><input name="preferredDate" type="date" required /></label>
            <label><span>{locale === "de" ? "Wunschzeit" : locale === "es" ? "Hora preferida" : "Preferred time"}</span><input name="preferredTime" type="time" required /></label>
          </div>}
          <label className={styles.terms}><input type="checkbox" name="terms" value="accepted" required /><span>{c.termsBefore} <Link href="/agb" target="_blank">{c.termsLink}</Link> {c.termsAfter}</span></label>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </section>
      </div>

      <aside className={styles.summary}>
        <div className={styles.summaryHead}><p>{c.summary}</p><span>✓</span></div><h2>{planText.name}</h2><p className={styles.audience}>{planText.audience}</p>
        <ul>{planText.features.map((feature) => <li key={feature}><i>✓</i><span>{feature}</span></li>)}</ul>
        <div className={styles.total}><span>{interval === "annual" ? c.annualTotal : c.monthlyTotal}</span><strong>{money(total, locale)}</strong></div>
        {grossTotal && <div className={styles.vatTotal}><span>{c.finalInclVat}</span><strong>{money(grossTotal, locale)}</strong></div>}
        {annualSaving > 0 && <div className={styles.saving}><span>{c.annualSaving}</span><strong>{money(annualSaving, locale)}</strong></div>}
        <div className={styles.noCard}><i aria-hidden="true">↗</i><div><strong>{c.noCard}</strong><span>{c.noCardText}</span></div></div>
        <p className={styles.summaryNote}>{c.addons}</p>
        <button type="submit" disabled={sending}><span>{sending ? c.sending : c.submit}</span><i aria-hidden="true">→</i></button>
      </aside>
    </form>
  </main>;
}
