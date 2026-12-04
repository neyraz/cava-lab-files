/**
 * Cava Lab files — Google Apps Script bridge
 * ------------------------------------------------------------
 * This small script lives in YOUR Google account (script.google.com).
 * The Cava Lab files app calls it when you press "Refresh", and the
 * script reads the spreadsheets in the LAB FILES folder for you.
 *
 * BEFORE DEPLOYING, fill in the two lines below:
 *   FOLDER_ID : the ID of the "LAB FILES" Drive folder
 *               (the long code after /folders/ in the folder's web address)
 *   SECRET    : a password you invent. You will type the same password
 *               into the app's Settings. Anyone without it gets nothing.
 *
 * Do NOT upload a filled-in copy of this file to a public GitHub repo.
 */

const FOLDER_ID = 'PASTE_FOLDER_ID_HERE';
const SECRET    = 'PASTE_YOUR_OWN_PASSWORD_HERE';

// File types the app understands
const MIME_SHEET = 'application/vnd.google-apps.spreadsheet';
const MIME_XLSX  = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const MIME_CSV   = 'text/csv';

/** Entry point: the app calls  <web-app-url>?action=...&key=... */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (!SECRET || SECRET.indexOf('PASTE_') === 0) return json_({ error: 'The bridge is not set up yet: fill in SECRET in Code.gs and deploy again.' });
  if (p.key !== SECRET) return json_({ error: 'Wrong password (secret key).' });
  try {
    if (p.action === 'list') return json_(listFiles_());
    if (p.action === 'file') return json_(readFile_(p.id));
    return json_({ ok: true, app: 'Cava Lab files bridge', version: 1 });
  } catch (err) {
    return json_({ error: String(err && err.message || err) });
  }
}

/** List every spreadsheet in the folder and its subfolders. */
function listFiles_() {
  const root = DriveApp.getFolderById(FOLDER_ID);
  const out = [];
  walk_(root, '', out);
  // remember which IDs belong to the folder, so readFile_ only reads those
  CacheService.getScriptCache().put('allowed', JSON.stringify(out.map(f => f.id)), 21600);
  return { ok: true, folder: root.getName(), generated: new Date().toISOString(), files: out };
}

function walk_(folder, path, out) {
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    const mime = f.getMimeType();
    if (mime !== MIME_SHEET && mime !== MIME_XLSX && mime !== MIME_CSV) continue;
    out.push({
      id: f.getId(),
      name: f.getName(),
      mime: mime,
      kind: mime === MIME_SHEET ? 'gsheet' : (mime === MIME_XLSX ? 'xlsx' : 'csv'),
      path: path,
      modified: f.getLastUpdated().toISOString(),
      size: f.getSize(),
      owner: safe_(() => f.getOwner().getEmail(), ''),
      url: f.getUrl()
    });
  }
  const subs = folder.getFolders();
  while (subs.hasNext()) {
    const s = subs.next();
    walk_(s, path ? path + ' / ' + s.getName() : s.getName(), out);
  }
}

/** Read one file. Google Sheets come back as tables; Excel/CSV as raw content. */
function readFile_(id) {
  if (!id) throw new Error('No file id given.');
  let allowed = CacheService.getScriptCache().get('allowed');
  if (!allowed) { listFiles_(); allowed = CacheService.getScriptCache().get('allowed'); }
  if (JSON.parse(allowed).indexOf(id) < 0) throw new Error('That file is not in the LAB FILES folder.');

  const file = DriveApp.getFileById(id);
  const mime = file.getMimeType();
  const base = { ok: true, id: id, name: file.getName(), modified: file.getLastUpdated().toISOString() };

  if (mime === MIME_SHEET) {
    const ss = SpreadsheetApp.openById(id);
    base.kind = 'gsheet';
    base.tabs = ss.getSheets().map(sh => {
      const lr = sh.getLastRow(), lc = sh.getLastColumn();
      const rows = (lr > 0 && lc > 0) ? sh.getRange(1, 1, lr, lc).getDisplayValues() : [];
      return { name: sh.getName(), gid: sh.getSheetId(), hidden: sh.isSheetHidden(), rows: trim_(rows) };
    });
    return base;
  }
  if (mime === MIME_XLSX) {
    base.kind = 'xlsx';
    base.b64 = Utilities.base64Encode(file.getBlob().getBytes());
    return base;
  }
  if (mime === MIME_CSV) {
    base.kind = 'csv';
    base.text = file.getBlob().getDataAsString();
    return base;
  }
  throw new Error('Unsupported file type: ' + mime);
}

/** Remove empty rows/columns at the end, to keep the download small. */
function trim_(rows) {
  let lastRow = -1, lastCol = -1;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = row.length - 1; c >= 0; c--) {
      if (row[c] !== '') { lastRow = r; if (c > lastCol) lastCol = c; break; }
    }
  }
  const out = [];
  for (let r = 0; r <= lastRow; r++) out.push(rows[r].slice(0, lastCol + 1));
  return out;
}

function safe_(fn, fallback) { try { return fn(); } catch (e) { return fallback; } }

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Optional: run this once from the editor (Run ▶) to grant permissions and test. */
function testBridge() {
  const list = listFiles_();
  Logger.log('Found ' + list.files.length + ' spreadsheets in "' + list.folder + '"');
  list.files.forEach(f => Logger.log(f.kind + '  ' + (f.path ? f.path + ' / ' : '') + f.name));
}
