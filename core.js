// Règles métier de Shabbat Ensemble. Partagé par le serveur et par la démonstration.
// Aucune dépendance. `db` expose get(table,id), list(table), put(table,doc), del(table,id).

const o = s => s.split('|').map(x => { const i = x.indexOf(':'); return [x.slice(0, i), x.slice(i + 1)]; });

const AGE = o('18:18-25|26:26-35|36:36-50|50:Plus de 50 ans');
const QUAND = o("ven:Vendredi soir|sam:Samedi midi|samhav:Samedi midi jusqu'à la Havdalah|apm:Samedi après-midi jusqu'à la Havdalah|tout:Tout Shabbat, nuit comprise|variable:Tout dépend des semaines");
const TYPES = o("trad:Repas dans une famille traditionnelle|ortho:Repas dans une famille orthodoxe|age:Repas entre personnes de mon âge|conv:Repas avec d'autres personnes converties|peu:Repas entre personnes ayant grandi dans des familles peu pratiquantes|inter:Rencontres intergénérationnelles|ashk:Coutumes plutôt ashkénazes|seph:Coutumes plutôt séfarades");
const TAILLE = o('petit:Petit comité (à peu près 5)|moyen:Moyen comité (à peu près 10)|grand:Grand comité (plus de 10)');
const INCONNU = o('oui:Oui|echange:Oui, après un échange|groupe:Oui, mais uniquement en groupe|non:Non');
const EUROS = o("0:Non|5:Oui, à hauteur de 5 €|10:Oui, à hauteur de 10 €|15:Oui, à hauteur de 15 €");
const CACHER = o("non:Pas casher|alim:Cuisine non casher mais aliments casher|sep:Cuisine séparée viande/lait, sans aliments certifiés|sepcert:Cuisine séparée viande/lait, avec aliments certifiés|mehadrin:Mehadrin");

const identite = [
  { id: 'nom', l: 'Prénom et nom', t: 'text', req: 1, ac: 'name' },
  { id: 'email', l: 'Adresse e-mail', t: 'email', req: 1, ac: 'email' },
  { id: 'tel', l: 'Numéro de téléphone', t: 'tel', req: 1, ac: 'tel' },
  { id: 'commune', l: 'Commune de résidence', t: 'text', req: 1, ac: 'address-level2' },
  { id: 'cp', l: 'Code postal', t: 'cp', req: 1, ac: 'postal-code' },
  { id: 'age', l: 'Quel âge avez-vous ?', t: 'one', o: AGE, req: 1 },
];
const montre = "Ce texte sera montré à la personne qui vous est proposée. N'y mettez ni nom de famille, ni adresse.";

const referent = { titre: 'Votre référent', aide: "Une personne qui vous connaît et peut confirmer votre démarche : rabbin, rabbanite, président de communauté ou autre responsable. L'organisation la contacte avant de confirmer votre inscription. Elle n'est jamais montrée aux hôtes ni aux invités.", f: [
  { id: 'ref_nom', l: 'Prénom et nom du référent', t: 'text', req: 1 },
  { id: 'ref_role', l: 'Sa fonction', t: 'one', o: o("rabbin:Rabbin ou rabbanite|president:Président(e) de communauté|asso:Responsable d'une association juive|prof:Enseignant(e) ou encadrant(e) de cours"), autre: 1, req: 1 },
  { id: 'ref_lieu', l: 'Sa communauté ou son organisation, et la ville', t: 'text', req: 1 },
  { id: 'ref_contact', l: 'Son téléphone ou son e-mail', t: 'text', req: 1 },
  { id: 'ref_ok', l: 'Peut-on le contacter ?', t: 'one', o: o("oui:Oui, cette personne est prévenue|avant:Prévenez-moi avant de la contacter"), req: 1 }] };

export const FORMS = {
  hote: [
    { titre: 'Vous', f: [...identite,
      { id: 'compo', l: 'Vous recevrez en tant que', t: 'one', o: o('seul:Personne seule|couple:Couple|amis:Amis|famille:Famille avec enfants|coloc:Colocation'), autre: 1, req: 1 }] },
    { titre: 'Votre table', f: [
      { id: 'quand', l: 'Quand souhaitez-vous recevoir ?', t: 'many', o: QUAND, autre: 1, req: 1 },
      { id: 'freq', l: 'À quelle fréquence souhaitez-vous accueillir ?', t: 'one', o: o("connus:Tous les Shabbat, uniquement avec des personnes déjà venues|tous:Tous les Shabbat, qu'importe la personne tant qu'elle est compatible|deux:Une fois toutes les deux semaines|mois:Une fois par mois|occ:Occasionnellement"), autre: 1, req: 1 },
      { id: 'places', l: 'Combien de personnes pouvez-vous recevoir ?', t: 'num', min: 1, max: 20, req: 1 },
      { id: 'taille', l: 'Combien de personnes autour de la table ?', t: 'many', o: TAILLE, autre: 1, req: 1 },
      { id: 'qui', l: 'Qui seriez-vous prêt à accueillir ?', t: 'many', o: o("homme:Homme(s)|femme:Femme(s)|tous:Le genre ne m'importe pas|couple:Couple(s)|enfants:Couple(s) avec enfant(s)|seul:Personne(s) seule(s)"), autre: 1, req: 1 },
      { id: 'agepref', l: "Accueillir uniquement des personnes de votre tranche d'âge ?", t: 'one', o: o("oui:Oui|non:Non|ecart:Non, sauf quelques années d'écart|similaire:Non, sauf si profil très similaire"), req: 1 },
      { id: 'inconnu', l: 'Seriez-vous prêt à accueillir une personne que vous ne connaissez pas ?', t: 'one', o: INCONNU, autre: 1, req: 1 },
      { id: 'euros', l: "Aurez-vous besoin d'une légère participation financière ?", aide: "Il n'est pas question de plus-value, mais d'aider la communauté.", t: 'one', o: EUROS, autre: 1, req: 1 }] },
    { titre: 'Votre pratique', f: [
      { id: 'types', l: 'Quel type de rencontre proposez-vous ?', t: 'many', o: TYPES, autre: 1, req: 1 },
      { id: 'obs', l: "Votre niveau d'observance du Shabbat", t: 'one', o: o("repas:Le plus important pour moi reste les repas et moments communautaires|essaie:J'essaie de faire davantage Shabbat mais ne suis pas encore shomer/et|souple:Je suis shomer/et Shabbat, sans être regardant/e sur la pratique de mes invités|strict:Je suis shomer/et Shabbat et souhaite conserver l'observance complète chez moi"), autre: 1, req: 1 },
      { id: 'cacher', l: 'Votre niveau de cacherout', t: 'one', o: CACHER, autre: 1, req: 1 },
      { id: 'menus', l: 'Quels repas pouvez-vous servir ?', aide: 'Question distincte de la cacherout.', t: 'many', o: o('viande:Avec viande|sansviande:Sans viande|vege:Sans viande ni poisson|vegan:Végan'), autre: 1, req: 1 }] },
    referent,
    { titre: 'Quelques mots', f: [
      { id: 'desc', l: 'Vos Shabbat, vos coutumes, vos règles', aide: montre, t: 'long' },
      { id: 'ambiance', l: "Quelle ambiance pourriez-vous proposer ?", aide: montre, t: 'long' },
      { id: 'syna', l: "Votre synagogue, et si vous souhaitez vous rejoindre à l'office pour marcher ensemble", aide: "Transmis à l'autre personne seulement après votre accord mutuel.", t: 'long' },
      { id: 'infos', l: 'Autres informations importantes', aide: "Lu uniquement par l'organisation.", t: 'long' }] },
  ],
  invite: [
    { titre: 'Vous', f: [...identite,
      { id: 'etes', l: 'Vous êtes', t: 'one', o: o('homme:Un homme|femme:Une femme|np:Je ne souhaite pas le préciser|couple:Un couple|enfants:Un couple ou parent solo avec enfant(s)'), autre: 1, req: 1 },
      { id: 'avec', l: 'Vous souhaitez venir', t: 'one', o: o('seul:Seul(e)|ami:Avec un(e) ami(e)|couple:En couple|enfants:Avec mon ou mes enfants'), autre: 1, req: 1 },
      { id: 'nb', l: 'Combien serez-vous en tout ?', t: 'num', min: 1, max: 12, req: 1 },
      { id: 'trajet', l: "Quel trajet êtes-vous prêt à faire jusqu'à l'hôte ?", t: 'one', o: o("p15:Jusqu'à 15 minutes à pied|p30:Jusqu'à 30 minutes à pied|p45:Jusqu'à 45 minutes à pied|t30:En transports, jusqu'à 30 minutes|t60:En transports, jusqu'à 1 h"), autre: 1, req: 1 }] },
    { titre: 'Vos attentes', f: [
      { id: 'quand', l: 'Quand souhaitez-vous être reçu ?', t: 'many', o: QUAND, autre: 1, req: 1 },
      { id: 'freq', l: 'À quelle fréquence ?', t: 'one', o: o("connus:Tous les Shabbat, uniquement chez des hôtes déjà rencontrés|tous:Tous les Shabbat, qu'importe l'hôte tant qu'il est compatible|deux:Une fois toutes les deux semaines|mois:Une fois par mois|occ:Occasionnellement"), autre: 1, req: 1 },
      { id: 'taille', l: 'Combien de personnes autour de la table ?', t: 'many', o: [...TAILLE, ['tous', "Qu'importe"]], autre: 1, req: 1 },
      { id: 'qui', l: 'Une préférence sur le profil des hôtes ?', t: 'many', o: o("homme:Homme(s)|femme:Femme(s)|tous:Le genre ne m'importe pas|couple:Couple|enfants:Couple avec enfant(s)|vege:Un hôte végétarien|vegan:Un hôte végan|seul:Personne seule"), autre: 1, req: 1 },
      { id: 'agepref', l: "Être accueilli uniquement par des personnes de votre tranche d'âge ?", t: 'one', o: o("oui:Oui|ecart:Non, sauf à quelques années d'écart|autres:Non, sauf si d'autres invités de mon âge|similaire:Non, sauf si profils très similaires|non:Non"), autre: 1, req: 1 },
      { id: 'inconnu', l: 'Seriez-vous prêt à aller chez un hôte que vous ne connaissez pas ?', t: 'one', o: INCONNU, autre: 1, req: 1 },
      { id: 'euros', l: 'Pouvez-vous légèrement participer financièrement ?', aide: "Il s'agit seulement de soutenir la charge d'une personne supplémentaire.", t: 'one', o: EUROS, req: 1 }] },
    { titre: 'Votre pratique', aide: 'Aucune réponse ne sera jugée.', f: [
      { id: 'types', l: 'Quel type de rencontre recherchez-vous ?', t: 'many', o: [...TYPES, ['tous', 'Tout me convient']], req: 1 },
      { id: 'obs', l: "Votre niveau d'observance du Shabbat", t: 'one', o: o("repas:Le plus important pour moi reste les repas et moments communautaires|essaie:J'essaie de faire davantage Shabbat mais ne suis pas encore shomer/et|souple:Je suis shomer/et Shabbat, sans être regardant/e sur la pratique de l'hôte si je peux pratiquer sur place|strict:Je suis shomer/et Shabbat et souhaite conserver l'observance complète chez l'hôte"), autre: 1, req: 1 },
      { id: 'obsdiff', l: "Accepteriez-vous de faire Shabbat avec des personnes n'ayant pas le même niveau d'observance ?", t: 'one', o: o('oui:Oui|cond:Oui, sous certaines conditions|non:Non'), autre: 1, req: 1 },
      { id: 'cacher', l: 'Votre niveau de cacherout', t: 'one', o: CACHER, autre: 1, req: 1 },
      { id: 'regime', l: 'Votre régime alimentaire', aide: 'Question distincte de la cacherout.', t: 'one', o: o('omni:Je mange de tout|sansviande:Sans viande|vege:Sans viande ni poisson|vegan:Végan'), autre: 1, req: 1 },
      { id: 'certif', l: 'Des certifications rabbiniques que vous exigez ?', aide: 'Laissez vide si aucune.', t: 'text' }] },
    referent,
    { titre: 'Quelques mots', f: [
      { id: 'desc', l: 'Vos Shabbat, vos coutumes, vos règles', aide: montre, t: 'long' },
      { id: 'syna', l: "Votre synagogue, et si vous souhaitez rejoindre l'hôte à l'office pour marcher ensemble", aide: "Transmis à l'autre personne seulement après votre accord mutuel.", t: 'long' },
      { id: 'recevoir', l: 'Si vous habitez seul(e), pourriez-vous accueillir ?', t: 'one', o: o("non:Non, je veux seulement être invité(e)|guide:Oui, avec des personnes qui pourront mener le Kiddoush, les chants...|ensemble:Oui, on apprendra ensemble|ailleurs:Oui, sans famille hôte, mais pas chez moi"), autre: 1 },
      { id: 'infos', l: 'Autres informations importantes', aide: "Lu uniquement par l'organisation.", t: 'long' }] },
  ],
};

export const MOMENTS = [['ven', 'Vendredi soir'], ['nuit', 'Nuit sur place'], ['sam', 'Samedi midi'], ['apm', "Après-midi jusqu'à la Havdalah"]];
export const nomMoments = m => MOMENTS.filter(x => m.includes(x[0])).map(x => x[1]).join(', ');
const VERS = { ven: ['ven'], sam: ['sam'], samhav: ['sam', 'apm'], apm: ['apm'], tout: ['ven', 'nuit', 'sam', 'apm'] };
export const momentsHabituels = d => [...new Set((d.quand || []).flatMap(q => VERS[q] || []))];

export const champs = role => FORMS[role].flatMap(s => s.f);
export const libelle = (role, id, d) => {
  const f = champs(role).find(x => x.id === id); if (!f || d[id] == null) return '';
  const un = v => v === 'autre' ? (d[id + '_autre'] || 'Autre') : (f.o.find(x => x[0] === v) || [, v])[1];
  return f.t === 'one' ? un(d[id]) : f.t === 'many' ? d[id].map(un).join(' ; ') : String(d[id]);
};

export class Refus extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }
const non = (m, s) => { throw new Refus(m, s); };

export function erreurs(fields, d) {
  const e = {};
  for (const f of fields) {
    const v = d[f.id], vide = v == null || v === '' || (Array.isArray(v) && !v.length);
    if (vide) { if (f.req) e[f.id] = 'Réponse nécessaire.'; continue; }
    if (f.t === 'email' && !/^\S+@\S+\.\S+$/.test(v)) e[f.id] = 'Adresse e-mail incomplète.';
    if (f.t === 'tel' && String(v).replace(/\D/g, '').length < 9) e[f.id] = 'Numéro incomplet.';
    if (f.t === 'cp' && !/^\d{5}$/.test(v)) e[f.id] = 'Cinq chiffres attendus.';
    if (f.t === 'num' && !(Number.isInteger(+v) && +v >= f.min && +v <= f.max)) e[f.id] = `Un nombre entre ${f.min} et ${f.max}.`;
    if ((v === 'autre' || (Array.isArray(v) && v.includes('autre'))) && !String(d[f.id + '_autre'] || '').trim()) e[f.id] = 'Précisez votre réponse « Autre ».';
  }
  return e;
}

// Ne garde que les champs connus, avec des types et des longueurs contrôlés.
export function nettoyer(role, brut) {
  if (!FORMS[role]) non('Rôle inconnu.');
  const d = {}, s = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
  for (const f of champs(role)) {
    const v = brut?.[f.id], ok = x => (f.o || []).some(y => y[0] === x) || (f.autre && x === 'autre');
    if (f.t === 'one') { if (ok(v)) d[f.id] = v; }
    else if (f.t === 'many') d[f.id] = Array.isArray(v) ? [...new Set(v.filter(ok))] : [];
    else if (f.t === 'num') { if (v !== '' && v != null) d[f.id] = Number(v); }
    else d[f.id] = s(v, f.t === 'long' ? 2000 : 200);
    if (f.autre && (d[f.id] === 'autre' || d[f.id]?.includes?.('autre'))) d[f.id + '_autre'] = s(brut[f.id + '_autre'], 300);
  }
  const e = erreurs(champs(role), d), k = Object.keys(e)[0];
  if (d.email) d.email = d.email.toLowerCase();
  if (k) non(`${champs(role).find(f => f.id === k).l} : ${e[k]}`);
  return d;
}

// Jusqu'à la version 0.2, « végétarien » et « végan » étaient des niveaux de cacherout.
// On en fait un régime ; le niveau de cacherout, inconnu, est alors redemandé à la personne.
export function adapter(p) {
  if (!p) return p;
  const d = { ...p.d }, h = p.role === 'hote';
  if (d.cacher === 'vege' || d.cacher === 'vegan') { if (h) d.menus = d.menus || [d.cacher]; else d.regime = d.regime || d.cacher; delete d.cacher; }
  if (h && d.qui.includes('regime')) {
    d.qui = d.qui.filter(x => x !== 'regime');
    if (!d.qui.length) { d.qui = ['autre']; d.qui_autre = 'Personnes avec des restrictions alimentaires'; }
  }
  return { ...p, d };
}
export const incomplet = p => Object.keys(erreurs(champs(p.role), p.d)).length > 0;

// ---- Dates : un Shabbat est désigné par la date de son vendredi (AAAA-MM-JJ, heure de Paris).
export const aujourdhui = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());
export function vendredis(depuis, n = 10) {
  const d = new Date(depuis + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + (5 - d.getUTCDay() + 7) % 7);
  return Array.from({ length: n }, () => { const x = d.toISOString().slice(0, 10); d.setUTCDate(d.getUTCDate() + 7); return x; });
}

// ---- Conservation : un an à partir de l'inscription ou de la dernière reconduction.
// Passé ce délai, le profil n'est plus proposé tant que la personne n'a pas choisi. Rien n'est supprimé automatiquement.
export const echeance = p => { const [a, ...r] = (p.garde || p.accord).split('-'); return [+a + 1, ...r].join('-'); };
export const expire = (p, jour) => jour >= echeance(p);
const jours = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
// Alertes : le jour de l'échéance, 15 jours après, puis l'organisation au bout de 30 jours. Appelée régulièrement par le serveur.
export function rappeler(db, ctx) {
  for (const p of db.list('people')) {
    if (!expire(p, ctx.jour)) continue;
    const n = jours(echeance(p), ctx.jour), palier = n >= 30 ? 3 : n >= 15 ? 2 : 1;
    if ((p.rappel || 0) >= palier) continue;
    db.put('people', { ...p, rappel: palier });
    ctx.notifier(p.id, 'Un an a passé : reconduisez ou supprimez votre profil dans votre espace.');
    if (palier === 3) ctx.notifier('orga', "Un profil arrivé à échéance n'a pas reçu de réponse depuis 30 jours.");
  }
}

// ---- Compatibilité
const ACTIVES = ['attente', 'confirmee'];
export const active = p => ACTIVES.includes(p.etat);
const commun = (a, b) => a.some(x => b.includes(x));
export const placesLibres = (h, date, moments, props) => {
  const n = h.dates[date]?.n ?? 0;
  // Pour chaque moment, les invités déjà attendus ; on retient le moment le plus chargé.
  return n - Math.max(0, ...moments.map(m => props.filter(p => active(p) && p.hote === h.id && p.date === date && p.moments.includes(m)).reduce((s, p) => s + p.nb, 0)));
};

const OBS = ['repas', 'essaie', 'souple', 'strict'];
const NIVEAUX_OK = { non: null, alim: ['alim', 'sepcert', 'mehadrin'], sep: ['sep', 'sepcert', 'mehadrin'], sepcert: ['sepcert', 'mehadrin'], mehadrin: ['mehadrin'] };
// Un repas végan convient aussi à qui ne mange ni viande ni poisson, etc.
const REPAS_OK = { sansviande: ['sansviande', 'vege', 'vegan'], vege: ['vege', 'vegan'], vegan: ['vegan'] };

export function evaluer(h, g, date, props) {
  const a = h.d, b = g.d, r = [];
  const add = (k, s, t, bloque) => r.push({ k, s, t, bloque: !!bloque });
  const prises = props.filter(p => active(p) && p.invite === g.id && p.date === date).flatMap(p => p.moments);
  const moments = (h.dates[date]?.m || []).filter(m => (g.dates[date]?.m || []).includes(m) && !prises.includes(m));
  // Dormir sur place n'a de sens qu'avec le repas du vendredi ou du samedi.
  if (moments.length === 1 && moments[0] === 'nuit') moments.pop();
  moments.length ? add('Moment', 'ok', nomMoments(moments)) : add('Moment', 'non', 'Aucun moment commun à cette date', 1);

  const libres = placesLibres(h, date, moments, props);
  libres >= b.nb ? add('Places', 'ok', `${libres} libre(s) pour ${b.nb}`) : add('Places', 'non', `${Math.max(0, libres)} libre(s) pour ${b.nb}`, 1);

  const pied = b.trajet?.[0] === 'p', dep = x => x.cp.slice(0, 2);
  if (a.cp === b.cp) add('Trajet', 'ok', `Même code postal (${a.cp})`);
  else if (dep(a) === dep(b)) add('Trajet', 'voir', `${b.commune} vers ${a.commune} : ${libelle('invite', 'trajet', b)}`);
  else if (['75', '92', '93', '94'].includes(dep(a)) && ['75', '92', '93', '94'].includes(dep(b))) add('Trajet', 'voir', `${b.commune} vers ${a.commune} : ${libelle('invite', 'trajet', b)}`);
  else add('Trajet', 'non', `${b.commune} (${b.cp}) et ${a.commune} (${a.cp})${pied ? ', trajet à pied demandé' : ''}`);

  const ok = NIVEAUX_OK[b.cacher], lh = libelle('hote', 'cacher', a), lg = libelle('invite', 'cacher', b);
  if (!a.cacher || !b.cacher) add('Cacherout', 'voir', `Niveau à redemander à ${[!a.cacher && "l'hôte", !b.cacher && "l'invité"].filter(Boolean).join(' et à ')}`);
  else if (ok === null) add('Cacherout', 'ok', `Hôte : ${lh}`);
  else if (!ok || a.cacher === 'autre') add('Cacherout', 'voir', `Hôte : ${lh}. Invité : ${lg}`);
  else if (ok.includes(a.cacher)) add('Cacherout', b.certif ? 'voir' : 'ok', b.certif ? `Certification exigée : ${b.certif}` : `Hôte : ${lh}`);
  else add('Cacherout', 'non', `Hôte : ${lh}. Invité : ${lg}`);

  const mh = `Hôte : ${libelle('hote', 'menus', a)}`, mg = `Invité : ${libelle('invite', 'regime', b)}`;
  if (b.regime === 'omni') add('Régime', 'ok', "L'invité mange de tout");
  else if (!b.regime || !(a.menus || []).length) add('Régime', 'voir', `Réponse à redemander à ${[!(a.menus || []).length && "l'hôte", !b.regime && "l'invité"].filter(Boolean).join(' et à ')}`);
  else if (b.regime !== 'autre' && commun(REPAS_OK[b.regime], a.menus)) add('Régime', 'ok', mg);
  else add('Régime', b.regime === 'autre' || a.menus.includes('autre') ? 'voir' : 'non', `${mh}. ${mg}`);

  const i = OBS.indexOf(a.obs), j = OBS.indexOf(b.obs);
  if (i < 0 || j < 0) add('Observance', 'voir', 'Réponse libre à lire');
  else if (b.obsdiff === 'non' && (i > 1) !== (j > 1)) add('Observance', 'non', "L'invité refuse un niveau d'observance différent");
  else if (b.obs === 'strict' && i < 2) add('Observance', 'non', "L'invité demande une observance complète chez l'hôte");
  else if (b.obs === 'strict' && a.obs === 'souple') add('Observance', 'voir', "L'hôte peut recevoir des invités non pratiquants à la même table");
  else if (a.obs === 'strict' && j < 2) add('Observance', 'voir', "L'hôte demande l'observance complète chez lui");
  else if (b.obs === 'souple' && i < 2) add('Observance', 'voir', "L'invité doit pouvoir pratiquer sur place");
  else if (b.obsdiff === 'cond' && i !== j) add('Observance', 'voir', "L'invité pose des conditions");
  else add('Observance', 'ok', 'Réponses concordantes');

  const connus = props.some(p => p.etat === 'confirmee' && p.hote === h.id && p.invite === g.id && p.date < date);
  if (connus) add('Rencontre', 'ok', 'Se sont déjà rencontrés');
  else {
    const refus = [[a, "L'hôte"], [b, "L'invité"]].filter(([x]) => x.inconnu === 'non' || x.freq === 'connus').map(x => x[1]);
    const cond = [[a, "L'hôte"], [b, "L'invité"]].filter(([x]) => !['oui', 'non'].includes(x.inconnu)).map(([x, n]) => `${n} : ${libelle(x === a ? 'hote' : 'invite', 'inconnu', x).toLowerCase()}`);
    if (refus.length) add('Rencontre', 'non', `${refus.join(' et ')} ne veut que des personnes déjà connues`);
    else cond.length ? add('Rencontre', 'voir', cond.join('. ')) : add('Rencontre', 'ok', 'Prêts à se rencontrer');
  }

  if (a.age === b.age) add('Âge', 'ok', libelle('hote', 'age', a));
  else {
    const strict = [[a, "L'hôte"], [b, "L'invité"]].filter(([x]) => x.agepref === 'oui').map(x => x[1]);
    if (strict.length) add('Âge', 'non', `${strict.join(' et ')} ne souhaite que sa tranche d'âge`);
    else a.agepref === 'non' && b.agepref === 'non' ? add('Âge', 'ok', 'Aucune exigence') : add('Âge', 'voir', `Hôte ${libelle('hote', 'age', a)}, invité ${libelle('invite', 'age', b)}`);
  }

  const genre = ['homme', 'femme'].includes(b.etes), veut = a.qui.filter(x => ['homme', 'femme', 'tous'].includes(x));
  if (b.etes === 'enfants' || b.avec === 'enfants') a.qui.includes('enfants') ? add('Invités', 'ok', 'Enfants acceptés') : add('Invités', 'voir', "L'hôte n'a pas coché « avec enfants »");
  else if (genre && veut.length && !veut.includes('tous') && !veut.includes(b.etes)) add('Invités', 'non', `L'hôte accueille : ${libelle('hote', 'qui', a)}`);
  else if ((genre && veut.length) || (b.etes === 'couple' && a.qui.includes('couple'))) add('Invités', 'ok', 'Profil accepté');
  else add('Invités', 'voir', `L'hôte accueille : ${libelle('hote', 'qui', a)}`);

  const C = { seul: 'seul', couple: 'couple', famille: 'enfants' }[a.compo], pref = b.qui.filter(x => ['seul', 'couple', 'enfants'].includes(x));
  // « Hôte végétarien » : quelqu'un qui ne sert pas de viande, pas seulement qui sait s'adapter.
  const sert = a.menus || [], hv = !sert.includes('viande') && !sert.includes('sansviande') ? sert.filter(x => x === 'vege' || x === 'vegan') : [];
  const regime = b.qui.filter(x => ['vege', 'vegan'].includes(x));
  if (regime.length && !regime.some(x => commun(REPAS_OK[x], hv))) add('Hôte', 'voir', `L'invité préfère : ${libelle('invite', 'qui', b)}`);
  else if (pref.length && !pref.includes(C)) add('Hôte', 'voir', `L'invité préfère : ${libelle('invite', 'qui', b)}`);
  else if (commun(b.qui, ['homme', 'femme', 'autre']) && !b.qui.includes('tous')) add('Hôte', 'voir', `L'invité préfère : ${libelle('invite', 'qui', b)}. Le formulaire hôte ne demande pas le genre`);
  else add('Hôte', 'ok', libelle('hote', 'compo', a));

  const coutume = t => t.filter(x => x === 'ashk' || x === 'seph');
  if (b.types.includes('tous')) add('Ambiance', 'ok', 'Tout convient à l\'invité');
  else if (coutume(a.types).length && coutume(b.types).length && !commun(coutume(a.types), coutume(b.types))) add('Ambiance', 'voir', 'Coutumes ashkénazes et séfarades différentes');
  else commun(a.types, b.types) ? add('Ambiance', 'ok', 'Type de rencontre commun') : add('Ambiance', 'voir', `L'invité cherche : ${libelle('invite', 'types', b)}`);

  b.taille.includes('tous') || commun(a.taille, b.taille) ? add('Table', 'ok', libelle('hote', 'taille', a)) : add('Table', 'voir', `Hôte : ${libelle('hote', 'taille', a)}. Invité : ${libelle('invite', 'taille', b)}`);

  a.euros === '0' || +b.euros >= +a.euros ? add('Participation', 'ok', a.euros === '0' ? 'Aucune demandée' : `${a.euros} €`) : add('Participation', 'voir', a.euros === 'autre' ? `Hôte : ${a.euros_autre}` : `${a.euros} € demandés, ${b.euros} € possibles`);

  const nb = s => r.filter(x => x.s === s).length;
  return { criteres: r, moments, ok: nb('ok'), voir: nb('voir'), non: nb('non'), bloque: r.some(x => x.bloque) };
}

// ---- Ce que l'autre partie voit. Les coordonnées ne sortent qu'après double accord.
const prenom = n => n.split(/\s+/)[0];
const VUE = { hote: ['age', 'compo', 'taille', 'types', 'obs', 'cacher', 'menus', 'euros', 'desc', 'ambiance'], invite: ['age', 'etes', 'avec', 'types', 'obs', 'cacher', 'certif', 'regime', 'euros', 'desc'] };
const COURT = { age: 'Âge', compo: 'Reçoit en tant que', etes: 'Profil', avec: 'Vient', taille: 'Table', types: 'Rencontre', obs: 'Shabbat', cacher: 'Cacherout', menus: 'Repas possibles', regime: 'Régime', certif: 'Certifications', euros: 'Participation', desc: 'En quelques mots', ambiance: 'Ambiance' };
export function vueAutre(p, complet) {
  if (!p) return null;
  return {
    role: p.role, prenom: prenom(p.d.nom), commune: p.d.commune,
    lignes: VUE[p.role].map(k => [COURT[k], libelle(p.role, k, p.d)]).filter(x => x[1]),
    ...(complet && { nom: p.d.nom, email: p.d.email, tel: p.d.tel, syna: p.d.syna || '' }),
  };
}
const vueProp = (db, p, moi) => {
  const cote = p.hote === moi ? 'hote' : 'invite', lui = cote === 'hote' ? 'invite' : 'hote';
  return { id: p.id, date: p.date, moments: p.moments, nb: p.nb, etat: p.etat, cote, maReponse: p.rep[cote], autre: vueAutre(db.get('people', p[lui]), p.etat === 'confirmee') };
};

// ---- Actions. ctx = { jour, id(), chiffrer(mdp), verifier(mdp, stocke), estOrga(email, mdp), notifier(qui, texte), courrier(email, type, id), lien(jeton, type), bruler(jeton), changerOrga(mdp) }
// courrier envoie tout de suite un message de type 'confirmer', 'motdepasse' ou 'deja' ; lien rend l'identifiant attaché à un lien valide.
// notifier : `qui` est un identifiant de membre ou 'orga'. Le texte s'affiche sur un écran verrouillé : ni nom, ni pratique.
export const MDP_MIN = 12;
const mdpValide = m => typeof m === 'string' && m.length >= MDP_MIN && m.length <= 200 ? m : non(`Mot de passe : ${MDP_MIN} caractères au minimum.`);
const parEmail = (db, e) => db.list('people').find(p => p.d.email === e);
const PUBLIQUES = {
  inscrire(db, _, { role, d, accord, majeur, mdp }, ctx) {
    if (accord !== true) non('Votre accord explicite est nécessaire.');
    if (majeur !== true) non('Le réseau est réservé aux personnes majeures.');
    mdpValide(mdp);
    const net = nettoyer(role, d);
    // La réponse est la même que l'adresse soit connue ou non : seul son propriétaire l'apprend, par e-mail.
    const deja = parEmail(db, net.email);
    if (ctx.estOrga(net.email) || (deja && deja.emailOk !== false)) { ctx.courrier(net.email, 'deja'); return { attente: true }; }
    if (deja) db.del('people', deja.id); // Inscription jamais confirmée : la nouvelle la remplace.
    const p = { id: ctx.id(), role, d: net, dates: {}, statut: 'nouveau', note: '', verif: { ref: null, piece: null }, mdp: ctx.chiffrer(mdp), emailOk: false, cree: ctx.jour, accord: ctx.jour };
    db.put('people', p);
    ctx.courrier(net.email, 'confirmer', p.id);
    return { attente: true };
  },
  // `lien` : jeton reçu par e-mail. Le mot de passe reste exigé, pour qu'un tiers ne fasse pas confirmer une inscription à votre place.
  connecter(db, _, { email, mdp, lien }, ctx) {
    const e = String(email || '').trim().toLowerCase(), m = String(mdp || '').slice(0, 200);
    if (ctx.estOrga(e, m)) return { qui: { role: 'orga' } };
    const p = parEmail(db, e);
    if (!ctx.verifier(m, p?.mdp)) non('Adresse ou mot de passe incorrect.', 401);
    if (p.emailOk === false) {
      if (!lien || ctx.lien(lien, 'confirmer') !== p.id) { ctx.courrier(e, 'confirmer', p.id); non("Votre adresse n'est pas confirmée. Un nouveau lien vient de vous être envoyé par e-mail.", 403); }
      ctx.bruler(lien); confirmee(db, p, ctx);
    }
    return { qui: { role: 'membre', id: p.id } };
  },
  oublie(db, _, { email }, ctx) {
    const e = String(email || '').trim().toLowerCase(), p = parEmail(db, e);
    if (ctx.estOrga(e)) ctx.courrier(e, 'motdepasse', 'orga'); else if (p) ctx.courrier(e, 'motdepasse', p.id); else ctx.courrier(null);
    return {};
  },
  reinitialiser(db, _, { lien, email, mdp }, ctx) {
    const id = ctx.lien(lien, 'motdepasse') || non('Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.'), e = String(email || '').trim().toLowerCase();
    mdpValide(mdp);
    const p = id === 'orga' ? null : db.get('people', id) || non('Profil introuvable.', 404);
    if (p ? p.d.email !== e : !ctx.estOrga(e)) non("Ce lien a été envoyé à une autre adresse.");
    ctx.bruler(lien);
    if (!p) { ctx.changerOrga(ctx.chiffrer(mdp)); return { revoquer: 'orga', qui: { role: 'orga' } }; }
    const q = { ...p, mdp: ctx.chiffrer(mdp), provisoire: false };
    db.put('people', q); if (p.emailOk === false) confirmee(db, q, ctx);
    return { revoquer: id, qui: { role: 'membre', id } };
  },
};
const confirmee = (db, p, ctx) => { db.put('people', { ...p, emailOk: true }); ctx.notifier('orga', 'Une nouvelle inscription attend votre confirmation.'); };
// Une inscription dont l'adresse n'est pas confirmée au bout de 7 jours est effacée.
export const purger = (db, ctx) => db.list('people').filter(p => p.emailOk === false && jours(p.cree, ctx.jour) >= 7).forEach(p => db.del('people', p.id));
const clore = (db, id, motif, ctx) => db.list('props').filter(p => active(p) && (p.hote === id || p.invite === id)).forEach(p => {
  db.put('props', { ...p, etat: 'annulee', motif });
  ctx.notifier(p.hote === id ? p.invite : p.hote, 'Une rencontre a été annulée.');
});

const MEMBRE = {
  moi: (db, p) => ({ role: p.role, d: p.d, dates: p.dates, statut: p.statut, mail: !p.sansMail, echeance: echeance(p), piece: p.verif.piece, provisoire: !!p.provisoire, props: db.list('props').filter(x => x[p.role] === p.id).sort((a, b) => a.date < b.date ? -1 : 1).map(x => vueProp(db, x, p.id)) }),
  modifier(db, p, { d }, ctx) {
    // L'adresse sert d'identifiant et entre dans le calcul du mot de passe : elle ne change pas ici.
    const net = { ...nettoyer(p.role, d), email: p.d.email };
    const q = { ...p, d: net };
    // Un nouveau référent doit être contacté à son tour.
    if (['ref_nom', 'ref_role', 'ref_lieu', 'ref_contact'].some(k => net[k] !== p.d[k])) {
      q.verif = { ...p.verif, ref: null }; if (p.statut === 'valide') q.statut = 'nouveau';
      ctx.notifier('orga', 'Un référent a changé et doit être vérifié.');
    }
    db.put('people', q); return {};
  },
  motdepasse(db, p, { ancien, mdp }, ctx) {
    if (!ctx.verifier(String(ancien || ''), p.mdp)) non('Mot de passe actuel incorrect.');
    db.put('people', { ...p, mdp: ctx.chiffrer(mdpValide(mdp)), provisoire: false }); return { revoquer: p.id, qui: { role: 'membre', id: p.id } };
  },
  preferences(db, p, { mail }) { db.put('people', { ...p, sansMail: mail === false }); return {}; },
  reconduire(db, p, _, ctx) { db.put('people', { ...p, garde: ctx.jour, rappel: 0 }); return {}; },
  // Pièce d'identité : une image JPEG, uniquement si elle a été demandée, effacée dès la décision.
  deposer(db, p, { b64 }, ctx) {
    if (!['demandee', 'recue'].includes(p.verif.piece)) non("Aucune pièce d'identité n'est demandée.");
    if (typeof b64 !== 'string' || !b64.startsWith('/9j/') || b64.length > 2.5e6 || !/^[A-Za-z0-9+/]+=*$/.test(b64)) non('Image JPEG de 1,8 Mo au plus attendue.');
    db.put('pieces', { id: p.id, b64, jour: ctx.jour });
    db.put('people', { ...p, verif: { ...p.verif, piece: 'recue' } });
    ctx.notifier('orga', 'Une pièce attend votre vérification.'); return {};
  },
  dates(db, p, { date, m, n }, ctx) {
    if (!vendredis(ctx.jour).includes(date)) non('Date hors calendrier.');
    const ms = MOMENTS.map(x => x[0]).filter(x => Array.isArray(m) && m.includes(x)), dates = { ...p.dates };
    if (ms.length) {
      dates[date] = { m: ms };
      if (p.role === 'hote') { if (!(Number.isInteger(n) && n >= 1 && n <= 20)) non('Entre 1 et 20 places.'); dates[date].n = n; }
    } else delete dates[date];
    db.put('people', { ...p, dates }); return {};
  },
  repondre(db, p, { id, oui, motif }, ctx) {
    const x = db.get('props', id);
    if (!x || x[p.role] !== p.id) non('Proposition introuvable.', 404);
    if (x.etat !== 'attente') non("Cette proposition n'attend plus de réponse.");
    if (x.date < ctx.jour) non('Ce Shabbat est passé.');
    const rep = { ...x.rep, [p.role]: !!oui };
    db.put('props', { ...x, rep, etat: !oui ? 'declinee' : rep.hote && rep.invite ? 'confirmee' : 'attente', motif: oui ? x.motif : String(motif || '').slice(0, 500) });
    const lui = x[p.role === 'hote' ? 'invite' : 'hote'];
    if (!oui) { ctx.notifier('orga', 'Une proposition a été déclinée.'); ctx.notifier(lui, "Une proposition n'a pas abouti."); }
    else if (rep.hote && rep.invite) { ctx.notifier(lui, 'Votre rencontre est confirmée. Les coordonnées sont disponibles.'); ctx.notifier('orga', 'Une rencontre est confirmée.'); }
    return {};
  },
  annuler(db, p, { id, motif }, ctx) {
    const x = db.get('props', id);
    if (!x || x[p.role] !== p.id) non('Proposition introuvable.', 404);
    if (!active(x)) non('Déjà close.');
    db.put('props', { ...x, etat: 'annulee', motif: String(motif || '').slice(0, 500) });
    ctx.notifier(x[p.role === 'hote' ? 'invite' : 'hote'], 'Une rencontre a été annulée.'); ctx.notifier('orga', 'Une rencontre a été annulée.'); return {};
  },
  exporter: (db, p) => { const { mdp, ...reste } = p; return { ...reste, propositions: MEMBRE.moi(db, p).props }; },
  supprimer(db, p, _, ctx) { clore(db, p.id, 'Compte supprimé', ctx); db.del('pieces', p.id); db.del('people', p.id); return { sorti: true }; },
};
// Ce qui empêche encore la confirmation d'une inscription.
export const manque = p => p.emailOk === false ? "L'adresse e-mail n'est pas encore confirmée." : p.verif.ref !== 'ok' ? "Le référent n'a pas encore donné un avis favorable." : ['demandee', 'recue'].includes(p.verif.piece) ? "La pièce d'identité n'est pas encore vérifiée." : '';
const ORGA = {
  tout: db => ({ people: db.list('people').map(({ mdp, ...p }) => p), props: db.list('props') }),
  referent(db, _, { id, avis }, ctx) {
    const p = db.get('people', id) || non('Profil introuvable.', 404);
    if (!['ok', 'non', null].includes(avis)) non('Avis inconnu.');
    db.put('people', { ...p, verif: { ...p.verif, ref: avis, refLe: avis && ctx.jour } }); return {};
  },
  piece(db, _, { id, decision }, ctx) {
    const p = db.get('people', id) || non('Profil introuvable.', 404);
    if (!['demandee', 'ok', null].includes(decision)) non('Décision inconnue.');
    if (decision === 'ok' && p.verif.piece !== 'recue') non('Aucune pièce reçue.');
    db.del('pieces', id);
    db.put('people', { ...p, verif: { ...p.verif, piece: decision, pieceLe: decision && ctx.jour } });
    if (decision === 'demandee') ctx.notifier(id, 'Une vérification vous est demandée dans votre espace.');
    return {};
  },
  voirpiece: (db, _, { id }) => ({ b64: (db.get('pieces', id) || non('Aucune pièce.', 404)).b64 }),
  statut(db, _, { id, statut }, ctx) {
    const p = db.get('people', id) || non('Profil introuvable.', 404);
    if (!['nouveau', 'valide', 'suspendu'].includes(statut)) non('Statut inconnu.');
    if (statut === 'valide') { const m = manque(p); if (m) non(m); ctx.notifier(id, 'Votre inscription est confirmée. Indiquez vos dates.'); }
    else clore(db, id, 'Profil suspendu', ctx);
    db.put('people', { ...p, statut }); return {};
  },
  noter(db, _, { id, note }) { const p = db.get('people', id) || non('Profil introuvable.', 404); db.put('people', { ...p, note: String(note || '').slice(0, 2000) }); return {}; },
  proposer(db, _, { hote, invite, date, force }, ctx) {
    const h = db.get('people', hote), g = db.get('people', invite);
    if (h?.role !== 'hote' || g?.role !== 'invite') non('Profil introuvable.', 404);
    if (h.statut !== 'valide' || g.statut !== 'valide') non('Les deux profils doivent être validés.');
    if (expire(h, ctx.jour) || expire(g, ctx.jour)) non("Un des deux profils est arrivé à échéance et n'a pas été reconduit.");
    if (!vendredis(ctx.jour).includes(date)) non('Date hors calendrier.');
    const e = evaluer(h, g, date, db.list('props'));
    if (e.bloque) non('Moment ou nombre de places incompatible.');
    if (e.non && !force) non('Des critères sont incompatibles.');
    db.put('props', { id: ctx.id(), hote, invite, date, moments: e.moments, nb: g.d.nb, etat: 'attente', rep: { hote: null, invite: null }, motif: '', cree: ctx.jour });
    [hote, invite].forEach(i => ctx.notifier(i, 'Une proposition vous attend.')); return {};
  },
  retirer(db, _, { id }, ctx) { const x = db.get('props', id) || non('Proposition introuvable.', 404); if (!active(x)) non('Déjà close.'); db.put('props', { ...x, etat: 'annulee', motif: "Retirée par l'organisation" }); [x.hote, x.invite].forEach(i => ctx.notifier(i, 'Une proposition a été retirée.')); return {}; },
  recoder(db, _, { id, mdp }, ctx) { const p = db.get('people', id) || non('Profil introuvable.', 404); db.put('people', { ...p, mdp: ctx.chiffrer(mdpValide(mdp)), provisoire: true }); return { revoquer: id }; },
  effacer(db, _, { id }, ctx) { if (!db.get('people', id)) non('Profil introuvable.', 404); clore(db, id, 'Compte supprimé', ctx); db.del('pieces', id); db.del('people', id); return { revoquer: id }; },
};

const a = (t, k) => Object.prototype.hasOwnProperty.call(t, k) && t[k];
export function agir(base, qui, action, args, ctx) {
  const db = { ...base, get: (t, id) => t === 'people' ? adapter(base.get(t, id)) : base.get(t, id), list: t => t === 'people' ? base.list(t).map(adapter) : base.list(t) };
  args = args && typeof args === 'object' ? args : {};
  if (a(PUBLIQUES, action)) return PUBLIQUES[action](db, null, args, ctx);
  if (a(MEMBRE, action)) {
    const p = qui?.role === 'membre' && db.get('people', qui.id);
    return p ? MEMBRE[action](db, p, args, ctx) : non('Connexion nécessaire.', 401);
  }
  if (a(ORGA, action)) return qui?.role === 'orga' ? ORGA[action](db, null, args, ctx) : non("Réservé à l'organisation.", 403);
  non('Action inconnue.', 404);
}
