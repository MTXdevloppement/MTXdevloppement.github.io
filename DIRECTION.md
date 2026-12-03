# MTX Développement — direction artistique (version 4, décembre 2026)

## Historique

- **Version 1** (novembre 2026) : Geist, cartes arrondies, pastilles, dégradé bleu-violet partout. Jugée « faite par IA ».
- **Version 2** (fin novembre 2026) : trois collections de couleur en bandeaux pleins, Bricolage Grotesque, coins
  droits. Jugée incohérente : les bandeaux primaires faisaient penser à une enseigne de supérette.
- **Version 3** (début décembre 2026) : l’« établi », un iPhone et une Apple Watch dessinés qui ouvrent les apps du
  studio ; trois pôles (sites, applications, IA) et les dix réalisations en vitrine.
- **Version 4** (celle-ci, 3 décembre 2026) : le site devient une vitrine commerciale pour trois offres vendues aux
  commerces et aux professionnels : **sites internet, systèmes de fidélité, applications iPhone, iPad et Mac**. Les
  réalisations ne sont plus montrées, aucun prix n’est affiché, chaque bouton ouvre un e-mail prérempli. L’IA
  n’est plus un pôle : elle est présentée dans les applications (`/applications/#ia`).

## 1. Idée : le parcours d’un client

Les trois offres répondent à trois moments de la vie d’un client de commerce : il **trouve** (le site), il **revient**
(la carte de fidélité), il **reste** (l’app). Le site raconte ce parcours avec des objets dessinés en HTML et CSS,
jamais avec des captures de projets :

| Page | Objet du premier écran | Récit au défilement |
| --- | --- | --- |
| `/` | Navigateur (Maison Lenoir), carte de fidélité qui se tamponne, iPhone avec l’app | Léa, cliente imaginaire : recherche Google, commande sur le site, carte dans le Wallet, app installée |
| `/sites-internet/` | Navigateur (Atelier Roche) et téléphone de réservation | Le site se construit en quatre étapes : structure, contenu, identité, mise en ligne |
| `/fidelite/` | Carte de fidélité et écran verrouillé avec notification | Bande sombre épinglée : la carte se tamponne au défilement (ou au bouton) |
| `/applications/` | Mac (« Commandes du jour ») et iPhone | — |

Les commerces montrés (Maison Lenoir, Atelier Roche, Café des Halles) sont fictifs et marqués « exemple » ; les
mentions légales le précisent.

## 2. Couleur

Une encre presque noire, un papier gris très clair, et **une seule couleur, le bleu tampon**, réservée à ce qui
agit ou à ce qui est validé (tampons, lien actif, mot accentué d’un titre, étape en cours).

| Rôle | Clair | Sombre |
| --- | --- | --- |
| Papier (fond) | `#F1F2F4` | `#0C0E12` |
| Carte (objets) | `#FFFFFF` | `#151920` |
| Surface (pastilles, champs) | `#E4E6EB` | `#1B2029` |
| Encre (texte) | `#0E1116` | `#ECEEF2` |
| Texte secondaire | `#575E6B` | `#A0A7B4` |
| Filets | `#CDD1D8` | `#2A303B` |
| Bleu tampon | `#2433E0` | `#7684FF` |
| Bande sombre (contact, fidélité) | `#0E1116` | `#161A23` |

Le thème suit le réglage de l’appareil ; le bouton soleil / lune l’impose, et le choix (`mtx-theme`) est partagé avec
les anciennes pages des réalisations.

## 3. Typographie

- **Bricolage Grotesque** (titres, graisse 800, très serrée) : une grotesque à caractère, presque d’enseigne, qui
  parle aux commerces sans faire « startup ».
- **Geist** pour le texte courant, **Geist Mono** pour les étiquettes (rubriques, adresses dans les navigateurs
  dessinés, compteurs de tampons).
- Toutes hébergées avec le site (SIL Open Font License, licences dans `assets/fonts/`) : aucune requête vers un
  service tiers, comme le promet la page de confidentialité.

## 4. Composition

- Grille de 12 colonnes, titres immenses alignés à gauche, accroche alignée sur la dernière ligne du titre.
- Offres en lignes larges (titre, phrase, flèche) plutôt qu’en grille de cartes ; les cartes ne servent qu’aux
  engagements et aux mécaniques de fidélité.
- Chaque page d’offre finit par un renvoi vers l’offre voisine (« votre site peut aussi distribuer votre carte »),
  puis les questions fréquentes, puis la section contact commune.
- Mobile : composition propre, l’objet du récit reste collé en haut de l’écran pendant que le texte défile dessous.

## 5. Mouvement

- **Interaction-signature : le tampon.** La carte de fidélité se tamponne au défilement (bande épinglée de
  `/fidelite/`, sur ordinateur), au bouton « Tamponner un passage » partout ailleurs, et toute seule une fois dans
  le premier écran de l’accueil.
- Récits collants : l’étape lue pilote l’objet dessiné (écran du téléphone, construction du navigateur).
- Apparitions sobres (balayage de titres, filets qui se tracent), légère parallaxe des objets du premier écran,
  survols informatifs réservés aux écrans à souris (`@media (hover: hover)`).
- Mouvement réduit : pas d’animation ni de parallaxe ; les récits affichent leur dernière étape, la carte son état final.

## 6. Fichiers

- `assets/css/vitrine.css` et `assets/js/vitrine.js` : la feuille et le script de tout le site, sans dépendance.
- `film.js`, `projet.js`, `contact.js`, `site.js`, `film.css`, `projet.css`, `mtx-icone.svg` : utilisés uniquement
  par les anciennes pages `/realisations/<app>/`, à garder tant qu’elles restent en ligne.

## 7. Ton

« Nous », « le studio » ; ne jamais nommer le fondateur (sauf mentions légales) ni affirmer une équipe. Phrases
courtes et concrètes, pas de chiffres inventés, pas de faux avis, pas de logos clients. Les promesses du site
(réponse sous 24 h ouvrées, devis gratuit à prix fixe, délais, propriété du client) doivent rester vraies.
