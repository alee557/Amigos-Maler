"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/components/admin/Admin.module.css";

export default function PartnerControls({id}) {
  const [notice,setNotice]=useState("");
  const router=useRouter();
  async function submit(event) {
    event.preventDefault();
    const data=Object.fromEntries(new FormData(event.currentTarget));
    const action=event.nativeEvent.submitter?.value;
    setNotice("Saving…");
    try {
      const res=await fetch(id ? "/api/admin/enquiries/"+id+"/partner" : "/api/customer/partner",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,action})});
      if(!res.ok) throw new Error();
      setNotice(action==="invite"?"Invitation sent.":"Saved.");
      router.refresh();
    } catch {setNotice(id?"Could not complete this action. Check approval, mail configuration and project reference.":"The code is invalid or expired for this account.");}
  }
  return id ? <details className={styles.inlineDetails}><summary>Partner access and assignments</summary><form className={styles.inlineForm} onSubmit={submit}>
    <button className={styles.outlineButton} value="invite" disabled={notice==="Saving…"}>Email activation code</button>
    <label><span>Project ID</span><input className={styles.control} name="project"/></label>
    <label><span>Brief visible to the partner</span><textarea className={styles.control} name="brief" maxLength={1500}/></label>
    <div className={styles.formActions}><button className={styles.primaryButton} value="assign" disabled={notice==="Saving…"}>Assign project</button><button className={styles.outlineButton} value="remove" disabled={notice==="Saving…"}>Remove assignment</button></div>
    <p role="status">{notice}</p>
  </form></details> : <form className={styles.inlineForm} onSubmit={submit}><label><span>Activation code</span><input className={styles.control} name="token" autoComplete="off" required minLength={48} maxLength={48}/></label><button className={styles.primaryButton} disabled={notice==="Saving…"}>Activate partner access</button><p role="status">{notice}</p></form>;
}
