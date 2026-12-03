/**
 * RSVP backend for the wedding site. Paste into the guest-list Google Sheet:
 * Extensions > Apps Script. Setup steps are in README.md ("Connect the Google Sheet").
 *
 * Sheet tab "Guests", row 1 headers (any order, extra columns are fine):
 *   ID | Name | Attending | Night Before | Dietary | Message, plus optional Nickname and Updated At.
 *   Custom answers use their configured column headers. Everyone RSVPs for themselves (no Party grouping).
 * A "Log" tab is created automatically and gets one row per submission (full history).
 *
 * Script property SECRET must match GOOGLE_SCRIPT_SECRET on Vercel.
 */

const FIELD_TO_HEADER = {
  id: 'ID',
  name: 'Name',
  nickname: 'Nickname',
  attending: 'Attending',
  nightBefore: 'Night Before',
  dietary: 'Dietary',
  message: 'Message',
  updatedAt: 'Updated At',
  extraAnswers: 'Additional RSVP Answers',
};

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ error: 'bad request' });
  }
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret || body.secret !== secret) return json_({ error: 'unauthorized' });

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = SpreadsheetApp.getActive().getSheetByName('Guests');
    if (!sheet) return json_({ error: 'no Guests tab' });
    if (body.action === 'list') return json_({ guests: readGuests_(sheet) });
    if (body.action === 'saveWithQuestions') {
      if (columns_(sheet).extraAnswers === undefined) {
        const last = sheet.getLastColumn();
        if (last === sheet.getMaxColumns()) sheet.insertColumnAfter(last);
        sheet.getRange(1, last + 1).setValue(FIELD_TO_HEADER.extraAnswers);
      }
      return json_(save_(sheet, body.updates || []));
    }
    if (body.action === 'save') return json_(save_(sheet, body.updates || []));
    return json_({ error: 'unknown action' });
  } finally {
    lock.releaseLock();
  }
}

function columns_(sheet) {
  // Match headers loosely (case, extra or non-breaking spaces) so a small edit in the Sheet doesn't take RSVPs down.
  const norm = (s) => String(s).replace(/\s+/g, ' ').trim().toLowerCase();
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(norm);
  const cols = {};
  Object.keys(FIELD_TO_HEADER).forEach(function (field) {
    const i = headers.indexOf(norm(FIELD_TO_HEADER[field]));
    if (i === -1 && (field === 'nickname' || field === 'updatedAt' || field === 'extraAnswers')) return;
    if (i === -1) throw new Error('Missing column: ' + FIELD_TO_HEADER[field]);
    cols[field] = i;
  });
  return cols;
}

function readGuests_(sheet) {
  const cols = columns_(sheet);
  const rows = sheet.getDataRange().getValues().slice(1);
  let added = false;
  const guests = rows
    .map(function (row, r) {
      if (!String(row[cols.name]).trim()) return null;
      // Give new rows an ID automatically so you can just type names into the sheet.
      if (!String(row[cols.id]).trim()) {
        row[cols.id] = 'G' + Utilities.getUuid().slice(0, 6);
        sheet.getRange(r + 2, cols.id + 1).setValue(row[cols.id]);
        added = true;
      }
      const g = {};
      Object.keys(cols).forEach(function (f) {
        g[f] = String(row[cols[f]]);
      });
      return g;
    })
    .filter(Boolean);
  if (added) SpreadsheetApp.flush();
  return guests;
}

// Stops guest-typed text like "=HYPERLINK(...)" from becoming a formula.
function safe_(v) {
  const s = String(v == null ? '' : v);
  return /^\s*[=+\-@]/.test(s) ? "'" + s : s;
}

function writeAnswerCells_(sheet, row, entries) {
  const norm = (s) => String(s).replace(/\s+/g, ' ').trim().toLowerCase();
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(norm);
  const reserved = new Set(Object.values(FIELD_TO_HEADER).map(norm).concat(
    ['timestamp', 'party', 'side', 'role', 'room', 'relationship']
  ));
  for (const entry of entries) {
    if (!entry || typeof entry.column !== 'string' || !Array.isArray(entry.answers)) continue;
    const name = entry.column.trim();
    const key = norm(name);
    if (!key || /^[=+\-@]/.test(name) || reserved.has(key)) continue;
    reserved.add(key);
    let column = headers.indexOf(key) + 1;
    if (!column) {
      const last = sheet.getLastColumn();
      if (last === sheet.getMaxColumns()) sheet.insertColumnAfter(last);
      column = last + 1;
      sheet.getRange(1, column).setValue(name);
    }
    sheet.getRange(row, column).setValue(safe_(entry.answers.join(', ')));
  }
}

function save_(sheet, updates) {
  const cols = columns_(sheet);
  const values = sheet.getDataRange().getValues();
  const now = new Date();
  const ss = SpreadsheetApp.getActive();
  let logSheet = ss.getSheetByName('Log');
  if (!logSheet) {
    logSheet = ss.insertSheet('Log');
    logSheet.appendRow(['Timestamp', 'ID', 'Name', 'Attending', 'Night Before', 'Dietary', 'Message']);
  }

  updates.forEach(function (u) {
    for (let r = 1; r < values.length; r++) {
      if (String(values[r][cols.id]) !== String(u.id)) continue;
      const rowNum = r + 1;
      sheet.getRange(rowNum, cols.attending + 1).setValue(safe_(u.attending));
      sheet.getRange(rowNum, cols.nightBefore + 1).setValue(safe_(u.nightBefore));
      sheet.getRange(rowNum, cols.dietary + 1).setValue(safe_(u.dietary));
      sheet.getRange(rowNum, cols.message + 1).setValue(safe_(u.message));
      if (cols.updatedAt !== undefined) sheet.getRange(rowNum, cols.updatedAt + 1).setValue(now);
      const entries = typeof u.extraAnswers === 'string' ? JSON.parse(u.extraAnswers) : [];
      writeAnswerCells_(sheet, rowNum, entries);
      if (cols.extraAnswers !== undefined && typeof u.extraAnswers === 'string') {
        sheet.getRange(rowNum, cols.extraAnswers + 1).setValue(u.extraAnswers);
      }
      logSheet.appendRow([now, safe_(u.id), safe_(values[r][cols.name]), safe_(u.attending),
        safe_(u.nightBefore), safe_(u.dietary), safe_(u.message)]);
      writeAnswerCells_(logSheet, logSheet.getLastRow(), entries);
      break;
    }
  });
  return { ok: true };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
