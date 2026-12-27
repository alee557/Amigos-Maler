"use client";

import { useLanguage } from "./LanguageProvider";
import styles from "./ServicePackageDetail.module.css";

const packages = {
  "express-service": {
    name: "Express Service",
    tagline: "Small jobs. Big impact.",
    audience: "One-time package price",
    price: "CHF 450.–",
    priceDetails: ["Excl. VAT", "Final price incl. VAT: CHF 486.45"],
    scope: "4 working hours on site by a qualified painter EFZ",
    features: ["Drill holes and minor damage", "Local paint touch-ups", "Standard small materials included", "Return travel up to 10 km as the crow flies included"],
    note: "Paint, special materials and additional travel outside the service area are charged separately.",
    action: "Book now",
    href: "/online-booking?package=express-service",
  },
  "mould-care": {
    name: "Mould Care",
    tagline: "Spot moisture early.",
    audience: "Enquiry only",
    price: "Individual quote",
    priceDetails: [],
    scope: "Visual inspection, moisture measurement and initial assessment",
    features: ["Visual and moisture inspection", "Documentation and recommendation", "Remediation quoted separately after assessment"],
    note: "Treatment, laboratory analysis, major water damage and remediation are quoted separately after assessment.",
    action: "Send enquiry",
    href: "#report-damage",
    damage: "Mould",
  },
  "express-refresh": {
    name: "Express Refresh",
    tagline: "Targeted refresh.",
    audience: "Enquiry only",
    price: "Individual quote",
    priceDetails: [],
    scope: "Scope and price confirmed after review",
    features: ["Ideal between tenants", "Minor filling and painting work", "Painting of selected areas"],
    note: "Not a complete repaint. Small materials included; travel and paint charged separately.",
    action: "Send enquiry",
    href: "/online-booking?package=express-refresh&intent=enquiry#onlineBookingForm",
  },
  "express-renovation": {
    name: "Express Renovation",
    tagline: "Give your home a fresh new look.",
    audience: "Enquiry only",
    price: "Individual quote",
    priceDetails: [],
    scope: "Calculated after floor area, condition and scope are confirmed",
    features: ["Walls and ceilings painted white", "Standard paint and covering included", "Minor touch-ups included"],
    note: "Standard materials included; special services and travel must be clarified in advance.",
    action: "Send enquiry",
    href: "/online-booking?package=express-renovation&intent=enquiry#onlineBookingForm",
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
          {servicePackage.note && <p className={styles.note}>{t(servicePackage.note)}</p>}
          <a className={styles.action} href={servicePackage.href} data-damage={servicePackage.damage}><span>{t(servicePackage.action)}</span></a>
        </aside>
      </div>
    </section>
  );
}
