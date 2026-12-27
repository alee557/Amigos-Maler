"use client";

import { useLanguage } from "@/components/LanguageProvider";
import styles from "./OnlineBookingCta.module.css";

export default function OnlineBookingCta() {
  const { t, locale } = useLanguage();

  return (
    <section className={styles.section} aria-labelledby="online-booking-title" data-i18n-skip>
      <div className={styles.panel}>
        <div className={styles.calendar} aria-hidden="true">
          <span className={styles.calendarTop}>
            <i />
            <i />
          </span>
          <span className={styles.calendarDate}>✓</span>
        </div>

        <div className={styles.copy}>
          <p className={styles.kicker}>{locale === "de" ? "Online-Buchung" : t("Online appointment")}</p>
          <h2 id="online-booking-title">{locale === "de" ? "Ihr Service. Ihr Wunschtermin." : locale === "es" ? "Su servicio. Su cita preferida." : "Your service. Your preferred appointment."}</h2>
          <p>{locale === "de" ? "Wählen Sie Ihre gewünschte Dienstleistung, Ihr Servicepaket oder Ihren Beratungstermin bequem online. Unser Team bestätigt Ihren Termin persönlich." : locale === "es" ? "Elija su servicio, paquete o cita de asesoramiento en línea. Nuestro equipo confirmará su cita personalmente." : "Choose your service, package or consultation online. Our team will confirm your appointment personally."}</p>
        </div>

        <div className={styles.actionWrap}>
          <a className={styles.action} href="/online-booking">
            <span>{locale === "de" ? "Jetzt online buchen" : t("Book online")}</span>
          </a>
          <small>{locale === "de" ? "Keine Zahlung bei einer Terminanfrage erforderlich." : t("No payment required.")}</small>
        </div>
      </div>
    </section>
  );
}
