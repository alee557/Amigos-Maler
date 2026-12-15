"use client";

import { useLanguage } from "@/components/LanguageProvider";
import styles from "./OnlineBookingCta.module.css";

export default function OnlineBookingCta() {
  const { t } = useLanguage();

  return (
    <section className={styles.section} aria-labelledby="online-booking-title">
      <div className={styles.panel}>
        <div className={styles.calendar} aria-hidden="true">
          <span className={styles.calendarTop}>
            <i />
            <i />
          </span>
          <span className={styles.calendarDate}>✓</span>
        </div>

        <div className={styles.copy}>
          <p className={styles.kicker}>{t("Online appointment")}</p>
          <h2 id="online-booking-title">{t("Choose your consultation time online.")}</h2>
          <p>{t("Select your preferred date and time in the form. Our team will confirm your appointment personally.")}</p>
        </div>

        <div className={styles.actionWrap}>
          <a className={styles.action} href="/online-booking">
            <span>{t("Book online")}</span>
          </a>
          <small>{t("No payment required.")}</small>
        </div>
      </div>
    </section>
  );
}
