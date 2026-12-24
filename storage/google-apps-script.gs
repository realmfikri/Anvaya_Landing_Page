/**
 * Anvaya: saves each pilot request as a row in a Google Sheet and emails the
 * sheet's owner. Free, and it takes about five minutes to set up.
 *
 * 1. Sign in to the Google account that should get the emails. Open sheets.new.
 * 2. Extensions > Apps Script. Delete the sample code, paste this file, save.
 * 3. Deploy > New deployment > Web app.
 *      Execute as: Me
 *      Who has access: Anyone
 *    Deploy, allow access, and copy the Web app URL (it ends in /exec).
 *    Treat the URL like a password: anyone who has it can add rows.
 * 4. Cloudflare > Workers & Pages > this project > Settings > Variables and
 *    Secrets. Add a secret named SHEET_WEBHOOK_URL with that URL as its value.
 * 5. Deploy the site again so it picks up the secret, then send one test request.
 *
 * If you change this file later: Deploy > Manage deployments > edit > New version.
 * To email someone else as well, put addresses in ALSO_NOTIFY in your copy of the
 * script. Do not commit them: the code repository is public.
 */
var ALSO_NOTIFY = '';   // for example 'one@company.com,two@company.com'

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var data = JSON.parse(e.postData.contents);
    var headers = ['submittedAt', 'name', 'email', 'company', 'phone', 'team', 'area', 'message', 'page', 'ip', 'workplace', 'role', 'next'];
    if (sheet.getLastRow() === 0) sheet.appendRow(headers);
    sheet.appendRow(headers.map(function (h) { return plain(data[h]); }));
    try { notify(data); } catch (mailError) { console.error(mailError); }   // the row is saved either way
    return answer({ ok: true });
  } catch (err) {
    return answer({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Text typed into the form must never run as a spreadsheet formula.
function plain(v) {
  v = String(v == null ? '' : v);
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}

function notify(d) {
  var to = [Session.getEffectiveUser().getEmail(), ALSO_NOTIFY].filter(String).join(',');
  var lines = [['Name', d.name], ['Email', d.email], ['Company', d.company], ['Works at', d.workplace], ['Role to test', d.role], ['Wants next', d.next], ['Sent', d.submittedAt]];
  MailApp.sendEmail({
    to: to,
    replyTo: d.email,
    subject: 'New pilot request: ' + String(d.role).slice(0, 80) + ', ' + String(d.company).slice(0, 80),
    body: lines.filter(function (l) { return l[1]; }).map(function (l) { return l[0] + ': ' + l[1]; }).join('\n') + '\n\nReply to this email to answer them. All requests: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  });
}

function answer(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
