"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Admin.module.css";

export default function SubscriptionContractEditor({ order }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function save(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSaving(true);
    setFeedback("");
    try {
      const response = await fetch(`/api/admin/subscriptions/${order.subscriptionId}/contract`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: fields.get("status"),
          startsOn: fields.get("startsOn") || null,
          endsOn: fields.get("endsOn") || null
        })
      });
      const result = await response.json();
      setFeedback(response.ok ? "Contract details saved." : result.error || "Could not save contract details.");
      if (response.ok) router.refresh();
    } catch {
      setFeedback("Could not save contract details.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <details>
      <summary>Edit contract status and dates</summary>
      <form className={styles.scheduleForm} onSubmit={save} style={{ flexDirection: "column", alignItems: "start" }}>
        <label>
          Status
          <select name="status" defaultValue={order.subscriptionStatus}>
            <option value="PENDING_ACTIVATION">Pending activation</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </label>
        <label>Starts on <input className={styles.dateInput} name="startsOn" type="date" defaultValue={order.startsOn || ""} /></label>
        <label>Ends on <input className={styles.dateInput} name="endsOn" type="date" defaultValue={order.endsOn || ""} /></label>
        <button className={styles.miniButton} type="submit" disabled={saving}>Save contract details</button>
        {feedback && <p role="status">{feedback}</p>}
      </form>
    </details>
  );
}
