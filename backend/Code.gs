/**
 * Opslag voor de VELO kamp-app.
 * Draait als web-app in het Google-account van de beheerder. Alle gegevens staan in
 * één spreadsheet in diens Drive. Zonder teamcode geeft het script niets terug.
 *
 * Eén keer uitvoeren: start()  -> maakt de spreadsheet en de teamcode, en zet de meldingen klaar.
 * Nog een keer uitvoeren kan geen kwaad: bestaande gegevens blijven staan.
 */
var PAD = /^(taken|opmerkingen|aanmeldingen|momenten|config|meta)\/[A-Za-z0-9_-]{1,64}$/;

function start() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('SHEET')) { meldingenKlaarzetten_(p); Logger.log('Klaar. De meldingen staan aan.'); return; }
  var ss = SpreadsheetApp.create('VELO kamp-app opslag');
  var data = ss.getSheets()[0].setName('Data');
  data.getRange('A:B').setNumberFormat('@');
  data.getRange('A1:B1').setValues([['pad', 'inhoud']]).setFontWeight('bold');
  data.setFrozenRows(1);
  var ins = ss.insertSheet('Instellingen');
  ins.getRange('A1:B4').setNumberFormat('@').setValues([
    ['Teamcode', nieuweCode_()],
    ['ID aanmeldspreadsheet', ''],
    ['Tabblad aanmeldingen', 'Formulierreacties 1'],
    ['Meldingen voor alle taken (namen, met komma)', '']]);
  ins.getRange('A5').setValue('Teamcode wijzigen? Pas B1 aan. Iedereen moet dan opnieuw inloggen.');
  p.setProperty('SHEET', ss.getId());
  meldingenKlaarzetten_(p);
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
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('SHEET'), push = props.getProperty('VAPID_PUB') || '';
  if (!id) return { fout: 'niet_ingesteld' };
  var ss = SpreadsheetApp.openById(id);
  var ins = ss.getSheetByName('Instellingen').getRange('B1:B3').getValues().map(function (r) { return String(r[0]).trim(); });
  if (!ins[0] || schoon_(v.code) !== schoon_(ins[0])) { Utilities.sleep(800); return { fout: 'code' }; }
  var blad = ss.getSheetByName('Data');
  if (/^meld_/.test(v.actie)) return melding_(ss, blad, v, ins[0]);
  if (v.actie === 'schrijf') {
    var fout = metSlot_(function () { return schrijf_(blad, v.ops); });
    if (fout) return { fout: fout };
  } else haalAanmeldingen_(blad, ins[1], ins[2]);
  var rijen = lees_(blad), stand = vinger_(rijen);
  return v.stand === stand ? { stand: stand, gelijk: true, push: push } : { stand: stand, docs: rijen, push: push };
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

/* ================= meldingen op de telefoon =================
 * Elke dag rond 17:15 kijkt stuurMeldingen() wie over 3 dagen of morgen een deadline heeft.
 * Er gaat alleen een leeg seintje via Google, Apple of Mozilla. De app haalt daarna zelf met
 * de teamcode op wat er te melden is, dus namen en taken gaan niet via die bedrijven.
 * Iedereen krijgt zijn eigen taken en die van Iedereen. Wie in Instellingen B4 staat, krijgt alle taken. */
var DAGEN = [1, 3];
var PUSHDIENST = /^https:\/\/(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\/[^\s]{10,900}$/;

function meldingenKlaarzetten_(p) {
  var ss = SpreadsheetApp.openById(p.getProperty('SHEET'));
  if (!ss.getSheetByName('Meldingen')) {
    var b = ss.insertSheet('Meldingen');
    b.getRange('A:D').setNumberFormat('@');
    b.getRange('A1:D1').setValues([['telefoon', 'naam', 'code', 'sinds']]).setFontWeight('bold');
  }
  if (!p.getProperty('VAPID_D')) {
    var c = kromme_(), d = c.mod(getal_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid())), c.n - BigInt(1)) + BigInt(1), q = c.maal(d);
    p.setProperty('VAPID_D', hex_(d));
    p.setProperty('VAPID_PUB', b64_([4].concat(bytes_(hex_(q[0])), bytes_(hex_(q[1])))));
  }
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'stuurMeldingen') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('stuurMeldingen').timeBased().everyDays(1).atHour(17).nearMinute(15).inTimezone('Europe/Amsterdam').create();
}

function melding_(ss, blad, v, code) {
  var m = ss.getSheetByName('Meldingen'), ep = String(v.endpoint || ''), props = PropertiesService.getScriptProperties();
  if (!m || !props.getProperty('VAPID_PUB')) return { fout: 'niet_ingesteld' };
  if (!PUSHDIENST.test(ep)) return { fout: 'invalid_argument' };
  var c = CacheService.getScriptCache(), k = 'proef' + vinger_(ep);
  if (v.actie === 'meld_aan') {
    var naam = String(v.naam || '').trim().replace(/^[=+@-]+/, '').slice(0, 30);
    if (!naam) return { fout: 'invalid_argument' };
    return metSlot_(function () {
      var rij = zoekTelefoon_(m, ep), n = m.getLastRow();
      if (!rij && n > 150) return { fout: 'invalid_argument' };
      m.getRange(rij || n + 1, 1, 1, 4).setNumberFormat('@').setValues([[ep, naam, vinger_(schoon_(code)), vandaag_()]]);
      return { ok: true, alles: alles_(ss, naam) };
    });
  }
  if (v.actie === 'meld_uit') return metSlot_(function () { var r = zoekTelefoon_(m, ep); if (r) m.deleteRow(r); return { ok: true }; });
  var rij = zoekTelefoon_(m, ep);
  if (!rij) return { fout: 'not_found' };
  if (v.actie === 'meld_proef') { c.put(k, '1', 180); return { ok: true, status: stuur_(ep, props, {}) }; }
  if (v.actie === 'meld_haal') {
    var wie = String(m.getRange(rij, 2, 1, 1).getValues()[0][0]), dag = vandaag_(), alles = alles_(ss, wie);
    if (c.get(k)) { c.remove(k); return { soort: 'proef', naam: wie, dag: dag, alles: alles }; }
    return { soort: 'taken', naam: wie, dag: dag, alles: alles, taken: taken_(lees_(blad), wie, dag, alles) };
  }
  return { fout: 'invalid_argument' };
}

/** Wordt elke dag door de timer gestart. */
function stuurMeldingen() {
  var props = PropertiesService.getScriptProperties(), ss = SpreadsheetApp.openById(props.getProperty('SHEET'));
  var m = ss.getSheetByName('Meldingen'), n = m.getLastRow(), dag = vandaag_(), jwt = {}, weg = [];
  if (n < 2) return;
  var code = vinger_(schoon_(ss.getSheetByName('Instellingen').getRange('B1:B1').getValues()[0][0])), rijen = lees_(ss.getSheetByName('Data'));
  m.getRange(2, 1, n - 1, 3).getValues().forEach(function (r) {
    if (!r[0]) return;
    if (r[2] !== code) { weg.push(r[0]); return; }
    if (!taken_(rijen, r[1], dag, alles_(ss, r[1])).length) return;
    try { var s = stuur_(r[0], props, jwt); if (s === 404 || s === 410) weg.push(r[0]); else if (s >= 300) console.error('melding: status ' + s); }
    catch (f) { console.error('melding: ' + f); }
  });
  if (weg.length) metSlot_(function () { weg.forEach(function (ep) { var r = zoekTelefoon_(m, ep); if (r) m.deleteRow(r); }); });
}

function zoekTelefoon_(m, ep) {
  var n = m.getLastRow(), v = n < 2 ? [] : m.getRange(2, 1, n - 1, 1).getValues();
  for (var i = 0; i < v.length; i++) if (v[i][0] === ep) return i + 2;
  return 0;
}
function vandaag_() { return Utilities.formatDate(new Date(), 'Europe/Amsterdam', 'yyyy-MM-dd'); }
function alles_(ss, naam) {
  return String(ss.getSheetByName('Instellingen').getRange('B4:B4').getValues()[0][0]).toLowerCase().split(',').some(function (x) { return x.trim() && x.trim() === String(naam).toLowerCase(); });
}
function taken_(rijen, naam, dag, alles) {
  var uit = [], nu = Date.parse(dag + 'T00:00:00Z');
  rijen.forEach(function (r) {
    if (String(r[0]).indexOf('taken/') !== 0) return;
    var t; try { t = JSON.parse(r[1]); } catch (f) { return; }
    if (t.status === 'klaar' || !/^20\d\d-\d\d-\d\d$/.test(t.deadline || '')) return;
    var w = t.wie || {}, wie = Object.keys(w).filter(function (x) { return w[x] === true; }), eigen = w[naam] === true, samen = w.Iedereen === true;
    if (!eigen && !samen && !alles) return;
    var over = Math.round((Date.parse(t.deadline + 'T00:00:00Z') - nu) / 864e5);
    if (DAGEN.indexOf(over) >= 0) uit.push({ id: String(r[0]).slice(6), titel: String(t.titel || 'Taak').slice(0, 120), over: over, van: eigen ? 'eigen' : samen ? 'samen' : wie.length ? 'ander' : 'niemand', wie: wie.slice(0, 12) });
  });
  return uit.sort(function (a, b) { return a.over - b.over || (b.van === 'eigen') - (a.van === 'eigen'); });
}

/* ---------- seintje versturen: Web Push met een ondertekend bewijs (VAPID, ES256) ---------- */
function stuur_(ep, props, jwt) {
  var aud = /^https:\/\/[^\/]+/.exec(ep)[0], pub = props.getProperty('VAPID_PUB');
  if (!jwt[aud]) {
    var t = b64_(tekst_('{"typ":"JWT","alg":"ES256"}')) + '.' + b64_(tekst_(JSON.stringify({ aud: aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://arjenaea-art.github.io/velo-jeugdkamp/' })));
    jwt[aud] = t + '.' + b64_(teken_(t, BigInt('0x' + props.getProperty('VAPID_D'))));
  }
  return UrlFetchApp.fetch(ep, { method: 'post', payload: '', muteHttpExceptions: true, headers: { Authorization: 'vapid t=' + jwt[aud] + ', k=' + pub, TTL: '43200', Urgency: 'high' } }).getResponseCode();
}
function teken_(t, d) {
  var c = kromme_(), nul = BigInt(0), z = getal_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8));
  for (;;) {
    var k = c.mod(getal_(Utilities.computeHmacSha256Signature(t + Utilities.getUuid() + Utilities.getUuid(), hex_(d))), c.n);
    if (k === nul) continue;
    var r = c.mod(c.maal(k)[0], c.n), s = c.mod(c.inv(k, c.n) * (z + r * d), c.n);
    if (r !== nul && s !== nul) return bytes_(hex_(r)).concat(bytes_(hex_(s)));
  }
}
/** Rekenen op de kromme P-256, in Jacobi-coördinaten. */
function kromme_() {
  var B = BigInt, p = B('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), n = B('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
  var gx = B('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), gy = B('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5');
  var o = B(0), e = B(1), b2 = B(2), b3 = B(3), b4 = B(4), b8 = B(8);
  function mod(a, m) { var r = a % m; return r < o ? r + m : r; }
  function inv(a, m) { var r0 = m, r1 = mod(a, m), t0 = o, t1 = e; while (r1 !== o) { var q = r0 / r1, h = r0 - q * r1; r0 = r1; r1 = h; h = t0 - q * t1; t0 = t1; t1 = h; } return mod(t0, m); }
  function dubbel(a) {
    if (a[2] === o || a[1] === o) return [e, e, o];
    var y2 = mod(a[1] * a[1], p), s = mod(b4 * a[0] * y2, p), z2 = mod(a[2] * a[2], p), m = mod(b3 * (a[0] - z2) * (a[0] + z2), p), x = mod(m * m - b2 * s, p);
    return [x, mod(m * (s - x) - b8 * y2 * y2, p), mod(b2 * a[1] * a[2], p)];
  }
  function plusG(a) {
    if (a[2] === o) return [gx, gy, e];
    var z2 = mod(a[2] * a[2], p), h = mod(gx * z2 - a[0], p), r = mod(gy * z2 * a[2] - a[1], p);
    if (h === o) return r === o ? dubbel(a) : [e, e, o];
    var h2 = mod(h * h, p), h3 = mod(h2 * h, p), v = mod(a[0] * h2, p), x = mod(r * r - h3 - b2 * v, p);
    return [x, mod(r * (v - x) - a[1] * h3, p), mod(h * a[2], p)];
  }
  function maal(k) {
    var a = [e, e, o], bits = k.toString(2);
    for (var i = 0; i < bits.length; i++) { a = dubbel(a); if (bits.charAt(i) === '1') a = plusG(a); }
    var z = inv(a[2], p), z2 = mod(z * z, p);
    return [mod(a[0] * z2, p), mod(a[1] * z2 * z, p)];
  }
  return { n: n, mod: mod, inv: inv, maal: maal };
}
function hex_(g) { var h = g.toString(16); while (h.length < 64) h = '0' + h; return h; }
function bytes_(h) { var u = []; for (var i = 0; i < h.length; i += 2) u.push(parseInt(h.substr(i, 2), 16)); return u; }
function getal_(b) { return BigInt('0x' + b.map(function (x) { return ('0' + ((x + 256) % 256).toString(16)).slice(-2); }).join('')); }
function tekst_(s) { return s.split('').map(function (x) { return x.charCodeAt(0); }); }
function b64_(b) { return Utilities.base64EncodeWebSafe(b.map(function (x) { return x > 127 ? x - 256 : x; })).replace(/=+$/, ''); }
