import Image from "next/image";
import Link from "next/link";
import styles from "./HomePropertyPlans.module.css";

const plans = [
  {
    name: "Basic Home Care",
    image: "/assets/plans/home-care-basic.png",
    imageAlt: "Contemporary apartment property",
    features: [
      "Annual property inspection",
      "Small repairs",
      "Prioritized recommendations",
      "Personal documentation",
    ],
  },
  {
    name: "Plus Home Care",
    image: "/assets/plans/home-care-plus-clean.png",
    imageAlt: "Modern family villa with a landscaped garden",
    popular: true,
    features: [
      "Semi-annual property inspection",
      "Small repairs included",
      "Seasonal maintenance work",
      "Prioritized recommendations",
      "Personal support",
    ],
  },
  {
    name: "Premium Home Care",
    image: "/assets/plans/home-care-premium.png",
    imageAlt: "Luxury villa at dusk",
    features: [
      "Monthly property inspection",
      "Repairs and maintenance",
      "Early detection of damage",
      "Individual maintenance plan",
      "Direct contact person",
    ],
  },
];

export default function HomePropertyPlans() {
  return (
    <section className={styles.section} id="plans" aria-labelledby="home-care-plans-title">
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 id="home-care-plans-title">
            Your property care program, structured for every level of ownership.
          </h2>
          <p>
            Choose the level of monitoring, planning and response that fits your
            home, villa or managed portfolio.
          </p>
        </header>

        <div className={styles.grid}>
          {plans.map((plan) => (
            <article
              className={`${styles.card} ${plan.popular ? styles.featured : ""}`}
              key={plan.name}
            >
              <div className={styles.imageWrap}>
                <Image
                  className={styles.image}
                  src={plan.image}
                  alt={plan.imageAlt}
                  width={510}
                  height={214}
                  sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1120px) 48vw, 32vw"
                />
                {plan.popular && <span className={styles.popularBadge}>Most popular</span>}
              </div>

              <div className={styles.content}>
                <h3>{plan.name}</h3>
                <div className={styles.rule} aria-hidden="true" />

                <ul className={styles.features}>
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <span className={styles.check} aria-hidden="true">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link className={styles.cta} href="/property-value-preservation#plans">
                  Get the package
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
