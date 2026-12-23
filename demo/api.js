// Démonstration : mêmes règles que le serveur, données fictives gardées dans ce navigateur.
import { agir, aujourdhui, vendredis } from './core.js';
const V = vendredis(aujourdhui()), CLE = 'shabbat-demo-2';
const P = (id, role, statut, d, dates) => ({ id, role, statut, d: { email: id + '@example.org', ref_nom: 'Référent fictif', ref_role: 'president', ref_lieu: 'Communauté fictive, ' + d.commune, ref_contact: '06 39 98 20 00', ref_ok: 'oui', ...d }, dates, note: '', mdp: 'demonstration', verif: { ref: statut === 'valide' ? 'ok' : null, refLe: statut === 'valide' ? V[0] : null, piece: null }, cree: V[0], accord: V[0] });
const depart = () => ({ jour: V[0], qui: null, pieces: [], props: [
  { id: 'x1', hote: 'levy', invite: 'noa', date: V[1], moments: ['ven'], nb: 1, etat: 'attente', rep: { hote: true, invite: null }, motif: '', cree: V[0] },
  { id: 'x2', hote: 'sarah', invite: 'samuel', date: V[0], moments: ['ven'], nb: 1, etat: 'confirmee', rep: { hote: true, invite: true }, motif: '', cree: V[0] },
], people: [
  P('levy', 'hote', 'valide', { nom: 'Myriam Lévy', tel: '06 39 98 10 01', commune: 'Paris', cp: '75011', age: '36', compo: 'famille', quand: ['ven', 'sam'], freq: 'deux', places: 3, taille: ['moyen'], qui: ['tous', 'couple', 'enfants', 'regime'], agepref: 'non', inconnu: 'oui', euros: '0', types: ['trad', 'inter', 'seph'], obs: 'souple', cacher: 'sepcert', desc: 'Table familiale, chants séfarades, deux enfants de 6 et 9 ans.', ambiance: 'Repas long, questions bienvenues.', syna: "Office du vendredi rue de la Roquette, marche ensemble possible." }, { [V[0]]: { m: ['ven', 'sam'], n: 3 }, [V[1]]: { m: ['ven'], n: 3 }, [V[2]]: { m: ['ven', 'sam', 'apm'], n: 2 } }),
  P('sarah', 'hote', 'valide', { nom: 'Sarah Benhamou', tel: '06 39 98 10 02', commune: 'Paris', cp: '75019', age: '26', compo: 'coloc', quand: ['ven'], freq: 'mois', places: 4, taille: ['petit', 'moyen'], qui: ['tous', 'seul'], agepref: 'ecart', inconnu: 'echange', euros: '5', types: ['age', 'peu', 'conv'], obs: 'essaie', cacher: 'vege', desc: 'Colocation de trois. On apprend ensemble.' }, { [V[0]]: { m: ['ven'], n: 4 }, [V[2]]: { m: ['ven'], n: 4 } }),
  P('david', 'hote', 'valide', { nom: 'David et Ruth Klein', tel: '06 39 98 10 03', commune: 'Boulogne-Billancourt', cp: '92100', age: '50', compo: 'couple', quand: ['tout'], freq: 'tous', places: 2, taille: ['petit'], qui: ['tous', 'couple'], agepref: 'non', inconnu: 'oui', euros: '0', types: ['ortho', 'inter', 'ashk'], obs: 'strict', cacher: 'mehadrin', desc: "Chambre d'amis disponible. Shabbat observé du début à la fin." }, { [V[0]]: { m: ['ven', 'nuit', 'sam', 'apm'], n: 2 }, [V[2]]: { m: ['ven', 'nuit', 'sam', 'apm'], n: 2 } }),
  P('noa', 'invite', 'valide', { nom: 'Noa Perrin', tel: '06 39 98 10 04', commune: 'Paris', cp: '75011', age: '26', etes: 'femme', avec: 'seul', nb: 1, trajet: 'p30', quand: ['ven', 'sam'], freq: 'deux', taille: ['tous'], qui: ['tous'], agepref: 'non', inconnu: 'oui', euros: '5', types: ['trad', 'conv'], obs: 'essaie', obsdiff: 'oui', cacher: 'sepcert', desc: 'En cours de conversion. Je cherche à découvrir la Havdalah.' }, { [V[0]]: { m: ['ven', 'sam'] }, [V[1]]: { m: ['ven'] }, [V[2]]: { m: ['sam', 'apm'] } }),
  P('samuel', 'invite', 'valide', { nom: 'Samuel Adler', tel: '06 39 98 10 05', commune: 'Pantin', cp: '93500', age: '26', etes: 'homme', avec: 'seul', nb: 1, trajet: 'p45', quand: ['ven'], freq: 'occ', taille: ['petit'], qui: ['tous'], agepref: 'non', inconnu: 'oui', euros: '10', types: ['age'], obs: 'repas', obsdiff: 'oui', cacher: 'non', desc: 'Arrivé de Lille cet automne.' }, { [V[0]]: { m: ['ven'] } }),
  P('elie', 'invite', 'valide', { nom: 'Élie Marchand', tel: '06 39 98 10 06', commune: 'Boulogne-Billancourt', cp: '92100', age: '36', etes: 'couple', avec: 'couple', nb: 2, trajet: 'p15', quand: ['tout'], freq: 'mois', taille: ['petit', 'moyen'], qui: ['couple'], agepref: 'non', inconnu: 'oui', euros: '0', types: ['ortho'], obs: 'strict', obsdiff: 'cond', cacher: 'mehadrin', certif: '', desc: 'Couple sans communauté accessible à pied.' }, { [V[0]]: { m: ['ven', 'sam', 'apm'] }, [V[2]]: { m: ['ven', 'nuit', 'sam'] } }),
  P('lea', 'invite', 'nouveau', { nom: 'Léa Fontaine', tel: '06 39 98 10 07', commune: 'Villeurbanne', cp: '69100', age: '18', etes: 'femme', avec: 'ami', nb: 2, trajet: 't30', quand: ['ven'], freq: 'occ', taille: ['tous'], qui: ['femme', 'couple'], agepref: 'autres', inconnu: 'groupe', euros: '5', types: ['tous'], obs: 'repas', obsdiff: 'oui', cacher: 'vege', desc: 'Étudiante, famille non pratiquante.' }, { [V[0]]: { m: ['ven'] } }),
] });
let etat, notes = [];
const ecrire = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch {} };
try { etat = JSON.parse(localStorage.getItem(CLE)); } catch {}
if (etat?.jour !== V[0]) etat = depart();
const db = {
  get: (t, id) => structuredClone(etat[t].find(x => x.id === id)), list: t => structuredClone(etat[t]),
  put(t, d) { const i = etat[t].findIndex(x => x.id === d.id); i < 0 ? etat[t].push(d) : etat[t][i] = d; }, del: (t, id) => { etat[t] = etat[t].filter(x => x.id !== id); },
};
const hasard = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x % 31]).join('');
const ctx = () => ({ jour: aujourdhui(), id: () => hasard(12), chiffrer: m => m, verifier: (m, s) => m === s, estOrga: (e, m) => e === 'maxence@example.org' && (m === undefined || m === 'demonstration'),
  notifier: (qui, t) => notes.push(`Notification à ${qui === 'orga' ? 'Maxence' : db.get('people', qui)?.d.nom.split(' ')[0] || 'un membre'} : « ${t} »`) });
export async function api(action, args) {
  if (action === 'etat') return { qui: etat.qui?.role || null, organisateur: 'Maxence', responsable: 'Démonstration, à renseigner avant ouverture', contact: 'à renseigner avant ouverture' };
  if (action === 'sortir') { etat.qui = null; ecrire(); return {}; }
  const { qui, sorti, revoquer, ...r } = agir(db, etat.qui, action, structuredClone(args), ctx());
  if (qui) etat.qui = qui; if (sorti) etat.qui = null;
  ecrire();
  return qui ? { ...r, qui: qui.role } : r;
}
export const deriver = async (e, m) => m;
export const demo = {
  notes() { const n = notes; notes = []; return n; },
  vues: [['', 'Visiteur'], ['noa', 'Noa, invitée'], ['levy', 'Myriam, hôte'], ['lea', 'Léa, à confirmer'], ['ORGANISATION', 'Maxence']],
  actuel: () => !etat.qui ? '' : etat.qui.role === 'orga' ? 'ORGANISATION' : etat.qui.id,
  async voir(k) { if (!k) { await api('sortir'); return null; } if (k !== 'ORGANISATION' && !db.get('people', k)) throw new Error('Ce profil a été supprimé. Remettez la démonstration à zéro.'); etat.qui = k === 'ORGANISATION' ? { role: 'orga' } : { role: 'membre', id: k }; ecrire(); return etat.qui.role; },
  zero() { etat = depart(); ecrire(); },
};
