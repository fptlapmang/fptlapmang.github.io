/**
 * FPT registration receiver -> Google Sheets
 */
const SPREADSHEET_ID = "1XaJM3PxtXqnXuBywmr28FnWpEjz4IS-z3NJNWVal_kk";
const SHEET_NAME = "DangKy";

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(10000);
    const p = e.parameter || {};

    if (p.website) return output("SUCCESS");

    const name = clean_(p.fullName);
    const phone = clean_(p.phone).replace(/[\s().-]/g, "");
    const address = clean_(p.address);
    const packageName = clean_(p.package);
    const source = clean_(p.source);

    if (!name || !address || !packageName ||
        !/^(0|\+84)[0-9]{8,10}$/.test(phone)) {
      return output("INVALID");
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Thời gian đăng ký",
        "Họ và tên",
        "Số điện thoại",
        "Địa chỉ lắp đặt",
        "Gói cước",
        "Nguồn"
      ]);
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([new Date(), name, phone, address, packageName, source]);
    return output("SUCCESS");

  } catch (error) {
    console.error(error);
    return output("ERROR");
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function clean_(value) {
  return String(value || "").trim().substring(0, 1000);
}

function output(message) {
  return ContentService
    .createTextOutput(message)
    .setMimeType(ContentService.MimeType.TEXT);
}
