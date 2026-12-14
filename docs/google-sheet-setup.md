# Connecting Dr. Nancy Bansal’s Google Sheet (2-Minute Setup)

Every time a client submits the consultation form on the website, their details are:
1. Saved into **Google Cloud Storage** (`clients/<refId>/intake.json` + uploaded Kundali/Floor-plan files), and
2. Automatically added as a new row in your **Google Sheet** (plus a backup CSV at `public/client-vault/consultations-sheet.csv`).

## Easiest Method: Google Apps Script (No Technical Keys Required)
1. Open [sheets.new](https://sheets.new) in Dr. Nancy’s Google account and name the sheet **Dr Nancy Consultation Clients**.
2. Click **Extensions → Apps Script** in the top menu.
3. Delete any sample code and paste this exact snippet:

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var data = JSON.parse(e.postData.contents);
  if (sheet.getLastRow() === 0 && data.headers) {
    sheet.appendRow(data.headers);
  }
  if (data.row) {
    sheet.appendRow(data.row);
  }
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the **Web app URL** it gives you and paste it into Vercel / `.env.local` as:
   `GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/.../exec`

Every new client form submission will immediately appear as a fresh row in your Google Sheet!
