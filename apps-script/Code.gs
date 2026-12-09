// Google Apps Script web app: logs each enquiry to a Google Sheet, saves any uploaded
// documents to a Google Drive folder, and emails the admissions inbox with the details
// and links to the files.
//
// Deploy: Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
// After pasting a new version, use Deploy > Manage deployments > edit > New version so
// the URL stays the same. Approve the Drive and Mail permissions when asked.

// ID of the "Nyamururo VTC Enquiries" sheet (the part of its URL between /d/ and /edit).
const SHEET_ID = "1UG7r0fOX68uhmt2mM6i4Zwmp4FRYLmtbbhR2bQlgLZo";
const SHEET_NAME = "Enquiries";
// Everyone who receives each enquiry. Gmail sends one email to all of these addresses.
const NOTIFY_EMAILS = ["nyamurorovtc2025@gmail.com", "vincent@uncommon.org"];
const UPLOAD_FOLDER_NAME = "Nyamururo VTC Enquiry Uploads";
const MAX_FILES = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB per file
const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const HEADERS = [
  "Received at", "Type", "Name", "Phone", "Email", "Programme",
  "Study option", "Preferred contact", "Message", "Attachments",
];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const saved = saveFiles_(data.files || [], data.name);
    const attachmentText = saved.map((f) => f.name + " — " + f.url).join("\n");
    const sheet = getSheet_();
    sheet.appendRow([
      data.receivedAt || new Date().toISOString(), data.type, data.name, data.phone, data.email,
      data.programme, data.studyOption, data.preferredContact,
      data.message, attachmentText,
    ]);
    const emailed = notify_(data, saved);
    return jsonOut_({ ok: true, emailed: emailed, files: saved.length });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

// Saves uploaded files (base64) to the Drive folder and returns their names and links.
function saveFiles_(files, name) {
  if (!files || files.length === 0) return [];
  if (files.length > MAX_FILES) throw new Error("Too many files. The limit is " + MAX_FILES + ".");
  const folder = getUploadFolder_();
  const stamp = Utilities.formatDate(new Date(), "Africa/Harare", "yyyyMMdd-HHmmss");
  return files.map((f) => {
    if (ALLOWED_MIME_TYPES.indexOf(f.mimeType) === -1) {
      throw new Error("File type not allowed: " + f.name);
    }
    const bytes = Utilities.base64Decode(f.data);
    if (bytes.length > MAX_FILE_BYTES) {
      throw new Error("File too large (max 5 MB): " + f.name);
    }
    const safeName = stamp + "_" + clean_(name) + "_" + clean_(f.name);
    const file = folder.createFile(Utilities.newBlob(bytes, f.mimeType, safeName));
    return { name: f.name, url: file.getUrl() };
  });
}

function getUploadFolder_() {
  const folders = DriveApp.getFoldersByName(UPLOAD_FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  const folder = DriveApp.createFolder(UPLOAD_FOLDER_NAME);
  NOTIFY_EMAILS.forEach((address) => {
    try {
      folder.addEditor(address);
    } catch (err) {
      // Sharing is optional here; the folder stays in the owner's Drive.
    }
  });
  return folder;
}

// Emails the admissions inbox. Returns true if the email was sent.
function notify_(data, saved) {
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
    if (saved.length > 0) {
      lines.push("", "Documents uploaded:");
      saved.forEach((f) => lines.push("- " + f.name + ": " + f.url));
    }
    if (isContact) lines.push("", "Message:", data.message || "");
    const options = { name: "Nyamururo VTC Website" };
    if (data.email && data.email !== "Not provided") options.replyTo = data.email;
    MailApp.sendEmail(NOTIFY_EMAILS.join(","), subject, lines.join("\n"), options);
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

// Keeps file and folder names safe for Drive.
function clean_(value) {
  return String(value || "").replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 60);
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
