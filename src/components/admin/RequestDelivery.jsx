"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/components/admin/Admin.module.css";

export default function RequestDelivery({ id, staff, visitor }) {
  const [status,setStatus]=useState("");
  const router=useRouter();
  async function retry() {
    setStatus("Sending…");
    try {
      const res=await fetch("/api/admin/enquiries/"+id+"/notify",{method:"POST"});
      setStatus(res.ok?"Sent.":"Check mail configuration and retry.");
      router.refresh();
    } catch {setStatus("Delivery unavailable.");}
  }
  return <div className={styles.deliveryStatus}><div><span data-complete={staff}>Staff email: {staff?"sent":"pending"}</span><span data-complete={visitor}>Customer email: {visitor?"sent":"pending"}</span></div>
    {(!staff || !visitor) && <button className={styles.outlineButton} disabled={status==="Sending…"} onClick={retry}>Retry email delivery</button>}
    {status && <p role="status">{status}</p>}
  </div>;
}
