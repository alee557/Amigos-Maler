function verificationEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.OFFER_EMAIL_FROM?.trim());
}

export function developmentVerificationCodesEnabled() {
  return process.env.NODE_ENV === "development" && process.env.ALLOW_DEV_VERIFICATION_CODES === "true";
}

export function canSendVerificationCode() {
  return verificationEmailConfigured() || developmentVerificationCodesEnabled();
}

export async function sendVerificationEmail({ email, code }) {
  if (verificationEmailConfigured()) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: process.env.OFFER_EMAIL_FROM,
        to: email,
        subject: "Your AMIGOS MALER verification code",
        html: `<p>Your AMIGOS MALER verification code is <strong>${code}</strong>.</p><p>This code expires in 15 minutes.</p>`
      })
    });

    if (!response.ok) {
      throw new Error("Verification e-mail could not be sent.");
    }

    return { delivered: true };
  }

  return {
    delivered: false,
    developmentCode: developmentVerificationCodesEnabled() ? code : undefined
  };
}

export async function sendCustomerRegistrationEmail({ email, code }) {
  if (verificationEmailConfigured()) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: process.env.OFFER_EMAIL_FROM,
        to: email,
        subject: "Verify your AMIGOS MALER customer account",
        html: `<p>Your AMIGOS MALER account verification code is <strong>${code}</strong>.</p><p>This code expires in 15 minutes.</p>`
      })
    });

    if (!response.ok) throw new Error("Account verification e-mail could not be sent.");
    return { delivered: true };
  }

  return {
    delivered: false,
    developmentCode: developmentVerificationCodesEnabled() ? code : undefined
  };
}

export async function sendProjectEnquiryEmail({ to, name, email, phone, projectType, message, deliveryKey }) {
  const target = to || process.env.CONTACT_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL;

  if (!target || !process.env.RESEND_API_KEY || !process.env.OFFER_EMAIL_FROM) {
    return { delivered: false, skipped: true };
  }

  const safe = (value) => String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      ...(deliveryKey ? {"Idempotency-Key":deliveryKey} : {}),
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: process.env.OFFER_EMAIL_FROM,
      to: target,
      reply_to: email,
      subject: `New AMIGOS project enquiry: ${projectType}`,
      html: `
        <h2>New project enquiry</h2>
        <p><strong>Name:</strong> ${safe(name)}</p>
        <p><strong>Email:</strong> ${safe(email)}</p>
        <p><strong>Phone:</strong> ${safe(phone || "Not provided")}</p>
        <p><strong>Project type:</strong> ${safe(projectType)}</p>
        <pre style="white-space:pre-wrap;font-family:Arial,sans-serif">${safe(message)}</pre>
      `
    })
  });

  if (!response.ok) {
    throw new Error("Project enquiry e-mail could not be sent.");
  }

  return { delivered: true };
}

export async function sendServiceEmail(to, subject, text, deliveryKey) {
  if (!process.env.RESEND_API_KEY || !process.env.OFFER_EMAIL_FROM) return false;
  const response = await fetch("https://api.resend.com/emails",{
    method:"POST",headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,"Content-Type":"application/json","Idempotency-Key":deliveryKey},
    body:JSON.stringify({from:process.env.OFFER_EMAIL_FROM,to,subject,text})
  });
  if (!response.ok) throw new Error("Service email delivery failed.");
  return true;
}
