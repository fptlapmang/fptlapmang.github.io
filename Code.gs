/**
 * FPT Registration -> Google Sheets
 * Columns: A timestamp, B name, C phone (TEXT), D address,
 *          E package, F result.
 */
const SPREADSHEET_ID = "1XaJM3PxtXqnXuBywmr28FnWpEjz4IS-z3NJNWVal_kk";
const SHEET_NAME = "DangKy";
const RESULT_DEFAULT = "Chưa tư vấn";
const RESULT_OPTIONS = ["Chưa tư vấn", "OK", "Not OK"];

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(15000);

    const p = (e && e.parameter) ? e.parameter : {};

    // Honeypot: bot-filled submissions are silently ignored.
    if (clean_(p.website)) return output_("SUCCESS");

    const name = clean_(p.fullName);
    const phone = clean_(p.phone).replace(/[\s().-]/g, "");
    const address = clean_(p.address);
    const packageName = clean_(p.package);

    if (!name || !address || !packageName ||
        !/^(0\d{9,10}|\+84\d{8,9})$/.test(phone)) {
      return output_("INVALID");
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = getReadySheet_(ss);

    const row = sheet.getLastRow() + 1;

    // Write non-phone values first.
    sheet.getRange(row, 1, 1, 2).setValues([[new Date(), name]]);

    // Force the phone cell to plain text BEFORE writing.
    // This prevents Google Sheets from converting 0xxxxxxxxx into a number.
    const phoneCell = sheet.getRange(row, 3);
    phoneCell.setNumberFormat("@");
    phoneCell.setValue(phone);

    sheet.getRange(row, 4, 1, 3).setValues([[
      address,
      packageName,
      RESULT_DEFAULT
    ]]);

    // Apply the result dropdown to the newly created row.
    applyResultValidation_(sheet, row, 1);

    return output_("SUCCESS");

  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return output_("ERROR");
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

/**
 * Run manually once from Apps Script if you want to prepare the sheet
 * before receiving the next registration.
 */
function setupSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = getReadySheet_(ss);
  SpreadsheetApp.flush();
  return sheet.getName();
}

function getReadySheet_(ss) {
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  const headers = [
    "Thời gian đăng ký",
    "Họ và tên",
    "Số điện thoại",
    "Địa chỉ lắp đặt",
    "Gói cước",
    "Kết quả"
  ];

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else {
    // Normalize the first six column labels to the current layout.
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

    // Migrate old source strings in column F to the new default result.
    // Preserve any manually selected OK / Not OK values.
    const lastRow = sheet.getLastRow();
    if (lastRow >= 2) {
      // Migrate old phone values that Sheets converted to numbers.
      // Validated mobile numbers in the old form were 10 digits; if the
      // leading zero was stripped, the stored numeric value has 9 digits.
      const phoneRange = sheet.getRange(2, 3, lastRow - 1, 1);
      const phoneValues = phoneRange.getValues();
      phoneValues.forEach((r) => {
        const raw = r[0];
        if (typeof raw === "number" && Number.isInteger(raw)) {
          const digits = String(raw);
          if (digits.length === 9) r[0] = "0" + digits;
          else r[0] = digits;
        } else if (raw !== "" && raw != null) {
          r[0] = String(raw).trim();
        }
      });
      phoneRange.setNumberFormat("@");
      phoneRange.setValues(phoneValues);

      // Replace old source text in column F with the new default result.
      // Preserve manually selected OK / Not OK values.
      const resultRange = sheet.getRange(2, 6, lastRow - 1, 1);
      const resultValues = resultRange.getValues();
      let resultChanged = false;

      resultValues.forEach((r) => {
        const v = String(r[0] || "").trim();
        if (v && !RESULT_OPTIONS.includes(v)) {
          r[0] = RESULT_DEFAULT;
          resultChanged = true;
        }
      });

      if (resultChanged) resultRange.setValues(resultValues);
    }
  }

  sheet.setFrozenRows(1);

  // Entire phone column is plain text; new values are explicitly set as text too.
  sheet.getRange("C:C").setNumberFormat("@");

  // Result dropdown for current rows and future rows.
  const rowsToValidate = Math.max(sheet.getMaxRows() - 1, 1);
  applyResultValidation_(sheet, 2, rowsToValidate);

  return sheet;
}

function applyResultValidation_(sheet, startRow, numberOfRows) {
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(RESULT_OPTIONS, true)
    .setAllowInvalid(false)
    .build();

  sheet.getRange(startRow, 6, numberOfRows, 1).setDataValidation(rule);
}

function clean_(value) {
  return String(value == null ? "" : value).trim().substring(0, 1000);
}

function output_(status) {
  const allowed = ["SUCCESS", "INVALID", "ERROR"];
  const safeStatus = allowed.includes(status) ? status : "ERROR";
  const html = `<!doctype html>
<html><head><meta charset="utf-8"></head><body>
<script>
  window.parent.postMessage({
    type: "fpt-registration-result",
    status: "${safeStatus}"
  }, "*");
</script>
</body></html>`;

  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
