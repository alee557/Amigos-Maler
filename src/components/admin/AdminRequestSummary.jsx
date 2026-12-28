import { QuickQuoteBreakdown } from "@/components/offer-calculator/QuickCalculatorSteps";
import AgreedTravelEditor from "./AgreedTravelEditor";
import { normalizeQuoteTravel } from "@/lib/offerCalculator/measuredQuote";
import styles from "./Admin.module.css";

function lineValue(message, label) {
  const line = String(message || "")
    .split(/\r?\n/)
    .find((entry) => entry.trim().toLowerCase().startsWith(`${label.toLowerCase()}:`));

  return line ? line.slice(line.indexOf(":") + 1).trim() : "";
}

function consultationPreference(message) {
  const match = String(message || "").match(/Consultation preference \(([^)]+)\):\s*(\d{4}-\d{2}-\d{2})\s+([0-2]\d:[0-5]\d)/i);
  return match ? { timezone: match[1], date: match[2], time: match[3] } : {};
}

function formatBookingDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return value || "Not provided";

  return new Intl.DateTimeFormat("de-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Zurich"
  }).format(new Date(`${value}T12:00:00Z`));
}

export function bookingRequestDetails(request) {
  const message = request?.message || "";
  const metadata = request?.metadata || {};
  const parsedPreference = consultationPreference(message);
  const isBooking = Boolean(metadata.bookingPackage || /^Online booking request/im.test(message));

  if (!isBooking) return null;

  return {
    packageName: metadata.bookingPackageName || lineValue(message, "Package") || request?.service || "Service package",
    location: metadata.propertyLocation || lineValue(message, "Property location") || "Not provided",
    date: metadata.preferredDate || request?.requestedDate || parsedPreference.date || "",
    time: metadata.preferredTime || request?.requestedTime || parsedPreference.time || "",
    timezone: metadata.timezone || parsedPreference.timezone || "Europe/Zurich",
    notes: metadata.bookingNotes || lineValue(message, "Notes") || "No additional notes",
    confirmation: "Pending team confirmation"
  };
}

export default function AdminRequestSummary({ request, compact = false, canEditTravel = false }) {
  const measured = normalizeQuoteTravel(request?.metadata?.measuredQuote);
  if (measured) {
    return (
      <>
        {canEditTravel && <AgreedTravelEditor projectId={request.id} quote={measured} />}
        <details className={styles.bookingSummary}>
          <summary className={styles.bookingSummaryHeading}>Quick-Angebot · Tarifversion {measured.revision}</summary>
          <div className={styles.bookingSummaryBody}>
            <p>{measured.input.floorAreaM2} m² · {measured.input.ceilingHeight} m Raumhöhe</p>
            {request.metadata.customerInfo?.preferredDate && <p>Wunschtermin {request.metadata.customerInfo.preferredDate}</p>}
            <QuickQuoteBreakdown quote={measured} german />
            {request.calculatorPhotos?.map(photo => <p key={photo.id}><a href={`/api/admin/calculator-photos/${photo.id}`} download data-admin-record>{photo.name}</a></p>)}
          </div>
        </details>
      </>
    );
  }

  const booking = bookingRequestDetails(request);

  if (!booking) {
    return <p className={styles.messagePreview}>{request?.message ? <span data-admin-record>{request.message}</span> : "No additional message provided."}</p>;
  }

  return (
    <details className={`${styles.bookingSummary} ${compact ? styles.bookingSummaryCompact : ""}`}>
      <summary className={styles.bookingSummaryHeading}>
        <span>Online booking</span>
        <strong>{booking.packageName}</strong>
        <i aria-hidden="true">⌄</i>
      </summary>
      <div className={styles.bookingSummaryBody}>
        <dl className={styles.bookingSummaryGrid}>
          <div><dt>Property</dt><dd data-admin-record>{booking.location}</dd></div>
          <div><dt>Preferred date</dt><dd>{formatBookingDate(booking.date)}</dd></div>
          <div><dt>Preferred time</dt><dd>{booking.time || "Not provided"}</dd></div>
          <div><dt>Timezone</dt><dd>{booking.timezone}</dd></div>
          <div className={styles.bookingSummaryNotes}><dt>Notes</dt><dd>{booking.notes === "No additional notes" ? booking.notes : <span data-admin-record>{booking.notes}</span>}</dd></div>
        </dl>
        <span className={styles.bookingConfirmation}>{booking.confirmation}</span>
      </div>
    </details>
  );
}
