"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./OfferCalculatorHomeCta.module.css";

const OfferCalculator = dynamic(() => import("./OfferCalculator"), {
  ssr: false,
  loading: () => null
});

export default function OfferCalculatorHomeCta({ enabled = false }) {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !enabled) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoad(true);
        observer.disconnect();
      }
    }, { rootMargin: "800px 0px" });

    observer.observe(section);
    return () => observer.disconnect();
  }, [enabled]);

  if (!enabled) {
    return (
      <section id="quote" className={styles.manualQuote}>
        <a href="/contact#contact-form">{t("Request a Free Quote")}</a>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="quote" className={`${styles.section} home-calculator-cta`}>
      {shouldLoad && (
        <OfferCalculator
          embedded
          defaultFlow="SIMPLE"
          homeQuickQuote
          allowDetailed={false}
        />
      )}
    </section>
  );
}
