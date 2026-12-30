"use client";

import { useLanguage } from "@/components/LanguageProvider";
import styles from "./PropertyCareFaq.module.css";

const copy = {
  de: {
    label: "GUT ZU WISSEN",
    title: "Häufig gestellte Fragen",
    intro: "Antworten zu Home Care, Business Care und der Betreuung Ihrer Immobilie.",
    home: "Home Care & Werterhalt",
    business: "Verwaltungen & Unternehmen",
    contact: "Kontakt aufnehmen",
    questions: [
      [131, "Was ist Amigos Home Care?", "Home Care ist eine planbare Betreuung für den Werterhalt Ihrer Immobilie. Je nach gewähltem Paket gehören Objektkontrollen, Beratung und kleinere Maler- und Unterhaltsarbeiten dazu. Der konkrete Leistungsumfang steht in der jeweiligen Paketbeschreibung."],
      [137, "Welche Leistungen beinhaltet ein Home-Care-Abonnement?", "Basic Home Care umfasst 1–2 Objektkontrollen und 5 flexible Arbeitsstunden pro Jahr. Plus umfasst 2–4 Kontrollen und 16 Stunden, Premium 4–6 Kontrollen und 28 Stunden. Die weiteren Leistungen, etwa Feuchtigkeitschecks oder Entfeuchtung, unterscheiden sich je nach Paket."],
      [138, "Welche Werterhalt-Pakete bietet Amigos an?", "Für private Immobilien bieten wir Basic Home Care, Plus Home Care und Premium Home Care an. Für KMU, Büros und grössere Gewerbeobjekte gibt es Business Care Flex und Business Care Partner. Preise und enthaltene Leistungen finden Sie direkt bei den Paketen auf dieser Seite."],
      [143, "Sind regelmässige Gebäudekontrollen möglich?", "Ja. Die Home-Care-Pakete sehen je nach Stufe 1–2, 2–4 oder 4–6 Objektkontrollen pro Jahr vor. Business Care Flex enthält eine jährliche Kontrolle; bei Business Care Partner erfolgen regelmässige Kontrollen im Jahreskontingent. Es handelt sich um Sichtkontrollen, nicht um technische Prüfungen von Spezialanlagen."],
      [144, "Können kleinere Schäden direkt behoben werden?", "Geeignete kleinere Maler-, Feuchtigkeits- und Ausbesserungsarbeiten können innerhalb des gebuchten Leistungsumfangs erledigt werden. Grössere Reparaturen oder Arbeiten ausserhalb des Kontingents werden vorab separat besprochen und offeriert."],
      [148, "Sind Materialien im Home-Care-Abonnement enthalten?", "Standard-Pflegematerial ist in allen drei Home-Care-Paketen enthalten; Business Care enthält Standard-Kleinmaterial. Spezialmaterialien und zusätzliche Geräte- oder Materialkosten werden, falls erforderlich, separat bestätigt."],
      [149, "Welche Arbeiten werden zusätzlich verrechnet?", "Arbeiten ausserhalb der vereinbarten Leistungen und Stundenkontingente sowie grössere Reparaturen werden separat offeriert. Bei Home Care ist die An- und Rückfahrt bis 10 km Luftlinie enthalten, bei Business Care bis 15 km. Zusätzliche Fahrtkosten werden separat bestätigt."],
      [156, "Bietet Amigos spezielle Konditionen für Immobilienverwaltungen an?", "Für Verwaltungen und grössere Gewerbeobjekte bieten wir Business Care Flex und Business Care Partner an. Bei mehreren Objekten oder abweichendem Leistungsbedarf können wir eine individuelle Offerte besprechen."],
      [158, "Kann Amigos mehrere Liegenschaften gleichzeitig betreuen?", "Ja, mehrere Liegenschaften können nach Absprache betreut werden. Umfang, Prioritäten, Ansprechpartner und verfügbare Kapazitäten klären wir objektbezogen, bevor wir die Einsätze vereinbaren."],
      [161, "Gibt es einen persönlichen Ansprechpartner für Verwaltungen?", "Ja. Business Care Flex und Business Care Partner enthalten einen persönlichen Ansprechpartner und eine priorisierte Terminvergabe. Konkrete Termine richten sich nach Verfügbarkeit und werden mit Ihnen abgestimmt."],
      [164, "Erstellt Amigos digitale Arbeitsrapporte und Abnahmeprotokolle?", "Business Care Flex enthält digitale Arbeitsrapporte, Business Care Partner zusätzlich Fotodokumentation. Wenn Sie ein separates Abnahmeprotokoll benötigen, klären wir das vorab für den jeweiligen Auftrag."]
    ]
  },
  en: {
    label: "GOOD TO KNOW", title: "Frequently asked questions", intro: "Answers about Home Care, Business Care and looking after your property.", home: "Home Care & preservation", business: "Property managers & businesses", contact: "Contact us",
    questions: [
      [131, "What is Amigos Home Care?", "Home Care is a planned service to help maintain your property. Depending on the plan, it includes property inspections, advice and minor painting and maintenance work. The exact scope is shown in each plan description."],
      [137, "What does a Home Care subscription include?", "Basic Home Care includes 1–2 property inspections and 5 flexible working hours per year. Plus includes 2–4 inspections and 16 hours; Premium includes 4–6 inspections and 28 hours. Other services, such as moisture checks or dehumidification, vary by plan."],
      [138, "Which property care plans are available?", "For private properties we offer Basic, Plus and Premium Home Care. For SMEs, offices and larger commercial properties we offer Business Care Flex and Business Care Partner. You can see prices and included services in the plan cards on this page."],
      [143, "Are regular property inspections available?", "Yes. Home Care plans include 1–2, 2–4 or 4–6 property inspections a year, depending on the tier. Business Care Flex includes one annual inspection; Business Care Partner includes regular inspections within its annual allowance. These are visual checks, not technical inspections of specialist systems."],
      [144, "Can minor damage be repaired directly?", "Suitable minor painting, moisture and touch-up work can be completed within your plan's scope. Larger repairs or work beyond the included hours are discussed and quoted separately in advance."],
      [148, "Are materials included in a Home Care subscription?", "Standard care materials are included in all three Home Care plans; Business Care includes standard small materials. Any specialist materials and additional equipment or material costs are confirmed separately where applicable."],
      [149, "Which work is charged separately?", "Work outside the agreed services or annual hours and larger repairs are quoted separately. Home Care includes round-trip travel up to 10 km as the crow flies; Business Care includes up to 15 km. Additional travel costs are confirmed separately."],
      [156, "Are there plans for property managers?", "We offer Business Care Flex and Business Care Partner for property managers and commercial properties. For multiple properties or different requirements, we can discuss an individual quote."],
      [158, "Can Amigos look after several properties?", "Yes, several properties can be covered by agreement. We confirm the scope, priorities, contacts and available capacity for each property before scheduling work."],
      [161, "Is there a personal contact for property managers?", "Yes. Business Care Flex and Business Care Partner include a personal contact and priority appointment scheduling. Specific dates depend on availability and are agreed with you."],
      [164, "Does Amigos provide digital work reports and acceptance records?", "Business Care Flex includes digital work reports; Business Care Partner also includes photo documentation. If you need a separate acceptance record, we can agree that for the particular job in advance."]
    ]
  },
  es: {
    label: "INFORMACIÓN ÚTIL", title: "Preguntas frecuentes", intro: "Respuestas sobre Home Care, Business Care y el cuidado de su inmueble.", home: "Home Care y conservación", business: "Administradores y empresas", contact: "Contactar",
    questions: [
      [131, "¿Qué es Amigos Home Care?", "Home Care es un servicio planificado para conservar su inmueble. Según el plan, incluye inspecciones, asesoramiento y pequeños trabajos de pintura y mantenimiento. El alcance exacto figura en la descripción de cada plan."],
      [137, "¿Qué incluye una suscripción Home Care?", "Basic incluye 1–2 inspecciones y 5 horas de trabajo flexibles al año. Plus incluye 2–4 inspecciones y 16 horas; Premium, 4–6 inspecciones y 28 horas. Otros servicios, como los controles de humedad o la deshumidificación, dependen del plan."],
      [138, "¿Qué planes de conservación ofrecen?", "Para inmuebles privados ofrecemos Basic, Plus y Premium Home Care. Para pymes, oficinas y grandes inmuebles comerciales ofrecemos Business Care Flex y Partner. Los precios y servicios incluidos figuran en las tarjetas de esta página."],
      [143, "¿Se pueden realizar inspecciones periódicas?", "Sí. Los planes Home Care incluyen 1–2, 2–4 o 4–6 inspecciones anuales según el nivel. Business Care Flex incluye una inspección anual; Partner, inspecciones periódicas dentro del cupo anual. Son comprobaciones visuales y no inspecciones técnicas de instalaciones especializadas."],
      [144, "¿Se pueden reparar daños pequeños directamente?", "Los pequeños trabajos de pintura, humedad y retoque adecuados pueden realizarse dentro del alcance contratado. Las reparaciones mayores o fuera del cupo se acuerdan y presupuestan aparte previamente."],
      [148, "¿Están incluidos los materiales?", "Los materiales estándar de mantenimiento están incluidos en los tres planes Home Care; Business Care incluye materiales pequeños estándar. Los materiales especiales y costes adicionales de equipos o materiales se confirman por separado cuando proceda."],
      [149, "¿Qué trabajos se cobran aparte?", "Los trabajos fuera de los servicios u horas acordados y las reparaciones mayores se presupuestan aparte. Home Care incluye ida y vuelta hasta 10 km en línea recta; Business Care hasta 15 km. Los costes de desplazamiento adicionales se confirman por separado."],
      [156, "¿Hay planes para administradores de inmuebles?", "Ofrecemos Business Care Flex y Business Care Partner para administradores e inmuebles comerciales. Para varios inmuebles u otras necesidades podemos preparar una oferta individual."],
      [158, "¿Puede Amigos atender varios inmuebles?", "Sí, podemos atender varios inmuebles previo acuerdo. Confirmamos el alcance, las prioridades, los contactos y la capacidad disponible para cada uno antes de planificar los trabajos."],
      [161, "¿Hay un contacto personal para administradores?", "Sí. Business Care Flex y Partner incluyen un contacto personal y prioridad al concertar citas. Las fechas concretas dependen de la disponibilidad y se acuerdan con usted."],
      [164, "¿Facilita Amigos informes digitales y actas de recepción?", "Business Care Flex incluye informes digitales de trabajo; Partner añade documentación fotográfica. Si necesita un acta de recepción separada, podemos acordarla antes para el encargo concreto."]
    ]
  }
};

export default function PropertyCareFaq() {
  const { locale } = useLanguage();
  const content = copy[locale] || copy.de;

  return (
    <section className={styles.faq} id="faq" aria-labelledby="property-care-faq-title" data-i18n-skip>
      <div className={styles.inner}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>{content.label}</p>
          <h2 id="property-care-faq-title">{content.title}</h2>
          <p>{content.intro}</p>
        </div>
        <div className={styles.groups}>
          {[{ name: content.home, items: content.questions.slice(0, 7) }, { name: content.business, items: content.questions.slice(7) }].map((group) => (
            <div className={styles.group} key={group.name}>
              <h3>{group.name}</h3>
              <div className={styles.list}>
                {group.items.map(([number, question, answer]) => (
                  <details className={styles.item} key={number}>
                    <summary><span>{question}</span><span className={styles.toggle} aria-hidden="true" /></summary>
                    <p>{answer}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
        <a className={styles.contact} href="/contact#contact-form">{content.contact}<span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}
