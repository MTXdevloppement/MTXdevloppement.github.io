# MTX Développement — direction artistique (version 5, décembre 2026)

## Historique

- **Version 1** (novembre 2026) : Geist, cartes arrondies, pastilles, dégradé bleu-violet partout. Jugée « faite par IA ».
- **Version 2** (fin novembre 2026) : trois collections de couleur en bandeaux pleins, Bricolage Grotesque, coins
  droits. Jugée incohérente : les bandeaux primaires faisaient penser à une enseigne de supérette.
- **Version 3** (début décembre 2026) : l’« établi », un iPhone et une Apple Watch dessinés qui ouvrent les apps du
  studio ; trois pôles (sites, applications, IA) et les dix réalisations en vitrine.
- **Version 4** (3 décembre 2026) : le site devient une vitrine commerciale pour trois offres vendues aux
  commerces et aux professionnels : **sites internet, systèmes de fidélité, applications iPhone, iPad et Mac**. Les
  réalisations ne sont plus montrées, aucun prix n’est affiché, chaque bouton ouvre un e-mail prérempli. L’IA
  n’est plus un pôle : elle est présentée dans les applications (`/applications/#ia`).
- **Version 4.1** (3 décembre 2026) : maquettes réalistes (iPhone 16 Pro, Safari et MacBook Pro de macOS, carte
  Apple Wallet) aux vraies cotes, photos des exemples en rendus 3D, et un langage de mouvement commun (voir § 6).
  Puis (4 décembre 2026) le titre de l’accueil « inspecté » comme dans un outil de design, dont quelques mots
  changent selon le métier du client (§ 6).
- **Version 5** (7 décembre 2026) : voir ci-dessous. Le même jour, tout le site passe à ce design (assistance et
  politiques de confidentialité des apps comprises) et chaque réalisation a son film.

## Version 5 : une page, quatre expertises, de vraies réalisations

Base : la maquette `test.html` choisie par le studio. Le site redevient une page unique, en noir, dans l’esprit des
pages produit d’Apple : un titre fort, une phrase, un objet à toucher.

- **Quatre expertises** pour les pros comme pour les particuliers : sites web, fidélité, applications, IA. Chaque
  expertise a son exemple interactif (gîtes Les Aubiers, carte Café Lumen, agenda du Cabinet Ostra, assistant IA).
- **Fidélité** : une section à part, avec une carte Apple Wallet qu’on ajoute, qu’on tamponne et qui se convertit en
  points ou en paliers, plus le tableau de bord du commerçant (données d’exemple).
- **Réalisations** : douze apps et outils du studio (Kompagnion, Triade, GoRun, Space, Sténo, MTX Viewer, Escale,
  Mue, Volta, Knowledge AI, Startup3D, Gestion), chacun avec son film de motion design tiré de ses vraies
  interfaces, filtrables par support. Un lien direct par réalisation (`/#p-<app>`) ouvre sa fiche.
- **Images** : plus de rendus générés. Les exemples utilisent des photos libres de droits, créditées dans les
  mentions légales ; les commerces montrés restent fictifs.
- **Couleur** : fond noir, tuiles `#161617`, texte `#f5f5f7`, gris `#86868b`, bleu d’action `#0071e3`, et un dégradé
  bleu, violet, rose, orange réservé aux mots clés et au logo (le X du studio, sur carré noir).
- **Typographie** : les polices du système (SF Pro sur les appareils Apple), titres très serrés (`letter-spacing`
  négatif), corps en 17 px. Aucune police téléchargée.
- **Mouvement** : apparitions au défilement, maquettes qui réagissent au toucher, films joués sans le son quand leur
  carte est à l’écran, avec le son dans la fiche ; `prefers-reduced-motion` coupe le non-essentiel.
- **Pages de texte** (mentions légales, confidentialité, 404, assistance et confidentialité des apps) : même en-tête,
  même menu et même pied de page que l’accueil, texte sur une colonne de 760 px, informations en tuiles sombres.
- Fichiers : `index.html`, `assets/css/site.css`, `assets/js/site.js`, `assets/js/doc.js` (menu des pages de texte),
  `outils/generateur/` (gabarit et construction des pages de texte).

Le détail des directions précédentes (versions 1 à 4.1) reste dans l’historique Git : `git show 5b1b089:DIRECTION.md`.
