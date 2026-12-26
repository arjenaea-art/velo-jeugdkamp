/**
 * Opslag voor de VELO kamp-app.
 * Draait als web-app in het Google-account van de beheerder. Alle gegevens staan in
 * één spreadsheet in diens Drive. Zonder teamcode geeft het script niets terug.
 *
 * Eén keer uitvoeren: start()  -> maakt de spreadsheet en de teamcode.
 */
var PAD = /^(taken|opmerkingen|aanmeldingen|momenten|config|meta)\/[A-Za-z0-9_-]{1,64}$/;

function start() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('SHEET')) { Logger.log('Bestaat al: https://docs.google.com/spreadsheets/d/' + p.getProperty('SHEET')); return; }
  var ss = SpreadsheetApp.create('VELO kamp-app opslag');
  var data = ss.getSheets()[0].setName('Data');
  data.getRange('A:B').setNumberFormat('@');
  data.getRange('A1:B1').setValues([['pad', 'inhoud']]).setFontWeight('bold');
  data.setFrozenRows(1);
  var ins = ss.insertSheet('Instellingen');
  ins.getRange('A1:B3').setNumberFormat('@').setValues([
    ['Teamcode', nieuweCode_()],
    ['ID aanmeldspreadsheet', ''],
    ['Tabblad aanmeldingen', 'Formulierreacties 1']]);
  ins.getRange('A5').setValue('Teamcode wijzigen? Pas B1 aan. Iedereen moet dan opnieuw inloggen.');
  p.setProperty('SHEET', ss.getId());
  Logger.log('Klaar: ' + ss.getUrl());
}

function nieuweCode_() {
  var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', uit = '';
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid());
  for (var i = 0; i < 12; i++) uit += (i && i % 4 === 0 ? '-' : '') + abc.charAt((b[i] + 256) % 32);
  return uit;
}

function doGet() { return ContentService.createTextOutput('De opslag van de VELO kamp-app draait.'); }

function doPost(e) {
  var uit;
  try { uit = verwerk_(JSON.parse(e.postData.contents)); }
  catch (f) { console.error(f); uit = { fout: 'unavailable' }; }
  return ContentService.createTextOutput(JSON.stringify(uit)).setMimeType(ContentService.MimeType.JSON);
}

function verwerk_(v) {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET');
  if (!id) return { fout: 'niet_ingesteld' };
  var ss = SpreadsheetApp.openById(id);
  var ins = ss.getSheetByName('Instellingen').getRange('B1:B3').getValues().map(function (r) { return String(r[0]).trim(); });
  if (!ins[0] || schoon_(v.code) !== schoon_(ins[0])) { Utilities.sleep(800); return { fout: 'code' }; }
  var blad = ss.getSheetByName('Data');
  if (v.actie === 'schrijf') {
    var fout = metSlot_(function () { return schrijf_(blad, v.ops); });
    if (fout) return { fout: fout };
  } else haalAanmeldingen_(blad, ins[1], ins[2]);
  var rijen = lees_(blad), stand = vinger_(rijen);
  return v.stand === stand ? { stand: stand, gelijk: true } : { stand: stand, docs: rijen };
}

function schoon_(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function lees_(blad) {
  var n = blad.getLastRow();
  return n < 2 ? [] : blad.getRange(2, 1, n - 1, 2).getValues().filter(function (r) { return r[0]; });
}
function vinger_(rijen) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(rijen), Utilities.Charset.UTF_8)); }
function metSlot_(f) {
  var slot = LockService.getScriptLock();
  slot.waitLock(20000);
  try { var r = f(); SpreadsheetApp.flush(); return r; } finally { slot.releaseLock(); }
}

/** ops: [{op:'set'|'update'|'delete', pad, data}]. Alles of niets. */
function schrijf_(blad, ops) {
  if (!Array.isArray(ops) || !ops.length || ops.length > 50) return 'invalid_argument';
  var n = blad.getLastRow(), pad = n < 2 ? [] : blad.getRange(2, 1, n - 1, 2).getValues(), plek = {}, nieuw = {};
  pad.forEach(function (r, i) { if (r[0]) plek[r[0]] = i; });
  for (var i = 0; i < ops.length; i++) {
    var o = ops[i], p = o && o.pad;
    if (typeof p !== 'string' || !PAD.test(p)) return 'invalid_argument';
    if (o.op === 'delete') { nieuw[p] = null; continue; }
    if (!o.data || typeof o.data !== 'object' || Array.isArray(o.data)) return 'invalid_argument';
    var oud = p in nieuw ? nieuw[p] : p in plek ? JSON.parse(pad[plek[p]][1]) : null;
    if (o.op === 'set') nieuw[p] = o.data;
    else if (o.op === 'update' && oud) nieuw[p] = voegSamen_(oud, o.data);
    else return 'invalid_argument';
    if (JSON.stringify(nieuw[p]).length > 20000) return 'invalid_argument';
  }
  var weg = [];
  Object.keys(nieuw).forEach(function (p) {
    if (nieuw[p] === null) { if (p in plek) weg.push(plek[p] + 2); return; }
    var r = [[p, JSON.stringify(nieuw[p])]];
    blad.getRange(p in plek ? plek[p] + 2 : blad.getLastRow() + 1, 1, 1, 2).setNumberFormat('@').setValues(r);
  });
  weg.sort(function (a, b) { return b - a; }).forEach(function (r) { blad.deleteRow(r); });
  return null;
}
function voegSamen_(a, b) {
  Object.keys(b).forEach(function (k) {
    if (k === '__proto__') return;
    var o = b[k];
    if (o && typeof o === 'object' && !Array.isArray(o)) a[k] = voegSamen_(a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? a[k] : {}, o);
    else a[k] = o;
  });
  return a;
}

/** Nieuwe inschrijvingen overnemen, hooguit eens per 5 minuten. Leest alleen tijdstempel en naam (kolom A t/m C). */
function haalAanmeldingen_(blad, bron, tab) {
  if (!bron) return;
  var c = CacheService.getScriptCache();
  if (c.get('sync')) return;
  c.put('sync', '1', 300);
  try {
    var ss = SpreadsheetApp.openById(bron), s = ss.getSheetByName(tab || 'Formulierreacties 1'), n = s.getLastRow();
    var rijen = n < 2 ? [] : s.getRange(2, 1, n - 1, 3).getValues(), tz = ss.getSpreadsheetTimeZone();
    metSlot_(function () {
      var er = {}, ops = [];
      lees_(blad).forEach(function (r) { er[r[0]] = 1; });
      rijen.forEach(function (r) {
        if (!(r[0] instanceof Date) || !r[1]) return;
        var op = Utilities.formatDate(r[0], tz, "yyyy-MM-dd'T'HH:mm:ss"), p = 'aanmeldingen/k' + op.replace(/\D/g, '');
        if (!er[p]) { er[p] = 1; ops.push({ op: 'set', pad: p, data: { voornaam: String(r[1]).trim(), achternaam: String(r[2] || '').trim(), op: op, betaald: false } }); }
      });
      ops = ops.slice(0, 49);
      ops.push({ op: 'set', pad: 'meta/sync', data: { laatste: new Date().toISOString(), door: 'google' } });
      return schrijf_(blad, ops);
    });
  } catch (f) { console.error('aanmeldingen: ' + f); }
}
