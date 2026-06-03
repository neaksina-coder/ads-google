const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const doc = new PDFDocument({ size: 'A4', margin: 50 });
const out = path.join(__dirname, 'screenshots-appendix.pdf');
doc.pipe(fs.createWriteStream(out));

const BLUE = '#1a73e8';
const DARK = '#111111';
const GRAY = '#555555';
const LIGHT_BLUE_BG = '#f0f7ff';
const BORDER = '#dde3ea';
const W = doc.page.width - 100; // usable width

// ── helpers ──────────────────────────────────────────────────────────────────

function brand() {
  doc.fontSize(9).fillColor(BLUE).font('Helvetica-Bold')
    .text('ADSFLOW', 50, 40, { characterSpacing: 1.5 });
}

function callout(text, y) {
  const h = 36;
  doc.roundedRect(50, y, W, h, 3)
    .fillColor(LIGHT_BLUE_BG).fill()
    .strokeColor(BLUE).lineWidth(1).stroke();
  doc.fontSize(10).fillColor('#1a4a8a').font('Helvetica')
    .text(text, 62, y + 10, { width: W - 24, lineGap: 2 });
  return y + h + 10;
}

function sectionLabel(num, y) {
  doc.fontSize(9).fillColor(BLUE).font('Helvetica-Bold')
    .text(`SCREENSHOT ${num}`, 50, y, { characterSpacing: 0.5 });
  return y + 14;
}

function sectionTitle(text, y) {
  doc.fontSize(16).fillColor(DARK).font('Helvetica-Bold').text(text, 50, y);
  return y + 22;
}

function bodyText(text, y) {
  doc.fontSize(10.5).fillColor(GRAY).font('Helvetica')
    .text(text, 50, y, { width: W, lineGap: 3 });
  return doc.y + 10;
}

function imageBox(imgFile, caption, y) {
  const imgPath = path.join(__dirname, imgFile);
  if (fs.existsSync(imgPath)) {
    const maxH = 350;
    const imgInfo = doc.openImage(imgPath);
    const ratio = imgInfo.width / imgInfo.height;
    const imgW = W;
    const imgH = Math.min(maxH, imgW / ratio);
    doc.rect(50, y, imgW, imgH).strokeColor(BORDER).lineWidth(0.8).stroke();
    doc.image(imgPath, 50, y, { width: imgW, height: imgH });
    y = y + imgH + 8;
  } else {
    doc.rect(50, y, W, 200).fillColor('#f5f5f5').fill()
      .strokeColor(BORDER).lineWidth(0.8).stroke();
    doc.fontSize(11).fillColor('#aaa').font('Helvetica')
      .text(`[Image not found: ${imgFile}]`, 50, y + 90, { width: W, align: 'center' });
    y = y + 208;
  }

  doc.fontSize(9.5).fillColor('#888').font('Helvetica-Oblique')
    .text(caption, 50, y, { width: W });
  return doc.y + 20;
}

function divider(y) {
  doc.moveTo(50, y).lineTo(50 + W, y).strokeColor('#e8eaed').lineWidth(0.8).stroke();
  return y + 28;
}

function footer() {
  const pageH = doc.page.height;
  doc.fontSize(9).fillColor('#aaa').font('Helvetica')
    .text('AdsFlow Design Documentation — Application Screenshots', 50, pageH - 40, {
      width: W, align: 'left'
    });
}

// ── Page ─────────────────────────────────────────────────────────────────────

brand();

let y = 60;
doc.fontSize(26).fillColor(DARK).font('Helvetica-Bold').text('Application Screenshots', 50, y);
y = doc.y + 6;

doc.fontSize(11).fillColor(GRAY).font('Helvetica')
  .text(
    'The following screenshots show the live application as accessed by an end user. ' +
    'All screens are from the production website operating in Google Ads API test mode.',
    50, y, { width: W, lineGap: 3 }
  );
y = doc.y + 28;

// ── Screenshot 1 ─────────────────────────────────────────────────────────────
y = sectionLabel(1, y);
y = sectionTitle('Public Homepage — Sign In Entry Point', y);
y = bodyText(
  'The AdsFlow homepage is publicly accessible and describes the tool\'s purpose to visitors. ' +
  'A TEST MODE banner is displayed at the top at all times, indicating the application is operating ' +
  'on Google Ads test accounts only. Users click "Sign In" to begin the Google OAuth flow.',
  y
);
y = callout(
  'The red banner confirms test mode is enforced. Real production accounts are not accessible during the current Basic Access approval period.',
  y
);
y = imageBox(
  'img/image1.png',
  'Figure 1: AdsFlow public homepage showing TEST MODE banner, product navigation, and Sign In entry point.',
  y
);

// ── Screenshot 2 (new page) ───────────────────────────────────────────────────
doc.addPage();
brand();
y = 60;
y = sectionLabel(2, y);
y = sectionTitle('Google OAuth Consent Screen', y);
y = bodyText(
  'After clicking Sign In, users are redirected to Google\'s OAuth consent screen. ' +
  'The screen identifies the application as "AdsFlow" and presents the permissions being requested ' +
  'before the user grants access. Users must explicitly click "Allow" to proceed.',
  y
);
y = callout(
  'The OAuth scope requested is the Google Ads scope (adwords), used to access the Google Ads API on behalf of the authenticated user\'s accounts.',
  y
);
y = imageBox(
  'img/image2.png',
  'Figure 2: Google OAuth consent screen showing AdsFlow permission request for the authenticated Google account.',
  y
);

// ── Screenshot 3 (new page) ───────────────────────────────────────────────────
doc.addPage();
brand();

y = 60;
y = sectionLabel(3, y);
y = sectionTitle('Dashboard — Control Center After Login', y);
y = bodyText(
  'After signing in, users land on the AdsFlow Control Center dashboard. The page shows the ' +
  'connected Test Manager account ID (4162140009), confirms the Developer Token is TEST-only, ' +
  'and displays a live count of API calls logged. The Google Ads Basic Access Checklist confirms ' +
  'all required capabilities are passing: OAuth, manager account, account management, campaign ' +
  'management, and reporting.',
  y
);
y = callout(
  'All five Basic Access checklist items show PASS — confirming OAuth, CustomerService, CampaignService, and GoogleAdsService are all active in test mode.',
  y
);
y = imageBox(
  'img/image3.png',
  'Figure 3: AdsFlow dashboard showing TEST MODE badge, manager ID 4162140009, 127 API calls logged, Basic Access checklist (all PASS), and recent API call log.',
  y
);

// ── Screenshot 4 (new page) ───────────────────────────────────────────────────
doc.addPage();
brand();

y = 60;
y = sectionLabel(4, y);
y = sectionTitle('Settings — Google Ads Configuration', y);
y = bodyText(
  'The Settings page allows authenticated users to configure their Google Ads Manager Customer ID ' +
  'and Developer Token status. The Manager Customer ID field accepts the MCC (manager) account ID, ' +
  'which must be an approved Google Ads test manager account. The Developer Token is set to ' +
  '"Test Access" mode, enforcing test-only API access. The backend enforces ALLOWED_TEST_MANAGER_IDS ' +
  'to prevent access to non-approved accounts.',
  y
);
y = callout(
  'Test mode enforces ALLOWED_TEST_MANAGER_IDS on the backend — only approved test manager accounts can be configured.',
  y
);
y = imageBox(
  'img/image4.png',
  'Figure 4: Settings page showing Manager Customer ID configuration and Developer Token set to Test Access.',
  y
);

// ── Screenshot 5 (new page) ───────────────────────────────────────────────────
doc.addPage();
brand();

y = 60;
y = sectionLabel(5, y);
y = sectionTitle('Accounts — Create Test Client Account', y);
y = bodyText(
  'The Accounts page allows users to create a new Google Ads client account under the configured ' +
  'test manager account via CustomerService.CreateCustomerClient. The form requires an Account Name, ' +
  'Currency Code, and Timezone. The right panel shows the API method, operation type, and confirms ' +
  'the Manager Customer ID (4162140009) in TEST mode. Recent Account Creation Logs show past ' +
  'CustomerService.CreateCustomerClient calls with created account IDs and timestamps.',
  y
);
y = callout(
  'All accounts are created as TEST accounts with no billing setup and cannot serve real ads. Audit logs record every CreateCustomerClient call with the created account ID.',
  y
);
y = imageBox(
  'img/image5.png',
  'Figure 5: Create Test Client Account page showing CustomerService.CreateCustomerClient form, Manager ID 4162140009 in TEST mode, and recent account creation logs.',
  y
);

// ── Screenshot 6 (new page) ───────────────────────────────────────────────────
doc.addPage();
brand();

y = 60;
y = sectionLabel(6, y);
y = sectionTitle('Create Campaign — Demand Gen Video Campaign (Step 1 of 7)', y);
y = bodyText(
  'The Create Campaign page uses a 7-step wizard exclusively for Demand Gen video campaigns ' +
  '(DEMAND_GEN channel type only). Step 1 collects Campaign Basics: MCC Manager ID, Customer ID, ' +
  'Campaign Name, Daily Budget, Target CPC, and Start/End dates. The channel type is fixed to ' +
  'DEMAND_GEN and campaigns are created paused by default, preventing any accidental ad spend ' +
  'in test mode.',
  y
);
y = callout(
  'Campaign type is restricted to DEMAND_GEN only. All campaigns are created with default status PAUSED — no ads run automatically in test mode.',
  y
);
y = imageBox(
  'img/image6.png',
  'Figure 6: Create Demand Gen Video Campaign wizard — Step 1 of 7 (Campaign Basics) showing MCC Manager ID, Customer ID, budget, Target CPC, and date fields. Channel type locked to DEMAND_GEN, default status PAUSED.',
  y
);

// ── Screenshot 7 (new page) ───────────────────────────────────────────────────
doc.addPage();
brand();

y = 60;
y = sectionLabel(7, y);
y = sectionTitle('Manage Campaigns — Campaign Management', y);
y = bodyText(
  'The Manage Campaigns page lists all campaign records stored in MongoDB for the selected ' +
  'customer account (Daiki test acc api - 4823788013). Each record shows the Campaign ID, ' +
  'type (DEMAND_GEN), budget, status, and creation date. Both campaigns shown are in PAUSED ' +
  'status confirming no active ad spend. Users can view Details, Edit, or Remove campaigns. ' +
  'Filters allow searching by customer account, name, ID, or resource name.',
  y
);
y = callout(
  'All campaigns show PAUSED status — no live ad serving occurs in test mode. Campaign IDs (23893295782, 23888038533) are real Google Ads test account campaign IDs.',
  y
);
y = imageBox(
  'img/image8.png',
  'Figure 7: Campaign Management page showing two DEMAND_GEN campaigns in PAUSED status under test customer account 4823788013, with Details, Edit, and Remove actions.',
  y
);

// ── Screenshot 8 (new page) ───────────────────────────────────────────────────
doc.addPage();
brand();

y = 60;
y = sectionLabel(8, y);
y = sectionTitle('Reports — GAQL Query Results', y);
y = bodyText(
  'After running a Campaign Performance query, the Reports page displays live results from ' +
  'GoogleAdsService.SearchStream. The query is executed against the selected customer account ' +
  '(Dark test acc api - 4823788013) under manager account Software Test MCC (7646991131). ' +
  'Results show real campaign data including campaign IDs, names, status, impressions, clicks, ' +
  'cost_micros, CTR, and average CPC — confirming the reporting capability is fully functional.',
  y
);
y = callout(
  'Live GAQL query results from GoogleAdsService.SearchStream confirm real reporting capability against test customer account 4823788013.',
  y
);
y = imageBox(
  'img/image7.png',
  'Figure 8: Reports page showing live GAQL Campaign Performance query results for test customer account 4823788013 under manager 7646991131.',
  y
);

// ── Screenshot 9 (new page) ───────────────────────────────────────────────────
doc.addPage();
brand();

y = 60;
y = sectionLabel(9, y);
y = sectionTitle('API Logs — Full Audit Log', y);
y = bodyText(
  'The API Logs page provides a full audit log of every Google Ads API call made by the application. ' +
  'Each entry records the Action, HTTP Status, Service, Customer ID, and Timestamp. The log shows ' +
  '133 total entries across 7 pages, all returning status 200. Entries include LIST_ACCOUNTS calls ' +
  'to CustomerService throughout June 2026, and a CREATE_ACCOUNT call on June 1 that created ' +
  'customer account 6062113784 — confirming real API activity is logged with full traceability.',
  y
);
y = callout(
  '133 logged API calls all returning status 200 — every action is recorded with service name, customer ID, and timestamp for full audit traceability.',
  y
);
y = imageBox(
  'img/image9.png',
  'Figure 9: API Logs page showing 133 total logged API calls — LIST_ACCOUNTS and CREATE_ACCOUNT actions via CustomerService, all status 200, with timestamps from June 1–2, 2026.',
  y
);

// ── Screenshot 10 (new page) ──────────────────────────────────────────────────
doc.addPage();
brand();

y = 60;
y = sectionLabel(10, y);
y = sectionTitle('Compliance Demo — Basic Access Checklist', y);
y = bodyText(
  'The Compliance Demo page provides a dedicated view of all Google Ads API Basic Access ' +
  'requirements and their current status. Each item in the checklist is marked PASS, covering: ' +
  'OAuth Login (Google), Account & Manager Account Setup, Campaign Creation, Campaign Management, ' +
  'Reporting, Keyword Planning Services, User Confirmation Before Mutations, API Request Logging, ' +
  'and Test Mode Guard. The page confirms the application uses a test developer token, all API ' +
  'calls are made only to Google Ads test accounts, and mutations require explicit user confirmation.',
  y
);
y = callout(
  'All Basic Access compliance requirements show PASS. The Test Mode Guard confirms ALLOWED_TEST_MANAGER_IDS is enforced on every API route.',
  y
);
y = imageBox(
  'img/image10.png',
  'Figure 10: Compliance Demo page showing all Google Ads API Basic Access checklist items passing — OAuth, account management, campaigns, reporting, keyword planning, audit logging, and test mode enforcement.',
  y
);

footer();
doc.end();

console.log('PDF created: screenshots-appendix.pdf');
