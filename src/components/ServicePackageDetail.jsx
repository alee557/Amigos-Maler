"use client";

import { useLanguage } from "./LanguageProvider";
import styles from "./ServicePackageDetail.module.css";

const packages = {
  "express-service": {
    name: "Express Service",
    tagline: "Small jobs. Big impact.",
    audience: "Private clients · VAT included",
    price: "CHF 398.40",
    priceDetails: ["Net: CHF 368.55", "Business: CHF 395.40"],
    scope: "3 working hours · business net",
    features: ["Drill holes and minor damage", "Local paint touch-ups", "Standard small materials included"],
    note: "Small materials included; travel and paint charged separately.",
    action: "Book now",
    href: "/online-booking?package=express-service",
  },
  "mould-care": {
    name: "Mould Care",
    tagline: "Spot moisture early.",
    audience: "Private clients · VAT included",
    price: "CHF 265.60",
    priceDetails: ["Net: CHF 245.70", "Business: CHF 263.60"],
    scope: "2 working hours on site · business net",
    features: ["Visual and moisture inspection", "Documentation and recommendation", "Remediation quoted separately after assessment"],
    note: "Small materials included; travel and additional materials charged separately.",
    action: "Book now",
    href: "/online-booking?package=mould-care",
  },
  "express-refresh": {
    name: "Express Refresh",
    tagline: "Targeted refresh.",
    audience: "Private clients · VAT included",
    price: "CHF 2’656.02",
    priceDetails: ["Net: CHF 2’457.00", "Business: CHF 2’636.00"],
    scope: "20 working hours · business net",
    features: ["Ideal between tenants", "Minor filling and painting work", "Painting of selected areas"],
    note: "Not a complete repaint. Small materials included; travel and paint charged separately.",
    action: "Request an appointment",
    href: "/online-booking?package=express-refresh",
  },
  "express-renovation": {
    name: "Express Renovation",
    tagline: "Give your home a fresh new look.",
    audience: "Private and business clients · guide price",
    price: "from CHF 48.65",
    unit: "per m² floor area, incl. VAT",
    priceDetails: ["Net: from CHF 45.00/m²"],
    scope: "Based on floor area",
    features: ["Walls and ceilings painted white", "Standard paint and covering included", "Minor touch-ups included"],
    note: "Standard materials included; special services and travel must be clarified in advance.",
    action: "Request an appointment",
    href: "/online-booking?package=express-renovation",
  },
};

export default function ServicePackageDetail({ packageId }) {
  const { t } = useLanguage();
  const servicePackage = packages[packageId];
  if (!servicePackage) return null;

  return (
    <section className={styles.section} id={packageId} aria-labelledby={`${packageId}-title`}>
      <div className={styles.panel}>
        <div className={styles.details}>
          <p className={styles.label}>{t("Service package")}</p>
          <h2 id={`${packageId}-title`}>{t(servicePackage.name)}</h2>
          <p className={styles.tagline}>{t(servicePackage.tagline)}</p>
          <strong className={styles.scope}>{t(servicePackage.scope)}</strong>
          <ul className={styles.features}>
            {servicePackage.features.map((feature) => <li key={feature}><span aria-hidden="true">✓</span>{t(feature)}</li>)}
          </ul>
        </div>

        <aside className={styles.priceCard} aria-label={t(`${servicePackage.name} price`)}>
          <p className={styles.audience}>{t(servicePackage.audience)}</p>
          <strong className={styles.price}>{t(servicePackage.price)}</strong>
          {servicePackage.unit && <span className={styles.unit}>{t(servicePackage.unit)}</span>}
          <div className={styles.priceDetails}>
            {servicePackage.priceDetails.map((detail) => <span key={detail}>{t(detail)}</span>)}
          </div>
          <p className={styles.note}>{t(servicePackage.note)}</p>
          <a className={styles.action} href={servicePackage.href}><span>{t(servicePackage.action)}</span></a>
        </aside>
      </div>
    </section>
  );
}
