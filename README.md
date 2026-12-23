# Shabbat Ensemble, version 0.2

Site et application installable, en français. L'écran est sur GitHub Pages (`public/`), le serveur est une application web Google Apps Script (`gas/`), comme pour l'application du CA d'Ayeka.

## Parcours

1. Inscription par adresse e-mail et mot de passe, avec un référent obligatoire (rabbin, président de communauté ou autre).
2. L'organisation contacte le référent, demande si besoin une pièce d'identité, puis confirme à la main. Le serveur refuse la confirmation sans avis favorable, ou si une pièce demandée n'est pas vérifiée.
3. L'hôte et l'invité cochent leurs dates. L'organisation compare les profils et propose une rencontre.
4. Chacun voit le prénom, la commune et les pratiques de l'autre. Les coordonnées ne sont transmises qu'après l'accord des deux.

## Mise en ligne

### 1. Le serveur, sur le compte Google qui gardera les données

1. Créer une feuille de calcul Google vide. Ne la partager avec personne : elle contiendra toutes les réponses.
2. Extensions > Apps Script. Coller `gas/Code.gs` dans `Code.gs`.
3. Paramètres du projet > cocher « Afficher le fichier manifeste appsscript.json ». Remplacer son contenu par `gas/appsscript.json`.
4. Paramètres du projet > Propriétés du script. Ajouter `RESPONSABLE` (nom du responsable des données), `CONTACT` (adresse e-mail affichée aux membres) et `ORGANISATEUR` (Maxence).
5. Lancer la fonction `preparer` et accepter les autorisations. Le journal affiche le code d'installation.
6. Déployer > Nouveau déploiement > Application Web. Exécuter en tant que : moi. Accès : tout le monde. Copier l'adresse qui finit par `/exec`.

### 2. L'écran

1. Mettre l'adresse `/exec` dans `public/config.js`.
2. Créer un dépôt GitHub public et y déposer le contenu de `public/`. Il ne contient aucune donnée personnelle.
3. Settings > Pages : publier la branche principale, domaine `shabbat.ayeka.net`, Enforce HTTPS.
4. Wix > Domaines > Gérer les enregistrements DNS : ajouter un CNAME, hôte `shabbat`, valeur `xbunnyshot.github.io`.

### 3. L'accès de Maxence

Ouvrir `https://shabbat.ayeka.net/#installation`, saisir le code, une adresse e-mail et un mot de passe. Le code ne sert qu'une fois. Mot de passe perdu : lancer `nouveauCode` dans l'éditeur Apps Script.

Après une modification du serveur : Déployer > Gérer les déploiements > modifier > Nouvelle version, pour garder la même adresse.

## Notifications push

- Le push part sans contenu, puis l'application demande le texte au serveur. Aucun nom ni aucune pratique n'y figure.
- Rien n'est envoyé du vendredi 15 h au samedi 23 h 30, heure de Paris. Les fêtes ne sont pas prises en compte.
- Sur iPhone et iPad : iOS 16.4 ou plus, application ajoutée à l'écran d'accueil.

## Sécurité et données

- Le navigateur transforme le mot de passe (PBKDF2, 600 000 itérations) avant l'envoi. Le serveur n'en garde qu'une empreinte salée.
- L'adresse e-mail n'est pas vérifiée tant qu'aucun e-mail n'est envoyé. De ce fait, l'inscription révèle si une adresse est déjà utilisée.
- La pièce d'identité va dans un dossier Drive privé. Elle est effacée définitivement à la décision, ou après 30 jours. L'application ne la chiffre pas elle-même.
- La durée de conservation des profils reste à fixer.

## Règles de rapprochement

Dans `public/core.js`, fonction `evaluer`. Le trajet compare seulement les codes postaux. L'ordre des niveaux de cacherout est une hypothèse technique, à faire valider.

## Développement

Node 22. `npm install`, puis `npm test` : assemble `gas/Code.gs` et teste le serveur avec une imitation des services Google. Démonstration : `node demo/construire.mjs demo/dist`.
Polices Playfair Display et Figtree, licence SIL OFL. Signature des notifications : @noble/curves, licence MIT.
