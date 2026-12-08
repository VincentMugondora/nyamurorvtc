// Google Apps Script web app that appends each enquiry to a Google Sheet.
//
// Setup (one time):
// 1. Create a Google Sheet. Rename the first tab to "Enquiries".
// 2. Extensions > Apps Script. Replace the contents with this file and save.
// 3. Deploy > New deployment > type "Web app".
//    Execute as: Me. Who has access: Anyone.
// 4. Copy the Web app URL and add it to Vercel as the environment variable
//    SHEET_WEBHOOK_URL (Project > Settings > Environment Variables), then redeploy.

const SHEET_NAME = "Enquiries";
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
    return jsonOut_({ ok: true });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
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
