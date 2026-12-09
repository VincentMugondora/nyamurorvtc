// Vercel serverless function: receives enquiry/application details from the site,
// writes a copy to a Google Sheet (if SHEET_WEBHOOK_URL is set) and emails the
// admissions team through FormSubmit. Succeeds if at least one of the two works,
// so a single outage does not lose the enquiry.

const FORMSUBMIT_URL = "https://formsubmit.co/ajax/nyamurorovtc2025@gmail.com";
const MAX_FIELD_LENGTH = 2000;

function clean(value, max = MAX_FIELD_LENGTH) {
  return String(value ?? "").trim().slice(0, max);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body ?? {};
  const isContact = body.type === "contact";

  const record = {
    receivedAt: new Date().toISOString(),
    type: isContact ? "Contact enquiry" : "Application",
    name: clean(body.name, 200),
    phone: clean(body.phone, 100),
    email: clean(body.email, 200) || "Not provided",
    programme: clean(body.programme, 200),
    studyOption: clean(body.studyOption, 200),
    preferredContact: clean(body.preferredContact, 50),
    message: clean(body.message),
    attachments: clean(body.attachments, 500),
  };

  if (!record.name || !record.phone) {
    return res.status(400).json({ ok: false, error: "Name and phone are required." });
  }
  if (isContact && !record.message) {
    return res.status(400).json({ ok: false, error: "A message is required." });
  }

  const subject = isContact
    ? `Nyamururo VTC Contact Enquiry — ${record.name}`
    : `Nyamururo VTC Application — ${record.programme || "Programme not selected"} (${record.name})`;

  // 1. Copy to the Google Sheet log (optional until SHEET_WEBHOOK_URL is set).
  let logged = false;
  let emailed = false;
  const sheetUrl = process.env.SHEET_WEBHOOK_URL;
  if (sheetUrl) {
    try {
      const r = await fetch(sheetUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(record),
        redirect: "follow",
      });
      const result = await r.json().catch(() => ({}));
      logged = r.ok && result.ok !== false;
      // The Apps Script emails the admissions inbox itself.
      emailed = logged && result.emailed === true;
    } catch {
      logged = false;
    }
  }

  // 2. Email through FormSubmit only if the sheet script did not send the email.
  if (!emailed) try {
    // Multipart form data, the same format the browser sends to FormSubmit.
    const form = new FormData();
    form.append("name", record.name);
    form.append("phone", record.phone);
    form.append("email", record.email);
    form.append("programme", record.programme);
    form.append("study_option", record.studyOption);
    form.append("preferred_contact_method", record.preferredContact);
    if (isContact) form.append("message", record.message);
    form.append("_subject", subject);
    form.append("_template", "table");
    form.append("_captcha", "false");
    const r = await fetch(FORMSUBMIT_URL, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: form,
    });
    emailed = r.ok;
  } catch {
    emailed = false;
  }

  if (!logged && !emailed) {
    return res.status(502).json({
      ok: false,
      error: "We could not save your enquiry right now. Please try again or call the office.",
    });
  }
  return res.status(200).json({ ok: true, logged, emailed });
}
