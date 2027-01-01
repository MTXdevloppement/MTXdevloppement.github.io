# MTX Développement — direction artistique (version 5.1, décembre 2026)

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
- **Version 5.1** (10 décembre 2026) : un thème clair s’ajoute au thème sombre, sur tout le site (voir la fin de ce
  document).
- **Version 5.3** (10 décembre 2026) : les réalisations sont montrées par de vraies captures d’écran, plus par des
  affiches de motion design. Chaque carte pose les écrans de l’app tels quels sur une tuile unie (ni affiche floutée,
  ni voile en dégradé, ni cadre de téléphone dessiné) ; la fiche les fait défiler avec leur légende, et le film n’est
  plus qu’un complément qu’on ouvre depuis la fiche. Captures : simulateur iOS (Kompagnion), WebKit (Gestion), dossiers
  marketing et projets des apps ; Sténo, dont il ne reste pas le code, est montré par deux écrans tirés de son film.
- **Version 5.4** (11 décembre 2026) : plus aucune illustration dessinée dans les captures. Escale et Mue montraient
  des paysages dessinés par le code (couvertures de voyage, photo d’exemple, fond du bureau) : leurs captures sont
  refaites avec de vraies photos de Wikimedia Commons (domaine public, CC0 ou CC BY-SA, créditées dans les mentions
  légales). Escale : simulateur iOS, photos ajoutées aux souvenirs des voyages d’exemple. Mue : rendu hors écran de
  l’app avec une vraie photo et un vrai fond d’écran. Leurs films sont refaits avec ces seules captures (et
  l’affiche et la carte du voyage d’Escale), sur leur musique d’origine : aucune illustration.
- **Version 5.5** (11 décembre 2026) : chaque fiche de réalisation s’ouvre sur son film, lancé sans le son ;
  « Avec le son » le reprend au début avec sa musique, et les captures d’écran sont à un clic. Les cartes disent
  « Voir le film ». Le film se lance aussi sur iPhone (muet, lu dans la page) et en mouvement réduit ; sur téléphone,
  « Avec le son » et Fermer passent au-dessus du film. Les feuilles de style et scripts portent un `?v=` tiré de leur
  contenu : une page rechargée ne peut plus se servir d’un ancien script gardé en cache. Dans le carrousel, la carte
  affichée joue son film, muet, à la place de ses captures, et le carrousel avance à la fin du film ; les captures
  restent en mouvement réduit, en économie de données ou si la lecture automatique est refusée.
- **Version 5.6** (19 décembre 2026) : Sténo V2. Le code existe de nouveau : sa carte montre cinq captures de
  l’app réelle (simulateur iOS, mémos d’exemple fictifs analysés par le vrai moteur) et sa nouvelle icône ; son
  film reste celui de la première version. Sa politique de confidentialité suit la V2 (micro seul, Rappels à la
  demande, Apple Intelligence sur l’appareil).
- **Version 5.7** (24 décembre 2026) : le film de la fidélité. La section Fidélité s’ouvre sur un film de 44 secondes
  qui se passe au comptoir du Café Lumen, le commerce fictif des exemples (chevalet, QR code, carte dans le Wallet,
  passage validé en caisse). Il est placé sous le titre, avant la démonstration : texte à gauche, film vertical à
  droite dans une tuile, comme le téléphone de la démonstration qui lui répond à gauche juste en dessous. Il se lance
  sans le son à l’écran, « Avec le son » le reprend au début ; son appel final, « Équipez votre commerce », est repris
  par le bouton du bloc.

## Version 5 : une page, quatre expertises, de vraies réalisations

Base : la maquette `test.html` choisie par le studio. Le site redevient une page unique, en noir, dans l’esprit des
pages produit d’Apple : un titre fort, une phrase, un objet à toucher.

- **Quatre expertises** pour les pros comme pour les particuliers : sites web, fidélité, applications, IA. Chaque
  expertise a son exemple interactif (gîtes Les Aubiers, carte Café Lumen, agenda du Cabinet Ostra, assistant IA).
- **Fidélité** : une section à part, qui s’ouvre sur son film (v5.7), puis une carte Apple Wallet qu’on ajoute, qu’on
  tamponne et qui se convertit en points ou en paliers, plus le tableau de bord du commerçant (données d’exemple). Puis (v5.2) une carte qui change
  de métier (six enseignes fictives : mécanique, récompense, bon moment pour écrire), une roue de bienvenue jouable
  (parts proportionnelles aux chances), neuf vignettes (dont rappel à proximité, avis Google, kit du comptoir) et
  douze questions fréquentes, reprises à l’identique dans le JSON-LD FAQPage.
- **Réalisations** : treize apps et outils du studio (Kompagnion, Triade, GoRun, Space, Sténo, MTX Viewer, Escale,
  Tirelire, Mue, Volta, Knowledge AI, Startup3D, Gestion), chacun montré par ses vraies captures d’écran (version 5.3),
  et par son film, sur lequel s’ouvre sa fiche (version 5.5), filtrables par support. Un lien direct par
  réalisation (`/#p-<app>`) ouvre sa fiche.
- **Images** : plus de rendus générés. Les exemples utilisent des photos libres de droits, créditées dans les
  mentions légales ; les commerces montrés restent fictifs.
- **Couleur** : fond noir, tuiles `#161617`, texte `#f5f5f7`, gris `#86868b`, bleu d’action `#0071e3`, et un dégradé
  bleu, violet, rose, orange réservé aux mots clés et au logo (le X du studio, sur carré noir).
- **Typographie** : les polices du système (SF Pro sur les appareils Apple), titres très serrés (`letter-spacing`
  négatif), corps en 17 px. Aucune police téléchargée.
- **Mouvement** : apparitions au défilement, maquettes qui réagissent au toucher, cartes de la méthode qui s’inclinent
  vers la souris (ordinateur seulement), films des réalisations lancés sans
  le son à l’ouverture de leur fiche (« Avec le son » pour la musique) ; `prefers-reduced-motion` coupe le non-essentiel.
- **Pages de texte** (mentions légales, confidentialité, 404, assistance et confidentialité des apps) : même en-tête,
  même menu et même pied de page que l’accueil, texte sur une colonne de 760 px, informations en tuiles sombres.
- Fichiers : `index.html`, `assets/css/site.css`, `assets/js/site.js`, `assets/js/doc.js` (menu des pages de texte),
  `outils/generateur/` (gabarit et construction des pages de texte).

## Version 5.1 : thème clair et thème sombre

Le thème sombre reste exactement celui de la version 5. Le thème clair n’est pas son négatif : c’est la même page
pensée pour un fond blanc, dans l’esprit des pages produit d’Apple en clair.

- **Couleur (clair)** : fond blanc, tuiles `#f5f5f7` et `#e8e8ed`, titres `#1d1d1f`, texte courant `#424245`, gris
  `#6e6e73`, liens `#0066cc` ; le bleu d’action `#0071e3` ne change pas. Le dégradé des mots clés est plus soutenu
  (bleu `#0066cc`, violet `#7442f0`, rose `#db2777`, orange `#c94a0e`) pour rester lisible sur blanc, et les titres
  argentés deviennent graphite.
- **Profondeur** : en sombre, une tuile s’éclaircit au survol ; en clair, elle devient blanche et se soulève d’une
  ombre douce. Les ombres, presque invisibles sur noir, dessinent les volumes sur blanc.
- **Maquettes** : Safari, les fenêtres et la plupart des écrans d’iPhone passent en clair, comme chez un visiteur en
  mode clair. Les photos, les films, les icônes et la carte de fidélité Café Lumen gardent leurs couleurs : ce sont
  des objets, pas l’interface.
- **États et contraste** : vert, rouge et orange assombris (`#1d7a34`, `#d70015`, `#b25000`). Les couleurs de texte du
  thème clair atteignent au moins 4,5:1 sur leur fond (WCAG AA), petits détails des maquettes mis à part.
- **Bascule** : un bouton rond et discret dans la barre de navigation, avant « Démarrer un projet » (à côté du menu
  sur mobile). Lune en sombre, soleil en clair : le disque se creuse en croissant, les rayons tournent, et le nouveau
  thème s’étend en cercle depuis le bouton.
- **Choix** : le thème de l’appareil par défaut, puis celui du visiteur dès qu’il touche la bascule.
- Fichiers : `assets/js/theme.js`, sections « THÈME CLAIR » et « BASCULE DU THÈME » de `assets/css/site.css`.

Le détail des directions précédentes (versions 1 à 4.1) reste dans l’historique Git : `git show 5b1b089:DIRECTION.md`.
