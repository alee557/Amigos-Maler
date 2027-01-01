import { sql } from "@/lib/db";
import { appointmentReference } from "@/lib/customerStore";
import { sendProjectEnquiryEmail, sendServiceEmail } from "@/lib/offerCalculator/email";

export async function notifyRequest(id) {
  const [row]=await sql`
    select c.name,c.email,c.phone,c.project_type as "projectType",c.message,c.metadata,
      a.id as "appointmentId",a.date as "appointmentDate",a.time as "appointmentTime"
    from consultations c
    left join appointments a on a.consultation_id=c.id
    where c.id=${id}
    order by a.id limit 1
  `;
  if(!row) return false;
  const locale=row.metadata?.locale || "de";
  const labels={
    de:["Amigos Maler – Anfrage erhalten","Wir haben Ihre Anfrage erhalten. Ihre Referenz"],
    en:["Amigos Maler – request received","We received your request. Your reference"],
    es:["Amigos Maler – solicitud recibida","Hemos recibido su solicitud. Su referencia"]
  };
  const [subject,body]=labels[locale] || labels.de;
  const reference=row.metadata?.bookingPackage && row.appointmentId
    ? appointmentReference({id:row.appointmentId,date:row.appointmentDate}) : id;
  const appointmentDate=/^\d{4}-\d{2}-\d{2}$/.test(row.appointmentDate || "")
    ? new Intl.DateTimeFormat(locale === "de" ? "de-CH" : locale === "es" ? "es-CH" : "en-CH", {day:"2-digit",month:"2-digit",year:"numeric",timeZone:"Europe/Zurich"}).format(new Date(`${row.appointmentDate}T12:00:00Z`))
    : "";
  const requestedAppointment=appointmentDate ? `\n${({de:"Gewünschter Termin",en:"Preferred appointment",es:"Cita preferida"})[locale] || "Preferred appointment"}: ${appointmentDate} · ${row.appointmentTime}` : "";
  const recipients={"Damage report":process.env.DAMAGE_NOTIFICATION_EMAIL,"Partner application":process.env.PARTNER_NOTIFICATION_EMAIL,
    "Property listing":process.env.IMMO_NOTIFICATION_EMAIL,"Property enquiry":process.env.IMMO_NOTIFICATION_EMAIL};
  const methods={
    staff:async()=>(await sendProjectEnquiryEmail({...row,to:recipients[row.projectType],deliveryKey:"request-staff-"+id})).delivered,
    visitor:()=>sendServiceEmail(row.email,subject+" — "+reference,body+" — "+reference+requestedAppointment,"request-visitor-"+id)
  };
  const sent=await Promise.all(Object.entries(methods).map(async ([channel,send])=>{
    if(row.metadata?.[channel+"Sent"]) return true;
    try{
      if(!await send()) return false;
      await sql`update consultations set metadata=metadata || ${sql.json({[channel+"Sent"]:true})}::jsonb where id=${id}`;
      return true;
    } catch {return false;}
  }));
  return sent.every(Boolean);
}
