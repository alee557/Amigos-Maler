"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { swissDateTimeInput } from "@/lib/workDates";
import styles from "@/components/admin/Admin.module.css";

export default function AppointmentScheduler({ appointmentId, scheduledAt }) {
  const router = useRouter();
  const [value, setValue] = useState(scheduledAt ? swissDateTimeInput(new Date(scheduledAt)) : "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (!value) return;

    setIsSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/appointments/${appointmentId}/schedule`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledAt: value })
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data.error || "Unable to schedule this appointment.");
        return;
      }
      router.refresh();
    } catch {
      setError("Unable to schedule this appointment.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className={styles.scheduleForm} onSubmit={handleSubmit}>
      <input
        aria-label="Appointment date and time (Europe/Zurich)"
        className={styles.dateInput}
        onChange={(event) => setValue(event.target.value)}
        type="datetime-local"
        value={value}
      />
      <button className={styles.miniButton} disabled={isSaving || !value} type="submit">
        {isSaving ? "Saving" : "Schedule"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
