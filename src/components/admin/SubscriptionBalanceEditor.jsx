"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Admin.module.css";

export default function SubscriptionBalanceEditor({ subscriptionId }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSaving(true);
    setFeedback("");
    try {
      const response = await fetch(`/api/admin/subscriptions/${subscriptionId}/balance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          periodStart: fields.get("periodStart"),
          periodEnd: fields.get("periodEnd"),
          reservedMinutes: Number(fields.get("reservedMinutes")),
          usedMinutes: Number(fields.get("usedMinutes")),
          unusedPaidCreditCents: Math.round(Number(fields.get("creditChf")) * 100),
          reportReference: fields.get("reportReference")
        })
      });
      const result = await response.json().catch(() => ({}));
      setFeedback(response.ok ? "Balance recorded in the customer portal." : result.error || "Could not save the balance.");
      if (response.ok) router.refresh();
    } catch {
      setFeedback("Could not save the balance.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <details>
      <summary>Record contract balance</summary>
      <form className={styles.scheduleForm} onSubmit={save} style={{ flexDirection: "column", alignItems: "start" }}>
        <label>Period start <input className={styles.dateInput} name="periodStart" type="date" required /></label>
        <label>Period end <input className={styles.dateInput} name="periodEnd" type="date" required /></label>
        <label>Reserved minutes <input className={styles.dateInput} name="reservedMinutes" type="number" min="0" required /></label>
        <label>Used minutes <input className={styles.dateInput} name="usedMinutes" type="number" min="0" required /></label>
        <label>Unused paid credit in CHF <input className={styles.dateInput} name="creditChf" type="number" min="0" step="0.01" required /></label>
        <label>Work report or reconciliation reference <input className={styles.dateInput} name="reportReference" maxLength={180} required /></label>
        <button className={styles.miniButton} type="submit" disabled={saving}>{saving ? "Saving…" : "Save verified balance"}</button>
        {feedback && <p role="status">{feedback}</p>}
      </form>
    </details>
  );
}
