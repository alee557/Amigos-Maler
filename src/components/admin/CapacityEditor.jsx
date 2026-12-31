"use client";

import { useEffect, useState } from "react";
import { swissToday } from "@/lib/workDates";
import styles from "@/components/admin/Admin.module.css";

export default function CapacityEditor() {
  const [day, setDay] = useState("");
  const [draft, setDraft] = useState(null);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const current = draft?.day === day ? draft : null;

  useEffect(() => {
    if (!day) return;
    const controller = new AbortController();
    fetch(`/api/admin/capacity?day=${encodeURIComponent(day)}`, { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) setDraft({ day, ...data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("Could not load availability.");
      });
    return () => controller.abort();
  }, [day]);

  function changeDay(value) {
    setStatus("");
    setDraft(null);
    setDay(value);
  }

  function changeTimes(expressTimes) {
    setDraft({ ...current, expressTimes });
  }

  async function save(event) {
    event.preventDefault();
    if (!current || saving) return;
    setSaving(true);
    setStatus("Saving…");
    try {
      const response = await fetch("/api/admin/capacity", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(current)
      });
      const result = await response.json().catch(() => ({}));
      setStatus(response.ok ? "Availability and Express start times saved." : result.error || "Could not save availability.");
    } catch {
      setStatus("Could not save availability.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={styles.capacityForm} onSubmit={save}>
      <div className={styles.capacityHeading}>
        <div><h2>Execution dates and Express slots</h2><p>Choose a workday and set the Express start times offered on that date.</p></div>
        <span>Europe/Zurich</span>
      </div>
      <div className={styles.capacityFields}>
        <div className={styles.capacityDateAction}>
          <label><span>Workday</span><input className={styles.control} name="day" type="date"
            min={swissToday()} required value={day} onChange={event => changeDay(event.target.value)} disabled={saving} /></label>
          <button className={styles.primaryButton} disabled={!current || saving}>Save availability</button>
        </div>
        {current && (
          <label><span>Capacity</span><select className={styles.control} name="availability"
            value={current.availability} onChange={event => setDraft({ ...current, availability: event.target.value })} disabled={saving}>
            <option value="available">Available</option><option value="limited">Limited</option><option value="unavailable">Unavailable</option>
          </select></label>
        )}
      </div>
      {day && !current && !status && <p role="status">Loading availability…</p>}
      {current && (
        <fieldset disabled={saving}>
          <legend>Express start times</legend>
          {current.expressTimes.length === 0 && <p>No Express times are set for this date.</p>}
          {current.expressTimes.map((time, index) => (
            <div className={styles.scheduleForm} key={index}>
              <label>Start time {index + 1}<input type="time" step="60" className={styles.control} required
                value={time} onChange={event => changeTimes(current.expressTimes.map((value, i) => i === index ? event.target.value : value))} /></label>
              <button className={styles.miniButton} type="button" onClick={() => changeTimes(current.expressTimes.filter((_, i) => i !== index))}>Remove</button>
            </div>
          ))}
          <button className={styles.miniButton} type="button" onClick={() => changeTimes([...current.expressTimes, ""])}>Add start time</button>
        </fieldset>
      )}
      <p className={styles.formNotice} role="status">{status}</p>
    </form>
  );
}
