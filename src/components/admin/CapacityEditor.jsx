"use client";

import { useState } from "react";
import { swissToday } from "@/lib/workDates";
import styles from "@/components/admin/Admin.module.css";

export default function CapacityEditor() {
  const [status,setStatus] = useState("");
  async function save(event) {
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    setStatus("Saving…");
    try {
      const res=await fetch("/api/admin/capacity",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(data))});
      setStatus(res.ok?"Availability saved.":"Could not save availability.");
    } catch { setStatus("Could not save availability."); }
  }
  return <form className={styles.capacityForm} onSubmit={save}>
    <div className={styles.capacityHeading}><div><h2>Execution dates</h2><p>Publish available workdays for customer requests.</p></div><span>Staff confirmation required</span></div>
    <div className={styles.capacityFields}>
      <label><span>Workday</span><input className={styles.control} name="day" type="date" min={swissToday()} required/></label>
      <label><span>Capacity</span><select className={styles.control} name="availability"><option value="available">Available</option><option value="limited">Limited</option><option value="unavailable">Unavailable</option></select></label>
      <button className={styles.primaryButton} disabled={status==="Saving…"}>Save availability</button>
    </div>
    <p className={styles.formNotice} role="status">{status}</p>
  </form>;
}
