"use client";

import { useLanguage } from "@/components/LanguageProvider";
import styles from "./HomeBeforeProjects.module.css";

export default function HomeBeforeProjects() {
  const { t, locale } = useLanguage();
  return (
    <>

    {/*7115*/}
    <section id="why-amigos" className={`why-amigos ${styles.whyAmigos}`} data-i18n-skip lang={locale} translate="no">
        <div className="why-container">
            <div className="why-content reveal">
                <span className="section-tag">{t("Why Amigos?")}</span>
                <h2>{t("Craftsmanship. Trust. Property Preservation.")}</h2>
                <p>{t("From individual painting work to complete renovations, we personally support owners and property managers with transparency and reliability.")}</p>
                <a href="/about" className="why-btn">{t("GET TO KNOW AMIGOS")}</a>
            </div>
            <div className="why-project-image reveal">
                <img
                    src="/assets/home/why-amigos-project.webp"
                    alt={t("Amigos Maler project vehicle outside a completed building")}
                    loading="lazy"
                    decoding="async"
                />
            </div>
            <div className="stats-column">
                <div className="stat reveal">
                    <h3 className="counter" data-target="500">500</h3>
                    <span>{t("Completed Projects")}</span>
                </div>
                <div className="stat reveal">
                    <h3 className="counter" data-target="100">100</h3>
                    <span>{t("Satisfied Clients")}</span>
                </div>
                <div className="stat reveal">
                    <h3 className="counter" data-target="10">10</h3>
                    <span>{t("Years Experience")}</span>
                </div>
                <div className="stat reveal">
                    <h3 className="counter" data-target="6000">6000</h3>
                    <span>{t("m² of Completed Surfaces")}</span>
                </div>
            </div>
        </div>
    </section>


    </>
  );
}
