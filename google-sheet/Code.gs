/**
 * Highness QR menu: adds one row per customer to this Google Sheet.
 * Setup steps are in google-sheet/README.md.
 */
const SHEET_NAME = 'Customers'
const TIME_ZONE = 'Asia/Kolkata'

function doPost(event) {
  const lock = LockService.getScriptLock()
  try {
    const entry = JSON.parse(event.postData.contents)
    const secret = PropertiesService.getScriptProperties().getProperty('SECRET')
    if (!secret || entry.secret !== secret) return reply({ ok: false, error: 'wrong secret' })

    lock.waitLock(10000)
    const sheet = getSheet()
    const now = new Date()
    const nextRow = sheet.getLastRow() + 1
    // New tabs have 1000 rows and getRange never adds more, so grow the sheet when it fills up.
    if (nextRow > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 500)
    const row = sheet.getRange(nextRow, 1, 1, 4)
    row.setNumberFormat('@') // plain text, so phone numbers keep every digit
    row.setValues([[
      Utilities.formatDate(now, TIME_ZONE, 'dd MMM yyyy'),
      Utilities.formatDate(now, TIME_ZONE, 'hh:mm a'),
      String(entry.name),
      String(entry.phone),
    ]])
    SpreadsheetApp.flush()
    return reply({ ok: true })
  } catch (error) {
    return reply({ ok: false, error: String(error) })
  } finally {
    lock.releaseLock()
  }
}

function getSheet() {
  const file = SpreadsheetApp.getActiveSpreadsheet()
  const existing = file.getSheetByName(SHEET_NAME)
  if (existing) return existing

  const sheet = file.insertSheet(SHEET_NAME, 0)
  sheet.getRange(1, 1, 1, 4).setValues([['Date', 'Time', 'Name', 'Phone']]).setFontWeight('bold')
  sheet.setFrozenRows(1)
  return sheet
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON)
}
