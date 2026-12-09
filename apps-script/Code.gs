// Google Apps Script web app that appends each enquiry to a Google Sheet.
//
// Setup (one time):
// 1. Create a Google Sheet. Rename the first tab to "Enquiries".
// 2. Extensions > Apps Script. Replace the contents with this file and save.
// 3. Deploy > New deployment > type "Web app".
//    Execute as: Me. Who has access: Anyone.
// 4. Copy the Web app URL and add it to Vercel as the environment variable
//    SHEET_WEBHOOK_URL (Project > Settings > Environment Variables), then redeploy.

// ID of the "Nyamururo VTC Enquiries" sheet (the part of its URL between /d/ and /edit).
const SHEET_ID = "1UG7r0fOX68uhmt2mM6i4Zwmp4FRYLmtbbhR2bQlgLZo";
const SHEET_NAME = "Enquiries";
const NOTIFY_EMAIL = "nyamurorovtc2025@gmail.com";
const HEADERS = [
  "Received at", "Type", "Name", "Phone", "Email", "Programme",
  "Study option", "Preferred contact", "Message", "Attachments",
];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getSheet_();
    sheet.appendRow([
      data.receivedAt, data.type, data.name, data.phone, data.email,
      data.programme, data.studyOption, data.preferredContact,
      data.message, data.attachments,
    ]);
    const emailed = notify_(data);
    return jsonOut_({ ok: true, emailed: emailed });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

// Emails the admissions inbox. Returns true if the email was sent.
function notify_(data) {
  try {
    const isContact = data.type === "Contact enquiry";
    const subject = isContact
      ? "Nyamururo VTC Contact Enquiry — " + data.name
      : "Nyamururo VTC Application — " + (data.programme || "Programme not selected") + " (" + data.name + ")";
    const lines = [
      "Full Name: " + data.name,
      "Phone: " + data.phone,
      "Email: " + (data.email || "Not provided"),
      "Programme: " + (data.programme || ""),
      "Study Option: " + (data.studyOption || ""),
      "Preferred Contact Method: " + (data.preferredContact || ""),
    ];
    if (data.attachments) lines.push("Attachments (not uploaded by the website): " + data.attachments);
    if (isContact) lines.push("", "Message:", data.message || "");
    const options = { name: "Nyamururo VTC Website" };
    if (data.email && data.email !== "Not provided") options.replyTo = data.email;
    MailApp.sendEmail(NOTIFY_EMAIL, subject, lines.join("\n"), options);
    return true;
  } catch (err) {
    return false;
  }
}

function getSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
