"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { ONLINE_BOOKING_PACKAGES } from "@/lib/onlineBooking";
import { swissToday, validConsultationPreference } from "@/lib/workDates";
import styles from "./OnlineBooking.module.css";

export default function BookingForm({ initialPackage = "" }) {
  const { t } = useLanguage();
  const [packageId, setPackageId] = useState(initialPackage);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState(null);
  const [consent, setConsent] = useState(false);
  const [times, setTimes] = useState([]);
  const [calendarStatus, setCalendarStatus] = useState("");
  const [calendarRevision, refreshCalendar] = useState(0);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState("");

  const selectedPackage = useMemo(() => ONLINE_BOOKING_PACKAGES.find((item) => item.id === packageId), [packageId]);

  useEffect(() => {
    if (!date) return;
    const controller = new AbortController();
    fetch(`/api/capacity/express?day=${encodeURIComponent(date)}`, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (controller.signal.aborted) return;
        setTimes(data.times);
        setCalendarStatus(data.times.length ? "" : "No Express appointments are available on this day.");
      })
      .catch(() => {
        if (!controller.signal.aborted) setCalendarStatus("The booking calendar is temporarily unavailable.");
      });
    return () => controller.abort();
  }, [date, calendarRevision]);

  async function submitBooking(event) {
    event.preventDefault();
    setStatus("");

    if (!selectedPackage || !location.trim() || name.trim().length < 2 || !/\S+@\S+\.\S+/.test(email) || !validConsultationPreference(date, time) || !times.includes(time) || !notes.trim() || !photo || !consent) {
      setStatus(t("Please complete all required booking details."));
      return;
    }

    const payload = new FormData();
    payload.set("source", window.location.pathname);
    payload.set("locale", document.documentElement.lang);
    payload.set("name", name);
    payload.set("email", email);
    payload.set("phone", phone);
    payload.set("bookingPackage", selectedPackage.id);
    payload.set("propertyLocation", location.trim());
    payload.set("bookingNotes", notes.trim());
    payload.set("privacyConsent", "yes");
    payload.set("upload", photo);
    payload.set("projectType", selectedPackage.projectType);
    payload.set("consultationDay", date);
    payload.set("consultationTime", time);
    payload.set("message", [
      "Online booking request",
      `Package: ${selectedPackage.name}`,
      `Property location: ${location.trim()}`,
      notes.trim() ? `Notes: ${notes.trim()}` : "Notes: No additional notes",
    ].join("\n"));

    setSending(true);
    setStatus(t("Sending your appointment request…"));

    try {
      const response = await fetch("/api/consultations", { method: "POST", body: payload });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        if (response.status === 409) {
          setTime("");
          setTimes([]);
          refreshCalendar((value) => value + 1);
        }
        throw new Error(t(data.error || "Unable to send your appointment request right now."));
      }
      setSubmitted(true);
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setSending(false);
    }
  }

  if (submitted) {
    return (
      <section id="onlineBookingForm" className={styles.formCard} aria-live="polite">
        <div className={styles.successMark} aria-hidden="true">✓</div>
        <p className={styles.formLabel}>{t("Request received")}</p>
        <h2>{t("Your preferred appointment has been sent.")}</h2>
        <p className={styles.successText}>{t("Our team will check availability and confirm the appointment personally.")}</p>
        <dl className={styles.summary}>
          <div><dt>{t("Service package")}</dt><dd>{t(selectedPackage.name)}</dd></div>
          <div><dt>{t("Preferred appointment")}</dt><dd>{date} · {time}</dd></div>
        </dl>
        <button className={styles.secondaryButton} type="button" onClick={() => { setSubmitted(false); setStatus(""); }}>
          {t("Book another appointment")}
        </button>
      </section>
    );
  }

  return (
    <form id="onlineBookingForm" className={styles.formCard} onSubmit={submitBooking} noValidate>
      <div className={styles.formHeading}>
        <div>
          <p className={`${styles.formLabel} booking-form-kicker`}>{t("Appointment request")}</p>
          <h2>{t("Book online")}</h2>
        </div>
        <span className={styles.noPayment}>{t("No payment required.")}</span>
      </div>

      <fieldset className={styles.packageFieldset}>
        <legend className="booking-accessible-legend">{t("Choose a service package")}</legend>
        <p className="booking-package-heading" aria-hidden="true">{t("Choose a service package")}</p>
        <div className={styles.packageGrid}>
          {ONLINE_BOOKING_PACKAGES.map((item) => {
            const active = item.id === packageId;
            return (
              <button
                className={`${styles.packageOption} ${active ? styles.packageOptionActive : ""}`}
                type="button"
                key={item.id}
                aria-pressed={active}
                onClick={() => setPackageId(item.id)}
              >
                <span className="booking-package-name">{t(item.name)}</span>
                <small>{t(item.detail)}</small>
                <i aria-hidden="true">{active ? "✓" : ""}</i>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className={styles.fieldRow}>
        <label className={styles.field}>
          <span className="booking-field-label">{t("Preferred date")}</span>
          <input type="date" min={swissToday()} value={date} onChange={(event) => {
            setDate(event.target.value);
            setTime("");
            setTimes([]);
            setCalendarStatus(event.target.value ? "Checking availability…" : "");
          }} required />
        </label>
        <label className={styles.field}>
          <span className="booking-field-label">{t("Preferred time")}</span>
          <select value={time} onChange={(event) => setTime(event.target.value)} required disabled={!times.length}>
            <option value="">{t("Select a time")}</option>
            {times.map((value) => <option value={value} key={value}>{value}</option>)}
          </select>
        </label>
      </div>
      {calendarStatus && <p role="status">{t(calendarStatus)}</p>}

      <label className={styles.field}>
        <span className="booking-field-label">{t("Property location")}</span>
        <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder={t("City, postcode or address")} required />
      </label>

      <div className={styles.fieldRow}>
        <label className={styles.field}>
          <span className="booking-field-label">{t("Name")}</span>
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder={t("Your name")} required />
        </label>
        <label className={styles.field}>
          <span className="booking-field-label">{t("E-Mail")}</span>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />
        </label>
      </div>

      <label className={styles.field}>
        <span className="booking-field-label">{t("Phone")}</span>
        <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder={t("Your phone number")} />
      </label>

      <label className={styles.field}>
        <span className="booking-field-label">{t("Work description")}</span>
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows="3" placeholder={t("Briefly describe the work or access details.")} required />
      </label>

      <label className={styles.field}>
        <span>{t("Photo of the work area (JPG or PNG, max. 3 MB)")}</span>
        <input type="file" accept="image/jpeg,image/png" onChange={(event) => setPhoto(event.target.files?.[0] || null)} required />
      </label>
      <label>
        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required />
        {" "}{t("I accept the")} <a href="/datenschutz" target="_blank" rel="noreferrer">{t("Privacy Policy")}</a>.
      </label>
      <p className={styles.timeNote}>{t("Final price incl. VAT: CHF 486.45")}. {t("Additional work or travel is confirmed separately.")}</p>
      <p className={`${styles.timeNote} booking-time-note`}>{t("Times are in Switzerland. Your appointment is confirmed personally by our team.")}</p>
      {status && <p className={styles.status} role="alert">{status}</p>}

      <button className={styles.submitButton} type="submit" disabled={sending}>
        <span>{t(sending ? "Sending…" : "Send appointment request")}</span>
      </button>
    </form>
  );
}
