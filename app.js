import { api, demo, deriver } from './api.js';
import { FORMS, MOMENTS, champs, libelle, erreurs, evaluer, vendredis, aujourdhui, momentsHabituels, nomMoments, active, manque, echeance, expire, incomplet, lieu, SEUIL, MDP_MIN } from './core.js';

const $ = s => document.querySelector(s), vue = $('#vue');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const jourLong = d => new Date(d + 'T12:00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ');
const jourAn = d => `${jourLong(d)} ${d.slice(0, 4)}`;
const ETATS = { attente: 'En attente', confirmee: 'Confirmée', declinee: 'Déclinée', annulee: 'Annulée', nouveau: 'À confirmer', valide: 'Confirmé', suspendu: 'Suspendu' };
const et = e => `<span class="et ${esc(e)}">${ETATS[e]}</span>`;
let E = { qui: null, organisateur: "l'organisation", contact: '' }, moi = null, orga = null, code = null, motif = null;
const ui = { onglet: 'rapprocher', date: null, role: '', sur: null, mois: 0 };

// Brouillon du formulaire : dans l'onglet seulement, effacé à sa fermeture.
let B = null;
const garder = () => { try { B ? sessionStorage.setItem('brouillon6', JSON.stringify({ ...B, mdp: undefined })) : sessionStorage.removeItem('brouillon6'); } catch {} };
try { B = JSON.parse(sessionStorage.getItem('brouillon6')); } catch {}

let minuteur;
const avis = t => { $('#avis').textContent = t; clearTimeout(minuteur); minuteur = setTimeout(() => $('#avis').textContent = '', 5000); };
const copier = async t => { try { await navigator.clipboard.writeText(t); avis('Copié.'); } catch { avis('Copie refusée par le navigateur. Sélectionnez le texte.'); } };

// ---------------------------------------------------------------- Accueil
const TABLE = `<svg viewBox="0 0 640 520" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="Une table de Shabbat : deux bougies, deux hallot sous un napperon, une coupe de kiddoush">
<defs><radialGradient id="h"><stop offset="0" stop-color="#f3b65a" stop-opacity=".55"/><stop offset="1" stop-color="#f3b65a" stop-opacity="0"/></radialGradient>
<linearGradient id="a" x2="1"><stop offset="0" stop-color="#f7e2b4"/><stop offset=".45" stop-color="#d39a3a"/><stop offset="1" stop-color="#8d5a18"/></linearGradient>
<linearGradient id="p" x2="0" y2="1"><stop offset="0" stop-color="#d98b3d"/><stop offset="1" stop-color="#8a431a"/></linearGradient></defs>
<path fill="#4a0e0e" d="M330 0h230v250H330z"/><path fill="#2c1030" d="M344 0h202v236H344z"/><path fill="#4a0e0e" d="M440 0h10v236h-10zM344 110h202v10H344z"/>
<g fill="#f6dfb0"><circle cx="385" cy="50" r="2.6"/><circle cx="496" cy="78" r="2.6"/><circle cx="478" cy="160" r="2.2"/><circle cx="395" cy="172" r="2.2"/><circle cx="526" cy="30" r="2"/></g>
<circle cx="215" cy="150" r="230" fill="url(#h)"/>
<path fill="#9a4823" d="M0 372q320-34 640 0v148H0z"/><path fill="#fdf6ee" d="M0 352q320-34 640 0v104q-20 20-40 0t-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0z"/><path fill="#ead6c8" d="M0 412q320-22 640 0v44q-20 20-40 0t-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0-40 0z"/>
<g transform="translate(24)"><g id="bg"><ellipse cx="160" cy="374" rx="58" ry="10" fill="#d9bfae"/><path fill="url(#a)" d="M112 366q48-24 96 0q-6 10-48 10t-48-10zM150 268h20l5 26-9 14 9 22-4 30h-22l-4-30 9-22-9-14zM136 262h48l-7 12h-34z"/><path fill="#fff8ec" d="M147 156h26v106h-26z"/><path fill="#e7cfb4" d="M163 156h10v106h-10z"/><path fill="#f0b64c" d="M160 88c21 28 20 58 0 64-20-6-21-36 0-64z"/><path fill="#fff3cf" d="M160 116c9 14 9 28 0 32-9-4-9-18 0-32z"/></g>
<use href="#bg" x="100"/></g>
<ellipse cx="426" cy="384" rx="112" ry="13" fill="#d9bfae"/><g fill="url(#p)"><ellipse cx="372" cy="356" rx="42" ry="25"/><ellipse cx="482" cy="356" rx="42" ry="25"/><ellipse cx="404" cy="344" rx="36" ry="28"/><ellipse cx="450" cy="344" rx="36" ry="28"/></g><g fill="none" stroke="#f0bd78" stroke-width="4" stroke-linecap="round"><path d="M348 348q14-14 32-6M470 340q18-6 32 8"/></g>
<path fill="#661414" d="M352 366q10-56 74-60 64 4 74 60-74 18-148 0z"/><path fill="none" stroke="#d39a3a" stroke-width="3" d="M363 360q12-42 63-45 51 3 63 45"/><path fill="none" stroke="#d39a3a" stroke-width="3" d="M426 326l16 26h-32zM426 360l16-26h-32z"/>
<ellipse cx="586" cy="392" rx="40" ry="8" fill="#d9bfae"/><path fill="url(#a)" d="M554 282h64q2 58-24 66v26l20 12q-28 10-56 0l20-12v-26q-26-8-24-66z"/><ellipse cx="586" cy="282" rx="32" ry="8" fill="#4a0e0e"/><path fill="none" stroke="#8d5a18" stroke-width="2.5" d="M558 306q28 10 56 0"/></svg>`;

const accueil = () => `<div class="une"><div><h1>Personne ne devrait avoir à passer Shabbat seul</h1><p>Un réseau pour des personnes juives souhaitant se réunir Shabbat. Familles, personnes seules, convertis, en conversion ou de retour à la pratique.</p><div class="r"><a class="b" href="#etre-recu">Être reçu</a><a class="b" href="#recevoir">Recevoir</a></div></div>${TABLE}</div>
<div class="page"><h2>De l'inscription à la table</h2><ol class="etapes">${[['Vous répondez', 'Distance, cacherout, observance, coutumes, et les dates qui vous conviennent.'], ['Votre référent est contacté', 'Rabbin, président de communauté ou autre. Puis votre inscription est confirmée à la main.'], ['On vous présente un profil', "Prénom, commune et pratiques. Pas de coordonnées à ce stade."], ['Vous acceptez tous les deux', 'Alors seulement, les coordonnées sont échangées.']].map(x => `<li><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('')}</ol></div>
<div class="deux"><section><div class="cadre"><h2>Recevoir</h2><p>Il n'est pas nécessaire d'avoir l'habitude d'accueillir, ni de connaître tous les chants. Vous pouvez recevoir si vous êtes :</p><ul><li>une famille avec une place à sa table</li><li>un groupe d'amis</li><li>un couple</li><li>une personne vivant seule</li></ul><a href="#recevoir">Devenir hôte</a></div></section>
<section><div class="cadre"><h2>Être reçu</h2><p>Il n'est pas nécessaire de maîtriser les règles et les traditions. Cela vous concerne si :</p><ul><li>vous êtes converti ou en cours de conversion</li><li>vous approfondissez votre pratique</li><li>votre famille ne célèbre pas Shabbat</li><li>vous venez d'arriver, sans communauté</li><li>vous cherchez un repas occasionnel</li></ul><a href="#etre-recu">Trouver une table</a></div></section></div>`;

// ---------------------------------------------------------------- Formulaire
const champ = (f, d, e) => {
  const v = d[f.id], er = e[f.id] ? `<p class="err" id="e-${f.id}">${e[f.id]}</p>` : '', ds = e[f.id] ? ` aria-describedby="e-${f.id}" aria-invalid="true"` : '';
  const aide = f.aide ? `<p class="aide">${f.aide}</p>` : '', opt = f.req ? '' : ' <span class="doux petit">(facultatif)</span>';
  if (f.t === 'many') {
    const os = [...f.o, ['autre', 'Autre']], est = x => (v || []).includes(x);
    return `<fieldset id="f-${f.id}"${ds}><legend>${f.l}${opt} <span class="doux petit">Plusieurs réponses possibles</span></legend>${aide}<div class="choix">${os.map(([k, l]) => `<label><input type="checkbox" name="${f.id}" id="${f.id}-${k}" value="${k}"${est(k) ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div><input name="${f.id}_autre" id="${f.id}_autre" aria-label="Précisez : ${esc(f.l)}" placeholder="Précisez" maxlength="300" value="${esc(d[f.id + '_autre'])}"${est('autre') ? '' : ' hidden'}>${er}</fieldset>`;
  }
  const at = `id="${f.id}" name="${f.id}"${ds}${f.ac ? ` autocomplete="${f.ac}"` : ''}`;
  return `<div id="f-${f.id}"><label class="l" for="${f.id}">${f.l}${opt}</label>${aide}${f.t === 'long' ? `<textarea ${at} maxlength="2000">${esc(v)}</textarea>` : `<input ${at} maxlength="200" type="${{ cp: 'text', num: 'number' }[f.t] || f.t}"${f.t === 'cp' ? ' inputmode="numeric"' : ''}${f.t === 'num' ? ` min="${f.min}" max="${f.max}"` : ''} value="${esc(v)}"${f.id === 'email' && B.edition ? ' readonly' : ''}>${f.id === 'email' && B.edition ? `<p class="aide" style="margin-top:6px">Pour changer d'adresse, contactez ${esc(E.organisateur)}.</p>` : ''}`}${er}</div>`;
};
// ---------------------------------------------------------------- Calendrier, commun à l'inscription et à l'espace membre
const nomMois = m => { const t = new Date(m + '-15T12:00:00Z').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }); return t[0].toUpperCase() + t.slice(1); };
const decale = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
function calendrier(role, d, dates) {
  const V = vendredis(aujourdhui()), M = [...new Set(V.map(x => x.slice(0, 7)))], i = ui.mois = Math.min(ui.mois, M.length - 1), h = role === 'hote';
  // Une ligne par semaine dont le vendredi tombe dans le mois affiché.
  const c = (x, m) => `<span${x.slice(0, 7) === m ? '' : ' class="hors"'}>${+x.slice(8)}</span>`;
  const semaine = (v, m) => `<div class="sem">${[-4, -3, -2, -1].map(n => c(decale(v, n), m)).join('')}<button type="button" data-a="jour" data-d="${v}" aria-pressed="${!!dates[v]}" aria-label="Shabbat du ${jourLong(v)}">${c(v, m)}${c(decale(v, 1), m)}</button>${c(decale(v, 2), m)}</div>`;
  const nav = (k, l, t) => `<button type="button" class="b m s" data-a="mois" data-k="${k}" aria-label="${t}"${M[k] ? '' : ' disabled'}>${l}</button>`;
  const choisies = V.filter(x => dates[x]);
  return `<div class="agenda"><div class="mois"><div class="tete">${nav(i - 1, '&#8592;', 'Mois précédent')}<b aria-live="polite">${nomMois(M[i])}</b>${nav(i + 1, '&#8594;', 'Mois suivant')}</div><div class="sem js" aria-hidden="true">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div>${V.filter(x => x.startsWith(M[i])).map(v => semaine(v, M[i])).join('')}</div>
<div><h3>${choisies.length ? `${choisies.length} Shabbat choisi${choisies.length > 1 ? 's' : ''}` : 'Aucune date choisie'}</h3>${choisies.length ? '' : `<p class="doux">Touchez un Shabbat dans le calendrier, puis précisez les moments où vous pouvez ${h ? 'recevoir' : 'venir'}.</p>`}
<div class="cal">${choisies.map(x => `<div data-date="${x}"><b>${jourLong(x)}</b><div class="mom">${MOMENTS.map(([k, l]) => `<label><input type="checkbox" id="d-${x}-${k}" value="${k}"${dates[x].m.includes(k) ? ' checked' : ''}>${l}</label>`).join('')}</div>${h ? `<label class="nb">Places <input type="number" id="n-${x}" min="1" max="20" value="${dates[x].n}"></label>` : ''}</div>`).join('')}</div></div></div>`;
}
// Un Shabbat ajouté reprend les moments habituels de la personne.
const parDefaut = (role, d) => { const m = momentsHabituels(d), n = +d.places; return { m: m.length ? m : ['ven'], ...(role === 'hote' && { n: n >= 1 && n <= 20 ? n : 1 }) }; };
// En modification, les dates se règlent dans l'espace, pas dans le formulaire.
const etapesDe = (role, edition) => FORMS[role].filter(x => !edition || !x.dates);
function formulaire(role, edition) {
  if (B?.role !== role || !!B.edition !== !!edition) { B = { role, edition: !!edition, i: 0, d: edition ? structuredClone(moi.d) : {}, dates: {}, e: {} }; ui.mois = 0;
    // Une modification commence à la première page où il manque une réponse.
    if (edition) { const m = etapesDe(role, 1).findIndex(x => Object.keys(erreurs(x.f, B.d)).length); if (m > 0) B.i = m; } }
  const S = etapesDe(role, edition), s = S[B.i], fin = B.i === S.length - 1;
  return `<div class="page etroit"><h1>${edition ? 'Modifier mes réponses' : role === 'hote' ? 'Recevoir Shabbat' : 'Être reçu Shabbat'}</h1>
<ol class="avance">${S.map((x, i) => `<li class="${i <= B.i ? 'fait' : ''}"${i === B.i ? ' aria-current="step"' : ''}><span>${x.titre}</span></li>`).join('')}</ol>
<form id="form" novalidate>${s.aide ? `<p class="note">${s.aide}</p>` : ''}${s.dates ? calendrier(role, B.d, B.dates) : s.f.map(f => champ(f, B.d, B.e)).join('')}
${fin && !edition ? `<div id="f-_mdp"><label class="l" for="_mdp">Choisissez un mot de passe</label><p class="aide">${MDP_MIN} caractères au minimum. Un e-mail de confirmation partira à ${esc(B.d.email)}.</p><input id="_mdp" name="_mdp" type="password" autocomplete="new-password" maxlength="200" value="${esc(B.mdp)}">${B.e._mdp ? `<p class="err">${B.e._mdp}</p>` : ''}</div><div class="note"><h3>Votre accord</h3><p>Vos réponses révèlent vos convictions religieuses. Elles servent uniquement à vous proposer des rencontres. L'organisation les lit en entier et contacte votre référent ; la personne proposée voit votre prénom, votre commune et vos pratiques ; vos coordonnées ne lui sont transmises qu'après votre accord mutuel. <a href="#donnees">Vos données</a></p>
<label class="coche"><input type="checkbox" name="_accord" id="_accord"${B.accord ? ' checked' : ''}><span>J'accepte que mes réponses, y compris sur ma pratique religieuse, soient utilisées pour ces mises en relation.</span></label><label class="coche"><input type="checkbox" name="_majeur" id="_majeur"${B.majeur ? ' checked' : ''}><span>J'ai 18 ans ou plus.</span></label>${B.e._ ? `<p class="err">${B.e._}</p>` : ''}</div>` : ''}
<div class="r">${B.i ? '<button type="button" class="b s" data-a="recule">Retour</button>' : ''}<button class="b">${!fin ? 'Continuer' : edition ? 'Enregistrer' : "S'inscrire"}</button>${edition ? '<a class="b s" href="#mon-espace" data-a="jeter">Abandonner</a>' : ''}</div></form></div>`;
}
const lireForm = () => {
  if (!B || !$('#form')) return;
  for (const f of etapesDe(B.role, B.edition)[B.i].f) {
    if (f.t === 'many') B.d[f.id] = [...document.querySelectorAll(`[name="${f.id}"]:checked`)].map(x => x.value);
    else B.d[f.id] = $('#' + f.id).value.trim();
    if (f.t === 'many') B.d[f.id + '_autre'] = $(`#${f.id}_autre`).value;
  }
  if ($('#_accord')) { B.accord = $('#_accord').checked; B.majeur = $('#_majeur').checked; B.mdp = $('#_mdp').value; }
  garder();
};
async function soumettre() {
  lireForm();
  const S = etapesDe(B.role, B.edition); B.e = erreurs(S[B.i].f, B.d);
  const fin = B.i === S.length - 1;
  if (fin && !B.edition && !(B.accord && B.majeur)) B.e._ = 'Les deux cases sont nécessaires pour vous inscrire.';
  if (fin && !B.edition && (B.mdp || '').length < MDP_MIN) B.e = { _mdp: `${MDP_MIN} caractères au minimum.`, ...B.e };
  if (Object.keys(B.e).length) { garder(); dessiner(); const k = Object.keys(B.e)[0]; (k === '_' ? $('#_accord') : $(`#f-${k} input, #f-${k} textarea`)).focus(); return; }
  if (!fin) { B.i++; garder(); dessiner(); haut(); return; }
  if (B.edition) { await api('modifier', { d: B.d }); B = null; garder(); avis('Réponses enregistrées.'); return aller('mon-espace'); }
  const adresse = B.d.email.trim();
  await api('inscrire', { role: B.role, d: B.d, dates: B.dates, accord: B.accord, majeur: B.majeur, mdp: await deriver(B.d.email, B.mdp) });
  B = null; garder(); if (demo) demo.notes(); envoyeA = adresse; aller('verifier');
}

// ---------------------------------------------------------------- Connexion et données
let envoyeA = '';
const champMail = '<div><label class="l" for="email">Adresse e-mail</label><input id="email" type="email" autocomplete="username" required></div>';
const connexion = () => { const c = route() === 'confirmer'; return `<div class="page etroit"><h1>${c ? 'Confirmez votre adresse' : 'Connexion'}</h1>${c ? '<p>Entrez votre adresse et le mot de passe choisi à l\'inscription. Votre adresse sera alors confirmée.</p>' : ''}<form id="cx">${champMail}<div><label class="l" for="mdp">Mot de passe</label><input id="mdp" type="password" autocomplete="current-password" required></div><div class="r"><button class="b">${c ? 'Confirmer et entrer' : 'Se connecter'}</button><a class="b s" href="#oublie">Mot de passe oublié</a></div></form></div>`; };
const verifier = () => `<div class="page etroit"><h1>Consultez vos e-mails</h1><p>${envoyeA ? `Un message vient de partir à <b>${esc(envoyeA)}</b>.` : 'Un message vient de vous être envoyé.'} Ouvrez le lien qu'il contient pour terminer. Regardez aussi dans les indésirables.</p>${demo ? '<div class="r"><button class="b" data-a="demo-lien">Ouvrir le lien reçu (démonstration)</button></div>' : `<p class="doux">Rien reçu ? Connectez-vous avec votre mot de passe : un nouveau lien partira. En cas de difficulté, contactez ${esc(E.organisateur)}${E.contact ? ` (${esc(E.contact)})` : ''}.</p><div class="r"><a class="b s" href="#connexion">Connexion</a></div>`}</div>`;
const oublie = () => `<div class="page etroit"><h1>Mot de passe oublié</h1><p>Si cette adresse a un compte, un lien valable une heure vous sera envoyé.</p><form id="ou">${champMail}<div class="r"><button class="b">Recevoir le lien</button><a class="b s" href="#connexion">Retour</a></div></form></div>`;
const nouveau = () => `<div class="page etroit"><h1>Nouveau mot de passe</h1><form id="nv">${champMail}<div><label class="l" for="mdp">Nouveau mot de passe (${MDP_MIN} caractères au minimum)</label><input id="mdp" type="password" autocomplete="new-password" minlength="${MDP_MIN}" maxlength="200" required></div><div class="r"><button class="b">Enregistrer et entrer</button></div></form></div>`;
const installation = () => `<div class="page etroit"><h1>Accès de l'organisation</h1><p>Le code d'installation figure dans le journal du serveur. Il ne sert qu'une fois.</p><form id="in"><div><label class="l" for="i-code">Code d'installation</label><input id="i-code" autocomplete="off" required></div><div><label class="l" for="i-email">Adresse e-mail</label><input id="i-email" type="email" autocomplete="username" required></div><div><label class="l" for="i-mdp">Mot de passe (16 caractères au minimum)</label><input id="i-mdp" type="password" autocomplete="new-password" minlength="16" required></div><div class="r"><button class="b">Créer l'accès</button></div></form></div>`;
const donnees = () => `<div class="page etroit"><h1>Vos données</h1>
<div class="pan"><h2>Ce qui est demandé et pourquoi</h2><p>Votre identité, vos coordonnées, votre commune et votre quartier, vos disponibilités et vos pratiques, dans le seul but de proposer des rencontres compatibles. La pratique religieuse est une donnée sensible : elle n'est traitée qu'avec votre accord explicite (<a href="https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre2#Article9">article 9 du RGPD</a>).</p></div>
<div class="pan"><h2>Qui voit quoi</h2><dl><dt>L'organisation</dt><dd>Toutes vos réponses, dont votre quartier et, si vous la donnez après la confirmation, votre adresse exacte.</dd><dt>Votre référent</dt><dd>Il est contacté pour confirmer qu'il vous connaît. Il apprend donc votre inscription, mais ne voit pas vos réponses.</dd><dt>La personne proposée</dt><dd>Prénom, commune, tranche d'âge, pratiques et textes de présentation.</dd><dt>Après double accord</dt><dd>En plus : nom, e-mail, téléphone, synagogue. L'invité voit aussi l'adresse de l'hôte, si elle est renseignée.</dd><dt>Le public</dt><dd>Rien.</dd></dl></div>
<div class="pan"><h2>Référent et pièce d'identité</h2><p>Un référent est demandé à chaque inscription, car des personnes en accueillent d'autres chez elles. Prévenez-le avant de donner son nom.</p><p>Une pièce d'identité n'est demandée que si un doute subsiste. Elle est déposée dans un dossier privé, lue par l'organisation seule et effacée dès la vérification, ou au bout de 30 jours. Seuls le résultat et la date sont gardés.</p></div>
<div class="pan"><h2>Durée de conservation</h2><p>Votre profil est conservé un an. Vous êtes ensuite alerté dans votre espace, par e-mail, et par notification si vous l'avez activée, pour le reconduire ou le supprimer. En attendant votre choix, il n'est plus proposé. Sans réponse après 30 jours, l'organisation est prévenue pour vous contacter ou supprimer le profil.</p></div>
<div class="pan"><h2>Hébergement</h2><p>Les données sont enregistrées chez Google (Sheets et Drive), dans un espace réservé à l'organisation. L'écran de l'application est hébergé par GitHub, qui ne reçoit aucune réponse. Les notifications passent par le service de votre navigateur, sans leur texte. Les e-mails partent du compte Google de l'organisation, sans nom ni pratique religieuse. Pour vérifier une distance, l'organisation peut ouvrir Google Maps avec les deux adresses ou quartiers, sans les noms.</p></div>
<div class="pan"><h2>Vos droits</h2><p>Depuis votre espace, vous pouvez corriger vos réponses, en obtenir une copie et supprimer votre compte. La suppression vaut retrait de votre accord et annule les rencontres en cours. Vous pouvez aussi saisir la <a href="https://www.cnil.fr/fr/plaintes">CNIL</a>.</p><dl><dt>Responsable</dt><dd>${esc(E.responsable)}</dd><dt>Contact</dt><dd>${esc(E.contact)}</dd></dl></div></div>`;

// ---------------------------------------------------------------- Notifications et installation
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installee = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let sw = null, abo = null, invite = null;
const pret = demo || !('serviceWorker' in navigator) ? Promise.resolve() : navigator.serviceWorker.register('sw.js').then(async x => { sw = x; abo = await x.pushManager?.getSubscription(); }).catch(() => {});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; if (E.qui) dessiner(); });
navigator.serviceWorker?.addEventListener('message', e => { if (e.data === 'actualiser') tenter(charger); });
const octets = c => Uint8Array.from(atob(c.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0));
function panNotif() {
  const inst = invite && !installee ? '<button class="b m s" data-a="installer">Installer l\'application</button>' : '';
  const corps = demo ? "<p>Dans la démonstration, les notifications s'affichent en bas de l'écran.</p>"
    : iOS && !installee ? "<p>Sur iPhone et iPad, installez d'abord l'application : dans Safari, touchez Partager, puis « Sur l'écran d'accueil ». Ouvrez-la ensuite depuis son icône pour activer les notifications.</p>"
    : !sw?.pushManager || !('Notification' in window) ? '<p>Ce navigateur ne permet pas les notifications.</p>'
    : Notification.permission === 'denied' ? '<p>Les notifications sont bloquées. Autorisez-les dans les réglages du navigateur ou du téléphone.</p>'
    : abo ? '<p>Les notifications sont actives sur cet appareil.</p><div class="r"><button class="b m s" data-a="push-non">Désactiver</button>' + inst + '</div>'
    : '<p>Soyez prévenu dès qu\'il y a du nouveau.</p><div class="r"><button class="b m" data-a="push-oui">Activer les notifications</button>' + inst + '</div>';
  return `<section class="pan"><h2>Notifications</h2><label class="coche"><input type="checkbox" id="pref-mail"${(E.qui === 'orga' ? E.mail : moi?.mail) === false ? '' : ' checked'}><span>M'alerter par e-mail</span></label>${corps}<p class="doux petit">Aucun nom ni aucune pratique n'y figure. Aucune alerte ne part du vendredi 15 h au samedi 23 h 30, heure de Paris.</p></section>`;
}
const oublierAppareil = async () => { if (!abo) return; await api('desabonner', { url: abo.endpoint }).catch(() => {}); await abo.unsubscribe().catch(() => {}); abo = null; };

// ---------------------------------------------------------------- Pièce d'identité
// L'image est réduite et réencodée ici : les métadonnées (lieu, appareil) ne partent pas.
const enJpeg = f => new Promise((ok, ko) => {
  const l = new FileReader(), i = new Image(), rate = () => ko(new Error('Image illisible. Essayez une photo JPEG ou PNG.'));
  l.onerror = i.onerror = rate; l.onload = () => { i.src = l.result; };
  i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .82).split(',')[1]); };
  l.readAsDataURL(f);
});
const pieceFictive = () => { const c = document.createElement('canvas'); c.width = 640; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#ead6c8'; x.fillRect(0, 0, 640, 400); x.fillStyle = '#661414'; x.font = '600 34px sans-serif'; x.fillText('Pièce fictive', 40, 80); x.font = '24px sans-serif'; x.fillText('Démonstration, sans valeur', 40, 125); return c.toDataURL('image/jpeg', .8).split(',')[1]; };
const panPiece = () => ({
  demandee: `<section class="note"><h2>Pièce d'identité demandée</h2><p>${esc(E.organisateur[0].toUpperCase() + E.organisateur.slice(1))} a besoin d'une vérification. Photographiez la face qui porte votre photo. Vous pouvez masquer le numéro du document. L'image est lue par l'organisation seule, puis effacée définitivement dès la vérification.</p>${demo ? '<div class="r"><button class="b" data-a="piece-fictive">Déposer une pièce fictive</button></div>' : '<label class="l" for="piece">Photo de la pièce</label><input id="piece" type="file" accept="image/*">'}</section>`,
  recue: '<p class="note">Votre pièce d\'identité est reçue. Elle sera effacée après vérification.</p>',
})[moi.piece] || '';

// ---------------------------------------------------------------- Échéance d'un an
const boutonSuppr = m => `<button class="b s${m || ''}" data-a="suppr">${ui.sur === 'moi' ? 'Confirmer la suppression définitive' : 'Supprimer mon compte'}</button>`;
const panEcheance = () => moi.echeance && aujourdhui() >= moi.echeance ? `<section class="note"><h2>Un an a passé</h2><p>Vos données sont conservées un an. Voulez-vous reconduire votre profil pour une année, ou le supprimer ? D'ici là, aucune nouvelle proposition ne vous sera faite.</p><p>Reconduire renouvelle votre accord à l'utilisation de vos réponses, y compris sur votre pratique religieuse.</p><div class="r"><button class="b" data-a="reconduire">Reconduire un an</button>${boutonSuppr()}</div></section>` : '';

// ---------------------------------------------------------------- Espace membre
const fiche = a => a ? `<dl>${a.lignes.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '<p class="doux">Cette personne a quitté le réseau.</p>';
const proposition = p => {
  const a = p.autre, qui = a ? `${esc(a.prenom)}, ${esc(a.commune)}` : 'Profil supprimé', passe = p.date < aujourdhui();
  const saisie = motif?.id === p.id ? `<div class="note"><label class="l" for="motif">Une raison à transmettre à l'organisation ? <span class="doux petit">(facultatif, non montré à l'autre personne)</span></label><textarea id="motif" maxlength="500"></textarea><div class="r"><button class="b m" data-a="${motif.a}" data-id="${p.id}">${motif.a === 'decliner' ? 'Décliner' : 'Annuler la rencontre'}</button><button class="b m s" data-a="motif-non">Retour</button></div></div>` : '';
  return `<article class="pan"><div class="tete"><h3>${qui}</h3>${et(p.etat)}</div><p>Shabbat du ${jourLong(p.date)} : ${nomMoments(p.moments).toLowerCase()}${p.cote === 'hote' ? `, ${p.nb} personne(s)` : ''}.</p>
${p.etat === 'confirmee' && a ? `<div class="note"><h3>${esc(a.nom)}</h3><p>${esc(a.tel)}<br>${esc(a.email)}</p>${a.syna ? `<p>Synagogue : ${esc(a.syna)}</p>` : ''}${a.adresse ? `<p>Adresse : ${esc(a.adresse)}, ${esc(a.commune)}</p>` : ''}<p>Contactez-vous avant Shabbat pour ${a.adresse ? "fixer l'heure" : "fixer l'adresse et l'heure"}.</p></div>` : ''}
${active(p) ? fiche(a) : `<details><summary>Voir le profil</summary>${fiche(a)}</details>`}
${saisie || (p.etat === 'attente' && !passe ? p.maReponse ? `<p class="doux">Vous avez accepté. L'autre personne doit encore répondre.</p><div class="r"><button class="b m s" data-a="motif" data-k="annuler" data-id="${p.id}">Revenir sur mon accord</button></div>` : `<div class="r"><button class="b" data-a="accepter" data-id="${p.id}">Accepter</button><button class="b s" data-a="motif" data-k="decliner" data-id="${p.id}">Décliner</button></div><p class="doux petit">Si vous acceptez tous les deux, votre nom, téléphone${p.cote === 'hote' ? ', adresse' : ''} et e-mail seront transmis.</p>` : p.etat === 'confirmee' && !passe ? `<div class="r"><button class="b m s" data-a="motif" data-k="annuler" data-id="${p.id}">Annuler la rencontre</button></div>` : '')}</article>`;
};
const panAdresse = () => moi.statut !== 'valide' && !moi.adresse ? '' : `<section class="${moi.adresse ? 'pan' : 'note'}"><h2>Adresse exacte</h2><p>${moi.role === 'hote' ? "Elle sert à l'organisation pour vérifier le trajet, et n'est transmise à un invité qu'après votre accord à tous les deux." : "Elle sert uniquement à l'organisation, pour vérifier le trajet. Elle n'est jamais transmise à l'hôte."}</p><form id="ad"><label class="l" for="adresse">Numéro et rue, à ${esc(moi.d.commune)} (${esc(moi.d.cp)})</label><input id="adresse" autocomplete="street-address" maxlength="200" value="${esc(moi.adresse)}"><div class="r"><button class="b m">Enregistrer</button></div></form></section>`;
const espace = () => {
  const h = moi.role === 'hote', enCours = moi.props.filter(active), closes = moi.props.filter(p => !active(p));
  return `<div class="page"><h1>Bonjour ${esc(moi.d.nom.split(/\s+/)[0])}</h1>
${moi.provisoire ? '<p class="note">Votre mot de passe est provisoire. Changez-le dans « Mon compte ».</p>' : ''}
${moi.statut === 'nouveau' ? "<p class=\"note\">Votre inscription attend la confirmation de " + esc(E.organisateur) + ", qui contacte d'abord votre référent. Vous pouvez déjà indiquer vos dates.</p>" : moi.statut === 'suspendu' ? "<p class=\"note\">Votre profil est suspendu. Contactez l'organisation.</p>" : ''}
${panEcheance()}${incomplet(moi) ? '<section class="note"><h2>Votre profil est à compléter</h2><p>Le questionnaire a changé, notamment pour mieux vérifier les distances. Il manque une ou plusieurs réponses.</p><div class="r"><a class="b" href="#modifier">Compléter</a></div></section>' : ''}${panPiece()}${panAdresse()}${panNotif()}
<h2>Propositions</h2>${enCours.length ? enCours.map(proposition).join('') : '<p class="doux">Aucune proposition en cours. Indiquez vos dates ci-dessous.</p>'}
<h2>Mes dates</h2><p class="doux">Touchez un Shabbat pour l'ajouter ou le retirer. Chaque changement est enregistré.</p>
${calendrier(moi.role, moi.d, moi.dates)}
${closes.length ? `<details><summary>Propositions closes (${closes.length})</summary><div class="page" style="padding:0">${closes.map(proposition).join('')}</div></details>` : ''}
<h2>Mon compte</h2><div class="r"><a class="b s" href="#modifier">Modifier mes réponses</a><button class="b s" data-a="exporter">Copier toutes mes données</button>${moi.echeance && aujourdhui() >= moi.echeance ? '' : boutonSuppr()}</div>
${moi.echeance && aujourdhui() < moi.echeance ? `<p class="doux">Profil conservé jusqu'au ${jourAn(moi.echeance)}. Vous pourrez alors le reconduire ou le supprimer.</p>` : ''}
<details id="det-mdp"${moi.provisoire ? ' open' : ''}><summary>Changer de mot de passe</summary><form id="fm" class="pan"><div><label class="l" for="ancien">Mot de passe actuel</label><input id="ancien" type="password" autocomplete="current-password" required></div><div><label class="l" for="nouveau">Nouveau mot de passe (${MDP_MIN} caractères au minimum)</label><input id="nouveau" type="password" autocomplete="new-password" minlength="${MDP_MIN}" maxlength="200" required></div><div class="r"><button class="b m">Changer</button></div></form></details></div>`;
};

// ---------------------------------------------------------------- Organisation
const crit = (cs, tous) => `<ul class="crit">${cs.filter(c => tous || c.s !== 'ok').map(c => `<li><b class="c-${c.s}">${c.k}</b><span>${esc(c.t)}</span></li>`).join('')}</ul>`;
const compte = e => `<span class="petit"><b>${e.pct} % de correspondance</b> : <b class="c-ok">${e.ok} concordants</b>, <b class="c-voir">${e.voir} à vérifier</b>${e.non ? `, <b class="c-non">${e.non} incompatible(s)</b>` : ''}</span>`;
const trajet = (h, g) => `<a class="petit" target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1&amp;origin=${encodeURIComponent(lieu(g))}&amp;destination=${encodeURIComponent(lieu(h))}&amp;travelmode=${[].concat(g.d.trajet).some(x => x[0] === 'p') ? 'walking' : 'transit'}">Vérifier le trajet sur Google Maps</a> <span class="petit doux">(${h.adresse && g.adresse ? 'adresses exactes' : 'approximatif, adresse exacte manquante'})</span>`;
function rapprocher() {
  const { people, props } = orga, V = people.filter(p => p.statut === 'valide' && !expire(p, aujourdhui())), ds = vendredis(aujourdhui());
  ui.date ??= ds.find(d => V.some(p => p.role === 'invite' && p.dates[d])) || ds[0];
  const d = ui.date, H = V.filter(p => p.role === 'hote' && p.dates[d]), G = V.filter(p => p.role === 'invite' && p.dates[d]);
  const bouton = (h, g, force) => `<button class="b m${force ? ' s' : ''}" data-a="proposer" data-h="${h.id}" data-g="${g.id}"${force ? ' data-force="1"' : ''}>${force ? 'Proposer malgré tout' : 'Proposer'}</button>`;
  return `<div class="jours">${ds.map(x => `<button data-a="date" data-d="${x}" aria-pressed="${x === d}"><b>${jourLong(x)}</b>${V.filter(p => p.role === 'invite' && p.dates[x]).length} invité(s), ${V.filter(p => p.role === 'hote' && p.dates[x]).length} hôte(s)</button>`).join('')}</div>
${G.length ? '' : '<p class="note">Aucun invité confirmé n\'a indiqué cette date.</p>'}
${G.map(g => {
    const pris = props.filter(p => active(p) && p.invite === g.id && p.date === d).flatMap(p => p.moments), reste = g.dates[d].m.filter(m => !pris.includes(m));
    const R = H.map(h => ({ h, e: evaluer(h, g, d, props) })).sort((a, b) => b.e.pct - a.e.pct), sans = R.filter(x => !x.e.non), bons = sans.filter(x => x.e.pct >= SEUIL), faibles = sans.filter(x => x.e.pct < SEUIL), autres = R.filter(x => x.e.non);
    const carte = ({ h, e }) => `<article><div class="tete"><h3>${esc(h.d.nom)}</h3>${bouton(h, g)}</div><p class="petit">${esc(h.d.commune)}. ${nomMoments(e.moments)}. ${compte(e)}</p>${crit(e.criteres)}<p>${trajet(h, g)}</p><details><summary>Tous les critères</summary>${crit(e.criteres, 1)}</details></article>`;
    return `<section class="paire"><div><h3>${esc(g.d.nom)}</h3><p>${esc(g.d.commune)} (${esc(g.d.cp)}), ${g.d.nb} personne(s)</p><p>${nomMoments(g.dates[d].m)}</p>${pris.length ? `<p>Déjà proposé : ${nomMoments(pris).toLowerCase()}</p>` : ''}${g.d.desc ? `<p>${esc(g.d.desc)}</p>` : ''}</div><div class="hotes">${!reste.length ? '<article><p class="doux">Tous ses moments ont une proposition en cours ou confirmée.</p></article>' : `
${bons.map(carte).join('') || `<article><p>Aucun hôte à ${SEUIL} % ou plus, sans incompatibilité, à cette date.</p></article>`}
${faibles.length ? `<details><summary>Moins de ${SEUIL} % de correspondance (${faibles.length})</summary><div class="hotes">${faibles.map(carte).join('')}</div></details>` : ''}
${autres.length ? `<details><summary>Hôtes écartés (${autres.length})</summary><div class="hotes">${autres.map(({ h, e }) => `<article style="padding-inline:0"><div class="tete"><h3>${esc(h.d.nom)}</h3>${e.bloque ? '' : bouton(h, g, 1)}</div><p class="petit"><b>${e.pct} % de correspondance</b></p>${crit(e.criteres)}</article>`).join('')}</div></details>` : ''}`}</div></section>`;
  }).join('')}`;
}
const propositions = () => {
  const N = Object.fromEntries(orga.people.map(p => [p.id, p])), rep = r => r == null ? 'attendu' : r ? 'accepté' : 'refusé';
  const L = [...orga.props].sort((a, b) => active(b) - active(a) || (a.date < b.date ? -1 : 1));
  return L.map(p => `<article class="pan"><div class="tete"><h3>${esc(N[p.invite]?.d.nom || 'Profil supprimé')} chez ${esc(N[p.hote]?.d.nom || 'Profil supprimé')}</h3>${et(p.etat)}</div><p>${jourLong(p.date)}, ${nomMoments(p.moments).toLowerCase()}, ${p.nb} personne(s). Hôte : ${rep(p.rep.hote)}. Invité : ${rep(p.rep.invite)}.</p>${p.motif ? `<p class="doux">Motif : ${esc(p.motif)}</p>` : ''}${active(p) ? `<div class="r"><button class="b m s" data-a="msg" data-id="${p.id}">Copier le message à envoyer</button><button class="b m s" data-a="retirer" data-id="${p.id}">Retirer</button></div>` : ''}</article>`).join('') || '<p class="doux">Aucune proposition.</p>';
};
let vuePiece = null;
const verifs = p => { const v = p.verif, b = (a, k, l, s) => `<button class="b m${s ? ' s' : ''}" data-a="${a}" data-k="${k}" data-id="${p.id}">${l}</button>`, R = k => esc(libelle(p.role, k, p.d));
  return `<div class="verif"><div><h4>Référent : <span class="${v.ref === 'ok' ? 'c-ok' : v.ref === 'non' ? 'c-non' : 'c-voir'}">${v.ref === 'ok' ? 'avis favorable' : v.ref === 'non' ? 'avis défavorable' : 'à contacter'}</span></h4><p>${R('ref_nom')}, ${R('ref_role').toLowerCase()}<br>${R('ref_lieu')}<br>${R('ref_contact')}</p><p class="petit doux">${R('ref_ok')}.${v.refLe ? ` Avis noté le ${jourLong(v.refLe)}.` : ''}</p><div class="r">${v.ref ? b('referent', '', 'Revenir sur cet avis', 1) : b('referent', 'ok', 'Avis favorable') + b('referent', 'non', 'Avis défavorable', 1)}</div></div>
<div><h4>Pièce d'identité : <span class="${{ ok: 'c-ok', demandee: 'c-voir', recue: 'c-voir' }[v.piece] || 'doux'}">${{ ok: 'vérifiée', demandee: 'demandée', recue: 'reçue' }[v.piece] || 'non demandée'}</span></h4>${v.piece === 'ok' ? `<p class="petit doux">Vérifiée le ${jourLong(v.pieceLe)}, image effacée.</p>` : ''}${vuePiece?.id === p.id ? `<img src="data:image/jpeg;base64,${esc(vuePiece.b64)}" alt="Pièce d'identité déposée">` : ''}<div class="r">${v.piece === 'recue' ? vuePiece?.id === p.id ? b('piece', 'ok', 'Conforme, effacer') + b('piece', 'demandee', 'Redemander', 1) : b('voir-piece', '', 'Voir la pièce') : v.piece === 'demandee' ? b('piece', '', 'Annuler la demande', 1) : b('piece', 'demandee', 'Demander une pièce', 1)}</div></div></div>`; };
const profils = () => `<div class="r">${[['', 'Tous'], ['hote', 'Hôtes'], ['invite', 'Invités'], ['nouveau', 'À confirmer']].map(([k, l]) => `<button class="b m${ui.role === k ? '' : ' s'}" data-a="filtre" data-k="${k}" aria-pressed="${ui.role === k}">${l}</button>`).join('')}</div>
${orga.people.filter(p => !ui.role || p.role === ui.role || p.statut === ui.role).sort((a, b) => (b.statut === 'nouveau') - (a.statut === 'nouveau') || a.d.nom.localeCompare(b.d.nom)).map(p => `<article class="pan"><div class="tete"><h3>${esc(p.d.nom)}</h3>${et(p.statut)}</div><p>${p.emailOk === false ? '<b class="c-voir">Adresse non confirmée.</b> ' : ''}${p.role === 'hote' ? 'Hôte' : 'Invité'}, ${esc(p.d.commune)} (${esc(p.d.cp)})${p.adresse ? `, ${esc(p.adresse)}` : ''}. ${esc(p.d.tel)}, ${esc(p.d.email)}</p>
${expire(p, aujourdhui()) ? `<p class="note">Arrivé à échéance le ${jourAn(echeance(p))}. ${p.rappel === 3 ? 'Sans réponse depuis 30 jours : contactez la personne, puis supprimez le profil si elle ne donne pas suite.' : "En attente du choix de la personne : reconduire ou supprimer."}</p>` : ''}${verifs(p)}
<details id="p-${p.id}"><summary>Toutes les réponses</summary><dl>${champs(p.role).slice(5).filter(f => !f.id.startsWith('ref_')).map(f => { const v = libelle(p.role, f.id, p.d); return v ? `<dt>${f.l}</dt><dd>${esc(v)}</dd>` : ''; }).join('')}</dl></details>
<div><label class="l" for="note-${p.id}">Note interne</label><textarea id="note-${p.id}" data-note="${p.id}" style="min-height:60px">${esc(p.note)}</textarea></div>
<div class="r">${p.statut === 'valide' ? '' : `<button class="b m" data-a="statut" data-v="valide" data-id="${p.id}"${manque(p) ? ' disabled' : ''}>Confirmer l'inscription</button>`}${p.statut === 'suspendu' ? '' : `<button class="b m s" data-a="statut" data-v="suspendu" data-id="${p.id}">Suspendre</button>`}<button class="b m s" data-a="recoder" data-id="${p.id}">Mot de passe provisoire</button><button class="b m s" data-a="effacer" data-id="${p.id}">${ui.sur === p.id ? 'Confirmer la suppression' : 'Supprimer'}</button></div>${p.statut !== 'valide' && manque(p) ? `<p class="doux petit">Confirmation impossible pour l'instant. ${manque(p)}</p>` : ''}</article>`).join('') || '<p class="doux">Aucun profil.</p>'}`;
const organisation = () => `<div class="page"><h1>Organisation</h1>${code ? `<div class="note"><p>Mot de passe provisoire, à transmettre à la personne. L'ancien ne fonctionne plus.</p><p class="code">${esc(code)}</p><div class="r"><button class="b m" data-a="copier-code">Copier</button><button class="b m s" data-a="code-ok">Fermer</button></div></div>` : ''}
<div class="onglets">${[['rapprocher', 'Rapprocher'], ['propositions', `Propositions (${orga.props.filter(active).length})`], ['profils', `Profils (${orga.people.filter(p => p.statut === 'nouveau').length} à confirmer)`]].map(([k, l]) => `<button data-a="onglet" data-k="${k}" aria-pressed="${ui.onglet === k}">${l}</button>`).join('')}</div>${{ rapprocher, propositions, profils }[ui.onglet]()}${panNotif()}</div>`;

// ---------------------------------------------------------------- Navigation
const route = () => location.hash.slice(1).split('=')[0] || 'accueil', jetonLien = () => location.hash.split('=')[1] || '';
const haut = () => { scrollTo(0, 0); vue.focus({ preventScroll: true }); };
const aller = async r => { if (route() === r) { await charger(); haut(); } else location.hash = r; };
function dessiner() {
  const r = route(), m = E.qui === 'membre', o = E.qui === 'orga';
  const page = { recevoir: () => formulaire('hote'), 'etre-recu': () => formulaire('invite'), modifier: () => formulaire(moi.role, 1), connexion, confirmer: connexion, verifier, oublie, nouveau, donnees, ...(!demo && { installation }), 'mon-espace': espace, organisation }[r] || accueil;
  const ouverts = [...document.querySelectorAll('details[id][open]')].map(x => x.id);
  vue.innerHTML = page();
  ouverts.forEach(id => document.getElementById(id)?.setAttribute('open', ''));
  $('#nav').innerHTML = [...(m ? [['mon-espace', 'Mon espace']] : o ? [['organisation', 'Organisation']] : [['recevoir', 'Recevoir'], ['etre-recu', 'Être reçu'], ['connexion', 'Connexion']])].map(([k, l]) => `<a href="#${k}"${k === r ? ' aria-current="page"' : ''}>${l}</a>`).join('') + (E.qui ? '<button data-a="sortir">Quitter</button>' : '');
  if (demo) {
    $('#demo').hidden = false;
    $('#demo').innerHTML = `<span><b>Démonstration.</b> Personnes fictives, rien n'est envoyé.</span>${demo.vues.map(([k, l]) => `<button data-a="demo" data-k="${k}" aria-pressed="${demo.actuel() === k}">${l}</button>`).join('')}<button data-a="demo-zero">Remettre à zéro</button>`;
  }
}
async function charger() {
  const r = route();
  if (['mon-espace', 'modifier'].includes(r)) { if (E.qui !== 'membre') return aller('connexion'); moi = await api('moi'); }
  if (r === 'organisation') { if (E.qui !== 'orga') return aller('connexion'); orga = await api('tout'); }
  if (E.qui && ['connexion', 'recevoir', 'etre-recu'].includes(r)) return aller(E.qui === 'orga' ? 'organisation' : 'mon-espace');
  dessiner();
}
// Les actions passent l'une après l'autre ; un second clic identique pendant l'attente est ignoré.
let file = Promise.resolve();
const attente = new Set();
const executer = async f => {
  try { await f(); } catch (e) {
    if (e.status === 401 && E.qui) { E.qui = null; aller('connexion'); }
    avis(e.message || 'Connexion impossible.');
  }
};
const tenter = (f, cle = Symbol()) => {
  if (attente.has(cle)) return;
  attente.add(cle); document.body.classList.add('attend');
  file = file.then(() => executer(f)).then(() => { attente.delete(cle); if (!attente.size) document.body.classList.remove('attend'); });
};
const maj = async (action, args, dit) => { await api(action, args); motif = vuePiece = null; await charger(); const n = demo?.notes() || []; if (dit || n.length) avis([dit, ...n].filter(Boolean).join(' ')); };
const lireDate = l => ({ date: l.dataset.date, m: [...l.querySelectorAll(':checked')].map(x => x.value), n: Number(l.querySelector('[type=number]')?.value) });

const CLIC = {
  recule() { lireForm(); B.i--; B.e = {}; garder(); dessiner(); haut(); },
  jeter() { B = null; garder(); },
  'copier-code': () => copier(code),
  'code-ok': () => { code = null; dessiner(); },
  accepter: x => maj('repondre', { id: x.id, oui: true }, 'Accord enregistré.'),
  motif(x) { motif = { id: x.id, a: x.k }; dessiner(); $('#motif').focus(); },
  'motif-non'() { motif = null; dessiner(); },
  decliner: x => maj('repondre', { id: x.id, oui: false, motif: $('#motif').value }, 'Proposition déclinée.'),
  annuler: x => maj('annuler', { id: x.id, motif: $('#motif').value }, 'Rencontre annulée.'),
  'demo-lien': () => { location.hash = demo.lien(); },
  reconduire: () => maj('reconduire', {}, 'Profil reconduit pour un an.'),
  mois(x) { ui.mois = +x.k; dessiner(); ($(`[data-a=mois][data-k="${x.k - 1}"]:not([disabled])`) || $('[data-a=mois]:not([disabled])'))?.focus(); },
  async jour(x) {
    const f = !!$('#form'), role = f ? B.role : moi.role, D = f ? B.dates : moi.dates, v = D[x.d] ? { m: [] } : parDefaut(role, f ? B.d : moi.d);
    if (!f) await api('dates', { date: x.d, ...v });
    v.m.length ? D[x.d] = v : delete D[x.d];
    if (f) garder(); else avis('Dates enregistrées.');
    dessiner(); $(`[data-a=jour][data-d="${x.d}"]`)?.focus();
  },
  async exporter() { copier(JSON.stringify(await api('exporter'), null, 2)); },
  async suppr() { if (ui.sur !== 'moi') { ui.sur = 'moi'; return dessiner(); } ui.sur = null; await api('supprimer'); E.qui = null; abo = null; aller('accueil'); avis('Compte supprimé.'); },
  async sortir() { await oublierAppareil(); await api('sortir'); E.qui = null; moi = orga = code = B = null; garder(); aller('accueil'); },
  onglet(x) { ui.onglet = x.k; dessiner(); },
  date(x) { ui.date = x.d; dessiner(); },
  filtre(x) { ui.role = x.k; dessiner(); },
  proposer: x => maj('proposer', { hote: x.h, invite: x.g, date: ui.date, force: !!x.force }, 'Proposition créée. Prévenez les deux personnes depuis « Propositions ».'),
  retirer: x => maj('retirer', { id: x.id }, 'Proposition retirée.'),
  msg(x) { const p = orga.props.find(p => p.id === x.id); copier(`Bonjour, ${p.etat === 'confirmee' ? 'votre rencontre est confirmée' : 'une proposition vous attend'} dans votre espace Shabbat Ensemble pour le ${jourLong(p.date)}. Connectez-vous${demo ? '' : ' : ' + location.origin + '/#mon-espace'}`); },
  statut: x => maj('statut', { id: x.id, statut: x.v }),
  referent: x => maj('referent', { id: x.id, avis: x.k || null }),
  piece: x => maj('piece', { id: x.id, decision: x.k || null }),
  async 'voir-piece'(x) { vuePiece = { id: x.id, b64: (await api('voirpiece', { id: x.id })).b64 }; dessiner(); },
  'piece-fictive': () => maj('deposer', { b64: pieceFictive() }, 'Pièce transmise.'),
  async 'push-oui'() {
    if (await Notification.requestPermission() !== 'granted') return dessiner();
    abo = await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(E.cle) });
    try { await api('abonner', { abo: abo.toJSON() }); } catch (e) { await abo.unsubscribe(); abo = null; throw e; }
    dessiner(); avis('Notifications activées.');
  },
  async 'push-non'() { await oublierAppareil(); dessiner(); },
  async installer() { await invite.prompt(); invite = null; dessiner(); },
  async recoder(x) {
    const c = Array.from(crypto.getRandomValues(new Uint32Array(16)), v => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[v % 31]).join('');
    await api('recoder', { id: x.id, mdp: await deriver(orga.people.find(p => p.id === x.id).d.email, c) }); code = c; dessiner(); haut();
  },
  async effacer(x) { if (ui.sur !== x.id) { ui.sur = x.id; return dessiner(); } ui.sur = null; await maj('effacer', { id: x.id }, 'Profil supprimé.'); },
  async demo(x) { moi = orga = code = B = null; garder(); E.qui = await demo.voir(x.k); await aller(E.qui === 'orga' ? 'organisation' : E.qui ? 'mon-espace' : 'accueil'); },
  async 'demo-zero'() { demo.zero(); E.qui = null; code = null; B = null; garder(); await aller('accueil'); avis('Démonstration remise à zéro.'); },
};
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b) tenter(() => CLIC[b.dataset.a](b.dataset, b), JSON.stringify(b.dataset)); });
document.addEventListener('submit', ev => {
  ev.preventDefault();
  if (ev.target.id === 'form') tenter(soumettre, 'form');
  if (ev.target.id === 'cx') tenter(async () => { const r = await api('connecter', { email: $('#email').value, mdp: await deriver($('#email').value, $('#mdp').value), ...(route() === 'confirmer' && { lien: jetonLien() }) }); E.qui = r.qui; if (r.qui === 'orga') E = { ...E, ...await api('etat') }; aller(r.qui === 'orga' ? 'organisation' : 'mon-espace'); }, 'cx');
  if (ev.target.id === 'ou') tenter(async () => { const e = $('#email').value.trim(); await api('oublie', { email: e }); envoyeA = ''; vue.innerHTML = `<div class="page etroit"><h1>Consultez vos e-mails</h1><p>Si ${esc(e)} a un compte, un lien vient de partir. Il est valable une heure. Regardez aussi dans les indésirables.</p>${demo?.lien() ? '<div class="r"><button class="b" data-a="demo-lien">Ouvrir le lien reçu (démonstration)</button></div>' : ''}</div>`; if (demo) avis(demo.notes().join(' ')); }, 'ou');
  if (ev.target.id === 'nv') tenter(async () => { const e = $('#email').value, m = $('#mdp').value; if (m.length < MDP_MIN) throw new Error(`Mot de passe : ${MDP_MIN} caractères au minimum.`); const r = await api('reinitialiser', { lien: jetonLien(), email: e, mdp: await deriver(e, m) }); E.qui = r.qui; aller(r.qui === 'orga' ? 'organisation' : 'mon-espace'); avis('Mot de passe changé.'); }, 'nv');
  if (ev.target.id === 'in') tenter(async () => { const e = $('#i-email').value, m = $('#i-mdp').value; if (m.length < 16) throw new Error('Mot de passe : 16 caractères au minimum.'); await api('installer', { code: $('#i-code').value, email: e, mdp: await deriver(e, m) }); E.qui = 'orga'; aller('organisation'); }, 'in');
  if (ev.target.id === 'ad') tenter(() => maj('adresse', { adresse: $('#adresse').value }, 'Adresse enregistrée.'), 'ad');
  if (ev.target.id === 'fm') tenter(async () => { const e = moi.d.email, n = $('#nouveau').value; await api('motdepasse', { ancien: await deriver(e, $('#ancien').value), mdp: await deriver(e, n) }); await charger(); avis('Mot de passe changé.'); });
});
document.addEventListener('input', ev => {
  if (!ev.target.closest('#form')) return;
  const n = ev.target.name, a = document.getElementById(n + '_autre');
  if (a) a.hidden = !document.getElementById(n + '-autre').checked;
  lireForm();
});
document.addEventListener('change', ev => {
  if (ev.target.id === 'pref-mail') return tenter(async () => { const m = ev.target.checked; await api('preferences', { mail: m }); if (E.qui === 'orga') E.mail = m; else moi.mail = m; avis(m ? 'Alertes par e-mail activées.' : 'Alertes par e-mail désactivées.'); });
  if (ev.target.id === 'piece' && ev.target.files[0]) return tenter(async () => { avis('Envoi en cours...'); await maj('deposer', { b64: await enJpeg(ev.target.files[0]) }, 'Pièce transmise.'); });
  const l = ev.target.closest('[data-date]'), n = ev.target.dataset.note;
  if (l) { const v = lireDate(l); if (!v.m.length && ev.target.type === 'number') return; tenter(async () => {
    const f = !!$('#form'), D = f ? B.dates : moi.dates;
    if (f && v.m.length && B.role === 'hote' && !(v.n >= 1 && v.n <= 20)) throw new Error('Entre 1 et 20 places.');
    if (!f) await api('dates', v);
    v.m.length ? D[v.date] = { m: v.m, n: v.n } : delete D[v.date];
    if (f) garder(); else avis('Dates enregistrées.');
    $(`[data-a=jour][data-d="${v.date}"]`)?.setAttribute('aria-pressed', !!v.m.length);
  }); }
  if (n) tenter(async () => { await api('noter', { id: n, note: ev.target.value }); orga.people.find(p => p.id === n).note = ev.target.value; avis('Note enregistrée.'); });
});
addEventListener('hashchange', () => { ui.sur = null; motif = vuePiece = null; tenter(async () => { await charger(); haut(); }); });
executer(async () => {
  // Le serveur met une à deux secondes à répondre : les pages publiques s'affichent sans l'attendre.
  const publique = ['accueil', 'recevoir', 'etre-recu', 'donnees', 'connexion', 'confirmer', 'verifier', 'oublie', 'nouveau', 'installation'].includes(route());
  if (publique) dessiner();
  try { E = { ...E, ...await api('etat') }; } catch (e) { if (!publique) { vue.innerHTML = `<div class="page etroit"><p>${esc(e.message)}</p></div>`; return; } throw e; }
  await pret;
  if (!publique || E.qui || ['accueil', 'donnees'].includes(route())) await charger();
});
