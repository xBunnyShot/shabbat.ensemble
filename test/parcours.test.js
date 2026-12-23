import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createHmac, createPublicKey, randomUUID, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { evaluer, vendredis, aujourdhui } from '../public/core.js';

// ---- Imitation des services Apps Script, sans TextEncoder ni crypto, absents de la vraie plateforme.
const signe = b => Array.from(b, x => x > 127 ? x - 256 : x), oct = b => Buffer.from(b.map(x => x & 255)), feuilles = {}, fichiers = {}, envois = [], cacheS = {}, propsS = {}, journal = [];
let reponse = 201, maintenant = null;
class DateF extends Date { constructor(...a) { a.length ? super(...a) : super(maintenant ?? Date.now()); } static now() { return +(maintenant ?? Date.now()); } }
const feuille = n => ({ getDataRange: () => ({ getValues: () => feuilles[n].length ? feuilles[n].map(r => [...r]) : [['']].map(() => ['', '']) }), deleteRow: i => { feuilles[n].splice(i - 1, 1); },
  getRange: (l, c, nl, nc) => { assert.deepEqual([c, nl, nc], [1, 1, 2]); const g = { setNumberFormat: () => g, clearContent() { feuilles[n][l - 1] = ['', '']; }, setValues([v]) { assert.ok(l <= feuilles[n].length + 1); feuilles[n][l - 1] = [...v]; return g; } }; return g; } });
const gas = { console: { log: x => journal.push(x), error: x => journal.push('ERREUR ' + x) }, Date: DateF,
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => propsS[k] ?? null, getProperties: () => ({ ...propsS }), setProperty(k, v) { propsS[k] = v; }, setProperties: o => Object.assign(propsS, o), deleteProperty(k) { delete propsS[k]; } }) },
  CacheService: { getScriptCache: () => ({ get: k => cacheS[k] ?? null, put(k, v) { cacheS[k] = v; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
  SpreadsheetApp: { flush() {}, getActiveSpreadsheet: () => ({ getSheetByName: n => feuilles[n] ? feuille(n) : null, insertSheet(n) { feuilles[n] = []; } }) },
  Utilities: { DigestAlgorithm: { SHA_256: 1 }, computeDigest: (_, s) => signe(createHash('sha256').update(s).digest()), computeHmacSha256Signature: (v, k) => signe(createHmac('sha256', k).update(v).digest()), getUuid: randomUUID,
    base64EncodeWebSafe: b => oct(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'), base64Encode: b => oct(b).toString('base64'), base64Decode: s => signe(Buffer.from(s, 'base64')), newBlob: d => ({ getBytes: () => typeof d === 'string' ? signe(Buffer.from(d)) : d }),
    formatDate(d, z, f) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: z, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])); return f === 'u:H:m' ? `${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday) + 1}:${+p.hour}:${+p.minute}` : `${p.year}-${p.month}-${p.day}`; } },
  Drive: { Files: { create(m, b) { const id = randomUUID(); fichiers[id] = b ? b.getBytes() : null; return { id }; }, remove(id) { assert.ok(id in fichiers); delete fichiers[id]; } } },
  ScriptApp: { getOAuthToken: () => 't', getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyMinutes: () => ({ create() {} }) }) }) },
  UrlFetchApp: { fetch(u, o) { const m = /drive\/v3\/files\/([^?]+)/.exec(u); if (m) return { getContent: () => fichiers[m[1]] }; envois.push([u, o]); return { getResponseCode: () => reponse }; } },
  ContentService: { MimeType: { JSON: 1 }, createTextOutput: t => ({ t, setMimeType() { return this; } }) } };
vm.createContext(gas); vm.runInContext(readFileSync(new URL('../gas/Code.gs', import.meta.url), 'utf8'), gas);
gas.preparer(); Object.assign(propsS, { CONTACT: 'contact@example.org' });
const client = () => { let jeton = ''; return async (action, args = {}) => { const r = JSON.parse(gas.doPost({ postData: { contents: JSON.stringify({ action, args, jeton }) } }).t); if (r.jeton) jeton = r.jeton; return { s: r.erreur ? r.status : 200, ...r }; }; };
const id = { nom: 'Prenom Secret', email: 'secret@example.org', tel: '06 39 98 00 00', commune: 'Paris', cp: '75011', age: '26', ref_nom: 'Rav Secret', ref_role: 'rabbin', ref_lieu: 'Secret', ref_contact: '0639980001', ref_ok: 'oui' };
const mdp = 'x'.repeat(44), MO = 'o'.repeat(44); maintenant = new Date(aujourdhui() + 'T09:00:00Z'); while (gas.SE.pendantShabbat(maintenant)) maintenant = new Date(+maintenant + 864e5);
const abo = n => ({ abo: { endpoint: 'https://fcm.googleapis.com/fcm/send/' + n, keys: { p256dh: 'x', auth: 'y' } } });
const H = { ...id, compo: 'couple', quand: ['ven'], freq: 'occ', places: 2, taille: ['petit'], qui: ['tous'], agepref: 'non', inconnu: 'oui', euros: '0', types: ['trad'], obs: 'souple', cacher: 'sepcert', syna: 'Lieu secret', infos: 'Info secret' };
const G = { ...id, etes: 'femme', avec: 'seul', nb: 1, trajet: 'p30', quand: ['ven'], freq: 'occ', taille: ['tous'], qui: ['tous'], agepref: 'non', inconnu: 'oui', euros: '0', types: ['trad'], obs: 'essaie', obsdiff: 'oui', cacher: 'sepcert', syna: 'Lieu secret', infos: 'Info secret' };
const D = vendredis(maintenant.toISOString().slice(0, 10))[1];

test('calendrier : vendredis, le jour même compris', () => {
  assert.deepEqual(vendredis('2026-12-23', 2), ['2026-12-25', '2027-01-01']);
  assert.equal(vendredis('2026-12-25', 1)[0], '2026-12-25');
  assert.equal(vendredis('2026-12-26', 1)[0], '2027-01-01');
});
test('compatibilité', () => {
  const h = d => ({ id: 'h', d: { ...H, ...d }, dates: { [D]: { m: ['ven'], n: 2 } } }), g = d => ({ id: 'g', d: { ...G, ...d }, dates: { [D]: { m: ['ven'] } } });
  const s = (a, b, k, p = []) => evaluer(h(a), g(b), D, p).criteres.find(c => c.k === k).s;
  assert.equal(evaluer(h(), g(), D, []).non, 0);
  assert.equal(s({ cacher: 'non' }, {}, 'Cacherout'), 'non');
  assert.equal(s({ cacher: 'mehadrin' }, {}, 'Cacherout'), 'ok');
  assert.equal(s({}, { cacher: 'mehadrin' }, 'Cacherout'), 'non');
  assert.equal(s({}, { certif: 'X' }, 'Cacherout'), 'voir');
  assert.equal(s({ obs: 'repas' }, { obs: 'strict' }, 'Observance'), 'non');
  assert.equal(s({ qui: ['homme'] }, {}, 'Invités'), 'non');
  assert.equal(s({ inconnu: 'non' }, {}, 'Rencontre'), 'non');
  assert.equal(s({}, { cp: '69100' }, 'Trajet'), 'non');
  assert.equal(s({}, {}, 'Places', [{ etat: 'attente', hote: 'h', invite: 'z', date: D, moments: ['ven'], nb: 2 }]), 'non');
  assert.equal(s({}, {}, 'Moment', [{ etat: 'attente', hote: 'z', invite: 'g', date: D, moments: ['ven'], nb: 1 }]), 'non');
});
test('installation : code à usage unique, inscriptions fermées avant', async () => {
  const o = client(), code = propsS.CODE_INSTALLATION; assert.equal(code.length, 32);
  assert.equal((await client()('inscrire', { role: 'hote', d: H, accord: true, majeur: true, mdp })).s, 400);
  assert.equal((await o('installer', { code: '', email: 'orga@example.org', mdp: MO })).s, 401);
  assert.equal((await o('installer', { code, email: 'orga@example.org', mdp: MO })).qui, 'orga');
  assert.equal((await o('installer', { code, email: 'pirate@example.org', mdp: MO })).s, 401);
  assert.equal((await client()('inscrire', { role: 'hote', d: H, accord: true, majeur: true, mdp })).s, 400, 'responsable manquant'); propsS.RESPONSABLE = 'x';
});
test('parcours complet, coordonnées et droits', async () => {
  const h = client(), g = client(), o = client(), x = client(), dh = { ...H, email: 'H@example.org' }, base = { accord: true, majeur: true, mdp };
  assert.equal((await h('inscrire', { ...base, role: 'hote', d: dh, accord: false })).s, 400);
  assert.equal((await h('inscrire', { ...base, role: 'hote', d: { ...dh, ref_nom: '' } })).s, 400, 'référent obligatoire');
  assert.equal((await h('inscrire', { ...base, role: 'hote', d: dh, mdp: 'court' })).s, 400);
  assert.equal((await h('inscrire', { ...base, role: 'hote', d: dh })).s, 200);
  assert.equal((await g('inscrire', { ...base, role: 'invite', d: G })).s, 200);
  assert.equal((await x('inscrire', { ...base, role: 'invite', d: { ...G, email: 'SECRET@example.org' } })).s, 400, 'adresse unique');
  await h('modifier', { d: { ...dh, email: id.email } }); assert.equal((await h('moi')).d.email, 'h@example.org', 'adresse fixe');
  assert.equal((await h('dates', { date: D, m: ['ven'], n: 2 })).s, 200); await g('dates', { date: D, m: ['ven'] });
  assert.equal((await h('tout')).s, 403); assert.equal((await x('moi')).s, 401); assert.equal((await x('constructor')).s, 404);
  assert.equal((await o('connecter', { email: 'orga@example.org', mdp: 'faux' })).s, 401);
  assert.equal((await o('connecter', { email: 'Orga@example.org', mdp: MO })).qui, 'orga');
  let t = await o('tout'); assert.ok(!('mdp' in t.people[0])); assert.ok(!('mdp' in await h('exporter')));
  const I = Object.fromEntries(t.people.map(p => [p.role, p.id])), prop = { hote: I.hote, invite: I.invite, date: D };

  assert.equal((await o('statut', { id: I.hote, statut: 'valide' })).s, 400, 'référent non vérifié');
  assert.equal((await h('referent', { id: I.hote, avis: 'ok' })).s, 403);
  for (const i of Object.values(I)) await o('referent', { id: i, avis: 'ok' });
  const jpg = '/9j/' + 'A'.repeat(400000);
  assert.equal((await g('deposer', { b64: '/9j/AAAA' })).s, 400, 'pièce non demandée');
  await o('piece', { id: I.invite, decision: 'demandee' });
  assert.equal((await o('statut', { id: I.invite, statut: 'valide' })).s, 400, 'pièce attendue');
  assert.equal((await g('deposer', { b64: 'PHN2Zz4=' })).s, 400, 'JPEG seulement');
  assert.equal((await g('deposer', { b64: jpg })).s, 200);
  assert.equal((await h('voirpiece', { id: I.invite })).s, 403); assert.equal((await o('voirpiece', { id: I.invite })).b64, jpg); await g('deposer', { b64: jpg }); assert.equal(Object.values(fichiers).filter(Boolean).length, 1, 'un seul fichier');
  await o('piece', { id: I.invite, decision: 'ok' }); assert.equal((await o('voirpiece', { id: I.invite })).s, 404, 'pièce effacée après décision'); assert.equal(Object.values(fichiers).filter(Boolean).length, 0);
  for (const i of Object.values(I)) assert.equal((await o('statut', { id: i, statut: 'valide' })).s, 200);

  assert.equal((await x('abonner', abo('x'))).s, 401);
  assert.equal((await g('abonner', { abo: { endpoint: 'https://127.0.0.1/a', keys: { p256dh: 'x', auth: 'y' } } })).s, 400);
  await g('abonner', abo('g')); await h('abonner', abo('h')); envois.length = 0;
  assert.equal((await o('proposer', prop)).s, 200); assert.equal((await o('proposer', prop)).s, 400, 'pas de doublon');
  assert.deepEqual(envois.map(r => r[0].slice(-1)).sort(), ['g', 'h']); assert.equal(envois[0][1].payload, '');
  const [, tk, k] = /^vapid t=(.+), k=(.+)$/.exec(envois[0][1].headers.Authorization), [a1, a2, sg] = tk.split('.'), pub = Buffer.from(k, 'base64url');
  assert.ok(verify('sha256', Buffer.from(a1 + '.' + a2), { key: createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: pub.subarray(1, 33).toString('base64url'), y: pub.subarray(33).toString('base64url') } }), dsaEncoding: 'ieee-p1363' }, Buffer.from(sg, 'base64url')), 'signature VAPID valide');
  assert.equal(JSON.parse(Buffer.from(a2, 'base64url')).aud, 'https://fcm.googleapis.com');
  const tx = (await g('notifs')).textes; assert.ok(tx.includes('Une proposition vous attend.')); assert.ok(!/secret|shabbat/i.test(tx.join())); assert.equal((await x('notifs')).s, 401);

  let m = await g('moi'); assert.ok(!/secret|h@example/i.test(JSON.stringify(m.props)), 'aucune coordonnée avant accord');
  const pid = m.props[0].id;
  assert.equal((await x('repondre', { id: pid, oui: true })).s, 401);
  await g('repondre', { id: pid, oui: true }); m = await g('moi'); assert.ok(!/secret|h@example/i.test(JSON.stringify(m.props)), 'un seul accord ne suffit pas');
  await h('repondre', { id: pid, oui: true }); m = await g('moi');
  assert.equal(m.props[0].autre.email, 'h@example.org'); assert.ok(!/Info secret|Rav/.test(JSON.stringify(m.props)));
  await h('annuler', { id: pid }); m = await g('moi'); assert.ok(!/secret|h@example/i.test(JSON.stringify(m.props)), 'coordonnées retirées après annulation');

  const MP = 'p'.repeat(44); await o('recoder', { id: I.hote, mdp: MP }); assert.equal((await h('moi')).s, 401, 'anciennes sessions révoquées');
  assert.equal((await h('connecter', { email: 'h@example.org', mdp })).s, 401); assert.equal((await h('connecter', { email: 'h@example.org', mdp: MP })).s, 200);
  assert.equal((await h('moi')).provisoire, true); assert.equal((await h('motdepasse', { ancien: MP, mdp: mdp + '2' })).s, 200); assert.equal((await h('moi')).provisoire, false);
  await h('modifier', { d: { ...dh, ref_nom: 'Autre' } }); assert.equal((await h('moi')).statut, 'nouveau', 'nouveau référent à vérifier');
  await h('supprimer'); assert.equal((await h('moi')).s, 401); assert.equal((await o('tout')).people.length, 1); assert.equal(feuilles.abonnements.length, 1); assert.deepEqual(journal.filter(l => l.startsWith('ERREUR')), []);
  reponse = 410; await o('referent', { id: I.invite, avis: 'non' }); await o('piece', { id: I.invite, decision: 'demandee' }); assert.ok(!feuilles.abonnements[0]?.[0], 'abonnement expiré retiré');
});
test('aucune notification pendant Shabbat', async () => {
  const f = t => gas.SE.pendantShabbat(new Date(t));
  assert.deepEqual(['2026-12-25T13:59Z', '2026-12-25T14:00Z', '2026-12-26T10:00Z', '2026-12-26T22:29Z', '2026-12-26T22:30Z', '2026-07-03T13:00Z'].map(f), [false, true, true, true, false, true]);
  assert.equal(gas.SE.dureeDeVie(new Date('2026-12-25T13:45Z')), 0); assert.equal(gas.SE.dureeDeVie(new Date('2026-12-23T12:00Z')), 21600);
  const garde = maintenant, g = client(); reponse = 201; maintenant = new Date('2026-12-25T20:00Z');
  await g('connecter', { email: id.email, mdp }); await g('abonner', abo('z')); envois.length = 0;
  const o = client(); await o('connecter', { email: 'orga@example.org', mdp: MO }); const I = (await o('tout')).people[0].id;
  await o('piece', { id: I, decision: null }); await o('piece', { id: I, decision: 'demandee' }); gas.tache(); assert.equal(envois.length, 0);
  maintenant = new Date('2026-12-26T22:31Z'); gas.tache(); assert.equal(envois.length, 1); gas.tache(); assert.equal(envois.length, 1); maintenant = garde;
});
test('pièce sans décision effacée après 30 jours', async () => {
  const g = client(); await g('connecter', { email: id.email, mdp }); await g('deposer', { b64: '/9j/AAAA' });
  const garde = maintenant; maintenant = new Date(+garde + 29 * 864e5); gas.tache(); assert.equal(Object.values(fichiers).filter(Boolean).length, 1);
  maintenant = new Date(+garde + 32 * 864e5); gas.tache(); assert.equal(Object.values(fichiers).filter(Boolean).length, 0); maintenant = garde; assert.equal((await g('moi')).piece, 'demandee');
});
test('limite des essais', async () => { const x = client(); let s; for (let i = 0; i < 22; i++) s = (await x('connecter', { email: 'a@b.fr', mdp: 'NON' })).s; assert.equal(s, 429); });
