// Serveur Google Apps Script. Ce fichier est assemblé avec public/core.js dans gas/Code.gs (npm run build).
// Tables : une feuille par table, colonne A = identifiant, colonne B = JSON.
import { p256 } from '@noble/curves/nist.js';
import { agir, Refus } from '../public/core.js';

const PROPS = () => PropertiesService.getScriptProperties();
const hex = b => b.map(x => ((x + 256) % 256).toString(16).padStart(2, '0')).join('');
const b64u = b => Utilities.base64EncodeWebSafe(typeof b === 'string' ? Utilities.newBlob(b).getBytes() : Array.from(b, x => x > 127 ? x - 256 : x)).replace(/=+$/, '');
const sha = s => hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s));
// Utilities.getUuid fournit 122 bits aléatoires ; trois valeurs condensées donnent 256 bits.
const hasard = () => sha(Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid());

// ---- Stockage
const TABLES = ['people', 'props', 'pieces', 'sessions', 'abonnements', 'notifs'];
function ouvrirBase() {
  const classeur = SpreadsheetApp.getActiveSpreadsheet(), cache = {};
  const feuille = t => classeur.getSheetByName(t);
  const lignes = t => cache[t] = cache[t] || feuille(t).getDataRange().getValues().map(r => [String(r[0]), String(r[1])]);
  const rang = (t, id) => lignes(t).findIndex(r => r[0] === id);
  return {
    get(t, id) { const i = typeof id === 'string' && id ? rang(t, id) : -1; return i < 0 ? undefined : JSON.parse(lignes(t)[i][1]); },
    list: t => lignes(t).filter(r => r[0]).map(r => JSON.parse(r[1])),
    put(t, d) {
      const l = [d.id, JSON.stringify(d)], i = rang(t, d.id), L = lignes(t);
      if (l[1].length > 49000) throw new Refus('Réponses trop longues.');
      if (i >= 0) { feuille(t).getRange(i + 1, 1, 1, 2).setValues([l]); L[i] = l; }
      else { const n = L.length === 1 && !L[0][0] ? 0 : L.length; feuille(t).getRange(n + 1, 1, 1, 2).setNumberFormat('@').setValues([l]); L[n] = l; }
    },
    del(t, id) {
      const i = rang(t, id); if (i < 0) return;
      // Une feuille garde toujours au moins une ligne.
      if (lignes(t).length === 1) { feuille(t).getRange(1, 1, 1, 2).clearContent(); lignes(t)[0] = ['', '']; }
      else { feuille(t).deleteRow(i + 1); lignes(t).splice(i, 1); }
    },
  };
}
// Les pièces d'identité vont dans un dossier Drive privé. L'effacement est définitif, sans passage par la corbeille.
const avecPieces = db => ({
  ...db,
  get(t, id) {
    const x = db.get(t, id); if (t !== 'pieces' || !x) return x;
    const r = UrlFetchApp.fetch(`https://www.googleapis.com/drive/v3/files/${x.fichier}?alt=media`, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } });
    return { ...x, b64: Utilities.base64Encode(r.getContent()) };
  },
  put(t, d) {
    if (t !== 'pieces') return db.put(t, d);
    this.del('pieces', d.id);
    const f = Drive.Files.create({ name: d.id + '.jpg', parents: [PROPS().getProperty('DOSSIER')] }, Utilities.newBlob(Utilities.base64Decode(d.b64), 'image/jpeg', d.id + '.jpg'));
    db.put(t, { id: d.id, fichier: f.id, jour: d.jour });
  },
  del(t, id) { if (t === 'pieces') { const x = db.get(t, id); if (x) Drive.Files.remove(x.fichier); } db.del(t, id); },
});

// ---- Mots de passe. Le navigateur envoie déjà un dérivé lent (PBKDF2) ; on n'en garde qu'une empreinte salée et poivrée.
const empreinte = (m, sel) => hex(Utilities.computeHmacSha256Signature(sel + '|' + m, PROPS().getProperty('POIVRE')));
const chiffrer = m => { const sel = hasard().slice(0, 32); return sel + ':' + empreinte(m, sel); };
const egal = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length); return d === 0; };
const verifier = (m, s) => { const [sel, h] = (s || 'x:' + '0'.repeat(64)).split(':'); return egal(empreinte(m, sel), h) && !!s; };
const estOrga = (e, m) => { const p = PROPS().getProperties(); return !!p.ORGA_EMAIL && e === p.ORGA_EMAIL && (m === undefined || verifier(m, p.ORGA_MDP)); };

// ---- Notifications push. Rien ne part du vendredi 15 h au samedi 23 h 30, heure de Paris : l'envoi attend.
export function pendantShabbat(t) {
  const [j, h, m] = Utilities.formatDate(t, 'Europe/Paris', 'u:H:m').split(':').map(Number), n = h * 60 + m;
  return (j === 5 && n >= 900) || (j === 6 && n < 1410);
}
// Un téléphone éteint ne doit pas recevoir le message pendant Shabbat : la durée de vie s'arrête avant.
export function dureeDeVie(t) { let h = 0; while (h < 12 && !pendantShabbat(new Date(+t + (h + 1) * 18e5))) h++; return h * 1800; }
const SERVICES = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[\w-]+\.push\.apple\.com|[\w.-]+\.notify\.windows\.com)\/[\w\-.~:/?#@!$&'()*+,;=%]+$/;
function jeton(origine) {
  const c = CacheService.getScriptCache(), k = 'jwt:' + origine, deja = c.get(k); if (deja) return deja;
  const p = PROPS().getProperties(), s = p.CONTACT || '';
  const corps = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64u(JSON.stringify({ aud: origine, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: s.includes('@') ? 'mailto:' + s : 'https://' + (p.DOMAINE || 'shabbat.ayeka.net') }));
  const octets = Uint8Array.from(Utilities.newBlob(corps).getBytes(), x => (x + 256) % 256), cle = Uint8Array.from(p.VAPID_PRIVEE.match(/../g), x => parseInt(x, 16));
  const j = corps + '.' + b64u(p256.sign(octets, cle, { prehash: true, format: 'compact' }));
  c.put(k, j, 6 * 3600); return j;
}
// Le push part sans contenu ; l'application demande ensuite le texte au serveur, comme celle du CA.
export function envoyer() {
  const t = new Date(); if (pendantShabbat(t)) return;
  const v = LockService.getScriptLock(); v.waitLock(20000);
  let cibles;
  try {
    const db = ouvrirBase(), N = db.list('notifs'), S = db.list('abonnements');
    N.filter(n => n.le && n.le < +t - 864e5).forEach(n => db.del('notifs', n.id));
    const A = N.filter(n => !n.le); if (!A.length) return;
    A.forEach(n => db.put('notifs', { ...n, le: +t }));
    cibles = S.filter(s => A.some(n => n.qui === s.qui));
  } finally { SpreadsheetApp.flush(); v.releaseLock(); }
  const ttl = String(dureeDeVie(t)), cle = PROPS().getProperty('VAPID_PUBLIQUE'), perdus = [];
  for (const s of cibles) try {
    const r = UrlFetchApp.fetch(s.url, { method: 'post', payload: '', headers: { TTL: ttl, Authorization: `vapid t=${jeton(s.url.match(/^https:\/\/[^/]+/)[0])}, k=${cle}` }, muteHttpExceptions: true }), c = r.getResponseCode();
    if (c === 404 || c === 410) perdus.push(s.id); else if (c >= 300) console.error('push ' + c);
  } catch (e) { console.error('push ' + e.message); }
  if (perdus.length) { v.waitLock(20000); try { const db = ouvrirBase(); perdus.forEach(i => db.del('abonnements', i)); } finally { SpreadsheetApp.flush(); v.releaseLock(); } }
}

// ---- Entrée unique
const freiner = (k, max, sec) => { const c = CacheService.getScriptCache(), n = +(c.get(k) || 0) + 1; c.put(k, String(n), sec); if (n > max) throw new Refus("Trop d'essais. Réessayez plus tard.", 429); };
const oter = (db, t, f) => db.list(t).filter(f).forEach(x => db.del(t, x.id));

function traiter(action, args, brut) {
  const p = PROPS().getProperties(), db = avecPieces(ouvrirBase()), h = brut ? sha(brut) : '', s = h && db.get('sessions', h), qui = s && s.fin > Date.now() ? s.qui : null, moi = qui && (qui.id || 'orga');
  const connu = () => moi || (() => { throw new Refus('Connexion nécessaire.', 401); })();
  const ouvrir = q => { oter(db, 'sessions', x => x.fin <= Date.now()); const t = hasard(); db.put('sessions', { id: sha(t), qui: q, fin: Date.now() + (q.role === 'orga' ? 7 : 30) * 864e5 }); return { jeton: t, qui: q.role }; };
  if (action === 'etat') return { qui: qui ? qui.role : null, responsable: p.RESPONSABLE || '', contact: p.CONTACT || '', organisateur: p.ORGANISATEUR || "l'organisation", cle: p.VAPID_PUBLIQUE };
  if (action === 'sortir') { if (h) db.del('sessions', h); return {}; }
  if (action === 'notifs') return { textes: db.list('notifs').filter(n => n.qui === connu() && n.le > Date.now() - 6e5).map(n => n.texte) };
  if (action === 'abonner') {
    const a = args.abo; connu();
    if (typeof a?.endpoint !== 'string' || a.endpoint.length > 1000 || !SERVICES.test(a.endpoint)) throw new Refus('Service de notification non reconnu.');
    if (db.list('abonnements').filter(x => x.qui === moi).length >= 10) oter(db, 'abonnements', x => x.qui === moi);
    db.put('abonnements', { id: sha(a.endpoint), url: a.endpoint, qui: moi }); return {};
  }
  if (action === 'desabonner') { connu(); const i = sha(String(args.url)); if (db.get('abonnements', i)?.qui === moi) db.del('abonnements', i); return {}; }
  // Premier accès de l'organisation : le code vient de preparer(), il ne sert qu'une fois.
  if (action === 'installer') {
    freiner('installer', 10, 3600);
    if (!p.CODE_INSTALLATION || !egal(String(args.code || '').trim(), p.CODE_INSTALLATION)) throw new Refus('Code inconnu ou déjà utilisé.', 401);
    const e = String(args.email || '').trim().toLowerCase(), m = String(args.mdp || '');
    if (!/^\S+@\S+\.\S+$/.test(e) || m.length < 40) throw new Refus('Adresse et mot de passe nécessaires.');
    if (db.list('people').some(x => x.d.email === e)) throw new Refus('Cette adresse est déjà celle d\'un membre.');
    PROPS().setProperties({ ORGA_EMAIL: e, ORGA_MDP: chiffrer(m) }); PROPS().deleteProperty('CODE_INSTALLATION');
    oter(db, 'sessions', x => x.qui.role === 'orga'); return ouvrir({ role: 'orga' });
  }
  if (action === 'connecter') freiner('c:' + sha(String(args.email || '').trim().toLowerCase()), 20, 900);
  if (action === 'inscrire') {
    freiner('inscrire', 40, 3600);
    if (!p.RESPONSABLE || !p.CONTACT || !p.ORGA_EMAIL) throw new Refus('Les inscriptions ne sont pas encore ouvertes.');
  }
  const ctx = {
    jour: Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd'), id: () => Utilities.getUuid(), chiffrer, verifier, estOrga,
    notifier: (q, texte) => db.put('notifs', { id: Utilities.getUuid(), qui: q, texte, le: null }),
  };
  const { qui: nouveau, revoquer, sorti, ...r } = agir(db, qui, action, args, ctx);
  if (revoquer) oter(db, 'sessions', x => x.qui.id === revoquer);
  if (sorti || action === 'effacer') { const i = sorti ? qui.id : args.id; for (const t of ['abonnements', 'notifs']) oter(db, t, x => x.qui === i); oter(db, 'sessions', x => x.qui.id === i); }
  return nouveau ? { ...r, ...ouvrir(nouveau) } : r;
}

export function doPost(e) {
  let rep, change = false;
  try {
    let q; try { q = JSON.parse(e.postData.contents); } catch (x) { throw new Refus('JSON attendu.'); }
    const v = LockService.getScriptLock();
    if (!v.tryLock(20000)) throw new Refus('Serveur occupé. Réessayez.', 503);
    try { rep = traiter(String(q.action), q.args && typeof q.args === 'object' ? q.args : {}, typeof q.jeton === 'string' ? q.jeton : ''); } finally { SpreadsheetApp.flush(); v.releaseLock(); }
    change = !['etat', 'moi', 'tout', 'notifs', 'connecter', 'sortir', 'voirpiece', 'dates', 'noter', 'exporter'].includes(q.action);
  } catch (x) {
    if (!(x instanceof Refus)) console.error(x.stack || String(x));
    rep = { erreur: x instanceof Refus ? x.message : 'Erreur interne.', status: x instanceof Refus ? x.status : 500 };
  }
  if (change) try { envoyer(); } catch (x) { console.error(x.stack || String(x)); }
  return ContentService.createTextOutput(JSON.stringify(rep)).setMimeType(ContentService.MimeType.JSON);
}
export const doGet = () => ContentService.createTextOutput('Serveur Shabbat Ensemble');

// ---- Toutes les 15 minutes : notifications retenues, pièces périmées.
export function tache() {
  const v = LockService.getScriptLock(); v.waitLock(20000);
  try {
    const base = ouvrirBase(), db = avecPieces(base);
    for (const x of base.list('pieces')) if (Date.parse(x.jour) < Date.now() - 30 * 864e5) {
      db.del('pieces', x.id); const q = base.get('people', x.id);
      if (q) base.put('people', { ...q, verif: { ...q.verif, piece: 'demandee' } });
    }
  } finally { SpreadsheetApp.flush(); v.releaseLock(); }
  envoyer();
}

// ---- À lancer une fois depuis l'éditeur. Relancer est sans danger : rien d'existant n'est remplacé.
export function preparer() {
  const c = SpreadsheetApp.getActiveSpreadsheet(), p = PROPS();
  for (const t of TABLES) if (!c.getSheetByName(t)) c.insertSheet(t);
  if (!p.getProperty('POIVRE')) p.setProperty('POIVRE', hasard());
  if (!p.getProperty('VAPID_PRIVEE')) {
    let k; do k = hasard(); while (!p256.utils.isValidSecretKey(Uint8Array.from(k.match(/../g), x => parseInt(x, 16))));
    p.setProperties({ VAPID_PRIVEE: k, VAPID_PUBLIQUE: b64u(p256.getPublicKey(Uint8Array.from(k.match(/../g), x => parseInt(x, 16)), false)) });
  }
  if (!p.getProperty('DOSSIER')) p.setProperty('DOSSIER', Drive.Files.create({ name: 'Shabbat Ensemble, pièces à vérifier', mimeType: 'application/vnd.google-apps.folder' }).id);
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'tache')) ScriptApp.newTrigger('tache').timeBased().everyMinutes(15).create();
  if (!p.getProperty('ORGA_EMAIL')) nouveauCode();
  const m = ['RESPONSABLE', 'CONTACT'].filter(k => !p.getProperty(k));
  if (m.length) console.log('Propriétés du script à remplir : ' + m.join(', '));
}
// Mot de passe de l'organisation perdu : lancer cette fonction, puis ouvrir la page #installation.
export function nouveauCode() { const k = hasard().slice(0, 32); PROPS().setProperty('CODE_INSTALLATION', k); console.log("Code d'installation, à saisir sur la page #installation : " + k); }
