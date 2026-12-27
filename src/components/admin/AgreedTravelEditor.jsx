"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Admin.module.css";

export default function AgreedTravelEditor({ projectId, quote }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function save(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("kilometres");
    if (!value || saving) return;
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/crm/${projectId}/agreed-travel`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kilometres: Number(value) })
      });
      const result = await response.json();
      setMessage(response.ok ? "Vereinbarte Anfahrt gespeichert." : result.error);
      if (response.ok) router.refresh();
    } catch {
      setMessage("Anfahrt konnte nicht gespeichert werden.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={styles.scheduleForm} onSubmit={save}>
      <label>
        Vereinbarte Kilometer
        <input className={styles.dateInput} name="kilometres" type="number" min="0" max="10000" step="0.01"
          defaultValue={quote.agreedKm ?? ""} required />
      </label>
      <button className={styles.miniButton} type="submit" disabled={saving}>
        {saving ? "Speichern…" : "Anfahrt speichern"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
