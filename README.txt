FPT REGISTRATION - FREE STATIC WEBSITE + GOOGLE SHEETS
======================================================

PACKAGE CONTENTS
- index.html and assets/: static website for GitHub Pages
- Code.gs: Google Apps Script backend to receive registration requests
- NO PHP, NO Composer, NO Gmail SMTP, NO Telegram
- Data is saved in your Google Sheet.

A. CREATE GOOGLE SHEET
1. Open https://sheets.google.com and create a blank spreadsheet.
2. Name it: FPT - DANH SACH DANG KY
3. The configured sheet tab must be named exactly DangKy. Apps Script creates headers automatically.
4. Copy the spreadsheet ID from its URL:
   https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit

B. DEPLOY GOOGLE APPS SCRIPT
1. Open https://script.google.com and create a New project.
2. Replace the default code with the contents of Code.gs in this package.
3. Replace PASTE_GOOGLE_SHEET_ID_HERE with your spreadsheet ID.
4. SHEET_NAME is already set to DangKy in the supplied Code.gs.
5. Click Deploy > New deployment > Select type: Web app.
6. Execute as: Me.
7. Who has access: Anyone.
8. Deploy and authorize access to the spreadsheet when prompted.
9. Copy the Web app URL. It must end in /exec.

C. CONNECT THE WEBSITE TO APPS SCRIPT
The current Apps Script Web App URL is already configured in assets/app.js.

D. PUBLISH ON GITHUB PAGES
1. Sign in to https://github.com and create a Public repository named:
   fpt-registration
2. Upload the CONTENTS of the folder fpt-registration-demo-sharp
   (index.html must be at the repository root; do not upload the enclosing folder).
3. Commit the files.
4. Open repository Settings > Pages.
5. Under Build and deployment choose Deploy from a branch.
6. Select branch main and folder /(root), then Save.
7. Wait for GitHub Pages to publish. Your site URL will look like:
   https://YOUR-GITHUB-USERNAME.github.io/fpt-registration/

E. TEST BEFORE SHARING
1. Open the published website in a private/incognito window.
2. Select a package, enter your own test name, phone and address.
3. Submit once.
4. Open the Google Sheet and confirm a new row appears.
5. If the row does not appear, check the Apps Script Executions page and verify:
   - The Apps Script deployment URL in app.js is the /exec URL.
   - Web app access is Anyone.
   - The script was redeployed after code changes.
   - Spreadsheet ID and tab name are correct.

IMPORTANT LIMITATIONS AND SECURITY
- GitHub Pages hosts static files only; it does not run PHP.
- The Apps Script Web App endpoint is public so visitors can submit without Google sign-in.
- The honeypot and input validation reduce basic spam but do not prevent all automated abuse.
- Apps Script and Google Sheets have quotas and are not a high-volume CRM.
- Do not collect sensitive personal data. Restrict sharing permissions on the Sheet.
- Anyone with the Sheet link should NOT be given access unless necessary.
- This is an independent request form, not an official FPT Telecom website. Use brand assets only if authorized.
- Do not promise a fixed callback time unless you can consistently meet it.
