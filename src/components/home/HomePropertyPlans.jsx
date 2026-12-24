"use client";

import Image from "next/image";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./HomePropertyPlans.module.css";

const plans = [
  {
    name: "Express Service",
    tagline: "Small jobs. Big impact.",
    image: "/assets/plans/home-care-basic.png",
    imageAlt: "Well-maintained modern residential property",
    href: "/services#express-service",
    features: [
      "4 working hours on site by a qualified painter EFZ",
      "Drill holes and minor damage",
      "Local paint touch-ups",
      "Standard small materials included",
      "Return travel up to 10 km as the crow flies included",
    ],
  },
  {
    name: "Mould Care",
    tagline: "Spot moisture early.",
    image: "/assets/schadensservice-hero.webp",
    imageAlt: "Moisture and mould damage on a property",
    href: "/schadensservice#mould-care",
    lead: "Individual quote",
    features: [
      "Visual and moisture inspection",
      "Documentation and recommendation",
      "Remediation quoted separately after assessment",
    ],
    note: "No flat-rate remediation.",
  },
  {
    name: "Express Refresh",
    tagline: "Targeted refresh.",
    image: "/assets/plans/home-care-premium.png",
    imageAlt: "Modern house at dusk",
    href: "/interior-painting#express-refresh",
    lead: "Individual quote",
    features: [
      "Ideal between tenants",
      "Minor filling and painting work",
      "Painting of selected areas",
    ],
    note: "Time package, not a complete repaint.",
  },
  {
    name: "Express Renovation",
    tagline: "Give your home a fresh new look.",
    image: "/assets/plans/home-care-basic.png",
    imageAlt: "Bright modernised residential property",
    href: "/appartment-renovation#express-renovation",
    lead: "Individual quote",
    features: [
      "Walls and ceilings painted white",
      "Standard paint and covering included",
      "Minor touch-ups included",
    ],
    note: "Guide price, followed by a fixed quote.",
  },
];

export default function HomePropertyPlans() {
  const { t } = useLanguage();

  return (
    <section className={styles.section} id="servicepakete" aria-labelledby="service-packages-title">
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>{t("Amigos Service")}</p>
          <h2 id="service-packages-title">{t("Small jobs. Big impact.")}</h2>
          <p>{t("Four service packages. One contact person. Simply enquire.")}</p>
        </header>

        <div className={styles.grid}>
          {plans.map((plan) => (
            <article
              className={styles.card}
              key={plan.name}
            >
              <div className={styles.imageWrap}>
                <Image
                  className={styles.image}
                  src={plan.image}
                  alt={t(plan.imageAlt)}
                  width={510}
                  height={214}
                  sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1120px) 48vw, 32vw"
                />
              </div>

              <div className={styles.content}>
                <h3>{t(plan.name)}</h3>
                <p className={styles.tagline}>{t(plan.tagline)}</p>
                <div className={styles.rule} aria-hidden="true" />

                {plan.lead && <strong className={styles.lead}>{t(plan.lead)}</strong>}

                <ul className={styles.features}>
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <span className={styles.check} aria-hidden="true">✓</span>
                      <span>{t(feature)}</span>
                    </li>
                  ))}
                </ul>

                {plan.note && <p className={styles.note}>{t(plan.note)}</p>}

                <a className={styles.cta} href={plan.href}>
                  <span className={styles.ctaIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24" focusable="false">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                  <span>{t("Discover now")}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
