import SharedPageShell from "@/components/SharedPageShell";
import { publicOrigin } from "@/lib/publicSite";
import BookingForm from "./BookingForm";
import styles from "./OnlineBooking.module.css";

const bookablePackages = new Set(["express-service", "mould-care", "express-refresh", "express-renovation"]);

export const metadata = {
  title: "Online-Termin buchen | Amigos Maler",
  description: "Wählen Sie ein Servicepaket und senden Sie Ihren gewünschten Termin direkt an Amigos Maler.",
  alternates: publicOrigin ? { canonical: `${publicOrigin}/online-booking` } : undefined,
};

export default async function OnlineBookingPage({ searchParams }) {
  const { package: requestedPackage } = await searchParams;
  const initialPackage = typeof requestedPackage === "string" && bookablePackages.has(requestedPackage)
    ? requestedPackage
    : "";

  return (
    <SharedPageShell>
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p id="onlineBookingPageKicker" className={`${styles.kicker} booking-page-kicker`}>Online booking</p>
            <h1>Choose a time.<br />We confirm the rest.</h1>
            <p className={styles.intro}>
              Select a service package and your preferred appointment. Our team checks availability and confirms the appointment personally.
            </p>
            <div className={styles.promiseList}>
              <span><i aria-hidden="true">✓</i> No online payment</span>
              <span><i aria-hidden="true">✓</i> Personal confirmation</span>
              <span><i aria-hidden="true">✓</i> Times shown for Switzerland</span>
            </div>
          </div>

          <BookingForm initialPackage={initialPackage} />
        </section>
      </main>
    </SharedPageShell>
  );
}
