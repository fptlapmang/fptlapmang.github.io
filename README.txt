FPT REGISTRATION - GITHUB PAGES + GOOGLE SHEETS
================================================

IMPORTANT: Upload the full package contents to the ROOT of the GitHub
repository. Keep the assets folder structure.

GOOGLE SHEET STRUCTURE
----------------------
The Apps Script writes these columns:
A. Thời gian đăng ký
B. Họ và tên
C. Số điện thoại (plain text; keeps the leading 0)
D. Địa chỉ lắp đặt
E. Gói cước
F. Kết quả (default: Chưa tư vấn)

Column F has a dropdown:
- Chưa tư vấn
- OK
- Not OK

The old "website-truc-tiep" source value is no longer written to column F.
Existing source strings found in column F are migrated to "Chưa tư vấn".
Existing OK / Not OK values are preserved.

SETUP / UPDATE APPS SCRIPT
--------------------------
1. Open the existing Google Apps Script project connected to your Sheet.
2. Replace ALL code in the script editor with Code.gs from this package.
3. Confirm SPREADSHEET_ID matches your Google Sheet ID.
4. Confirm SHEET_NAME is exactly "DangKy".
5. Save the project.
6. Select function setupSheet and click Run once; authorize if requested.
7. Click Deploy > Manage deployments.
8. Click the pencil icon on the existing Web App deployment.
9. Under Version, choose New version, then click Deploy.
10. Keep Execute as: Me and Who has access: Anyone.
11. Keep the same /exec Web App URL in assets/app.js. If you create a NEW
    deployment instead of editing the existing one, update APPS_SCRIPT_URL
    in assets/app.js to the new /exec URL.

IMPORTANT: Saving code is NOT enough. You must deploy a New version.

UPDATE GITHUB PAGES
-------------------
Upload/replace these files at repository root:
- index.html
- Code.gs (for reference; GitHub does not execute this file)
- assets/app.js
- assets/style.css and all existing assets

Commit changes to branch main. GitHub Pages should use main / (root).

TEST
----
1. Open https://fptlapmang.github.io/ in an Incognito window.
2. Press Ctrl+F5 to bypass cache.
3. Submit a test phone number beginning with 0.
4. Confirm the website reports successful submission.
5. Check the new row in DangKy: column C must retain the leading 0;
   column F must show "Chưa tư vấn" with a dropdown.
6. Change the dropdown to OK or Not OK after consultation.

Existing phone values that were already stored as numbers without the leading
zero cannot be reliably reconstructed automatically. Only new submissions
will be saved as text with the leading zero preserved.

This is an independent registration demo, not an official FPT Telecom website.
