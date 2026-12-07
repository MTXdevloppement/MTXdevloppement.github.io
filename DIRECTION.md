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
- **Version 5** (celle-ci, 7 décembre 2026) : voir ci-dessous.

## Version 5 : une page, quatre expertises, de vraies réalisations

Base : la maquette `test.html` choisie par le studio. Le site redevient une page unique, en noir, dans l’esprit des
pages produit d’Apple : un titre fort, une phrase, un objet à toucher.

- **Quatre expertises** pour les pros comme pour les particuliers : sites web, fidélité, applications, IA. Chaque
  expertise a son exemple interactif (gîtes Les Aubiers, carte Café Lumen, agenda du Cabinet Ostra, assistant IA).
- **Fidélité** : une section à part, avec une carte Apple Wallet qu’on ajoute, qu’on tamponne et qui se convertit en
  points ou en paliers, plus le tableau de bord du commerçant (données d’exemple).
- **Réalisations** : les apps et outils du studio (Kompagnion, Triade, GoRun, Space, Sténo, MTX Viewer, Mue, Volta,
  Knowledge AI, Startup3D) montrés en films et captures tirés de leurs vraies interfaces, filtrables par support.
- **Images** : plus de rendus générés. Les exemples utilisent des photos libres de droits (CC0), créditées dans les
  mentions légales ; les commerces montrés restent fictifs.
- **Couleur** : fond noir, tuiles `#161617`, texte `#f5f5f7`, gris `#86868b`, bleu d’action `#0071e3`, et un dégradé
  bleu, violet, rose, orange réservé aux mots clés et au halo du logo.
- **Typographie** : les polices du système (SF Pro sur les appareils Apple), titres très serrés (`letter-spacing`
  négatif), corps en 17 px.
- **Mouvement** : apparitions au défilement, maquettes qui réagissent au toucher, films lancés à la demande ;
  `prefers-reduced-motion` coupe le non-essentiel.
- **Pages de texte** (mentions légales, confidentialité, 404) : même en-tête et même pied de page que l’accueil.
  L’assistance et les politiques de confidentialité des apps gardent pour l’instant le gabarit de la version 4.
- Fichiers : `index.html`, `assets/css/site.css`, `assets/js/site.js`, `assets/js/doc.js`,
  `outils/generateur/pages_v5.py`.

---

# Archive : direction de la version 4.1

Les sections suivantes décrivent la version 4.1. Elles s’appliquent encore aux pages d’assistance et aux politiques de
confidentialité des apps (`assets/css/vitrine.css`).

## 1. Idée : le parcours d’un client

Les trois offres répondent à trois moments de la vie d’un client de commerce : il **trouve** (le site), il **revient**
(la carte de fidélité), il **reste** (l’app). Le site raconte ce parcours avec des objets dessinés en HTML et CSS,
jamais avec des captures de projets :

| Page | Objet du premier écran | Récit au défilement |
| --- | --- | --- |
| `/` | Fenêtre Safari (site de Maison Lenoir), carte Apple Wallet qui se tamponne, iPhone 16 Pro avec l’app | Léa, cliente imaginaire, sur son iPhone : Plans, commande sur le site, écran verrouillé avec notification, app ouverte depuis son icône |
| `/sites-internet/` | Fenêtre Safari (Atelier Roche) et iPhone de réservation | Le site se construit en quatre étapes : structure, contenu, identité, mise en ligne |
| `/fidelite/` | Carte Apple Wallet, écran verrouillé avec notification, présentoir de comptoir à QR code | Bande sombre épinglée : la carte se tamponne au défilement (ou au bouton) |
| `/applications/` | MacBook Pro (« Commandes du jour ») et iPhone | — |

Les commerces montrés (Maison Lenoir, Atelier Roche, Café des Halles) sont fictifs et marqués « exemple » ; les
mentions légales le précisent.

## 2. Couleur

Une encre presque noire, un papier gris très clair, le **bleu tampon** pour ce qui agit ou est validé (tampons,
lien actif, étape en cours) et le **dégradé du logo** pour le mot clé des titres.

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

**Logo et dégradé.** Le logo reste celui des versions précédentes : le X en dégradé `#2997ff` → `#a78bfa` →
`#ff6ec7` → `#ffb86b` (`mtx-icone.svg`, sprite `#x-glyph` dans chaque page), suivi du nom « MTX Développement ».
Le même dégradé colore le mot clé de chaque grand titre (`h1 em`, `h2 em`) et le titre d’une offre au survol.
Sur fond sombre (thème sombre, bandes, pied de page) il garde ses couleurs d’origine ; sur fond clair il passe à
une version plus dense (`#1f6fe0` → `#7357f0` → `#d93a95` → `#d8691a`) pour rester au-dessus de 3:1 sur les grands
titres. Le bleu tampon reste la couleur des éléments d’interface.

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

## 5. Appareils et images

Les maquettes doivent passer pour de vraies captures : de vrais appareils, de vraies interfaces, de vraies photos.

- **Appareils.** Trois balises maison dans les pages sources, développées par `outils/generateur/appareils.py` :
  `<x-iphone time tone activity>` (iPhone 16 Pro titane naturel : île dynamique, barre d’état, indicateur d’accueil,
  boutons latéraux), `<x-safari url>` (fenêtre Safari de macOS : feux, champ d’adresse, barre de chargement) et
  `<x-macbook app>` (MacBook Pro : encoche, barre des menus de macOS, charnière). Le contenu de la balise est l’écran.
- **Vraies cotes.** Chaque appareil est un conteneur CSS qui définit son unité : `--pt` = 1 point iOS (écran de
  402 pt), `--u` = 1 pixel d’une fenêtre de 1280 px (Safari) ou d’un écran de 1512 px (Mac), `--pp` = 1 point de
  carte Wallet (340 pt). Les interfaces sont dessinées à leurs mesures réelles (barre d’état de 58 pt, île de
  125 × 37 pt, barre d’onglets…) et restent justes à toutes les tailles, comme une capture réduite.
- **Interfaces.** Plans, Safari pour iPhone, écran verrouillé, app de commande, prise de rendez-vous, app Mac de
  gestion des commandes, carte de magasin Apple Wallet. Icônes en symboles SVG, ajoutés une fois par page et
  seulement là où ils servent. Le QR code des exemples (`assets/img/demo/qr.svg`) mène vraiment à `/fidelite/`.
- **Images** (`assets/img/demo/`, WebP) : rendus 3D physiques (Mitsuba 3) réalisés pour le site, boulangerie et
  salon de coiffure, et une photo du domaine public (tasse de café, Rachel Michetti / Pikolo Espresso Bar, CC0,
  diffusée avec scikit-image). Pas de banque d’images ; crédits dans les mentions légales.
- **Thème sombre.** Les fenêtres et le MacBook passent en gris sidéral ; les écrans gardent leurs propres couleurs.

## 6. Mouvement

Un seul langage : des objets qui ont un poids (ressorts, courbe d’iOS), et chaque animation raconte un geste du client
ou du commerçant.

- **Interaction-signature : le tampon.** La carte de fidélité se tamponne au défilement (bande épinglée de
  `/fidelite/`, sur ordinateur), au bouton « Tamponner un passage » partout ailleurs, et toute seule une fois posée
  dans le premier écran de l’accueil et de la page Fidélité. Chaque tampon s’imprime : la case enfonce, une
  éclaboussure d’encre aux couleurs du logo, le compteur bascule.
- **Entrée des appareils.** Quand la scène du premier écran arrive à l’écran, les objets se posent l’un après
  l’autre en 3D ; le capot du MacBook s’ouvre et l’écran s’allume, puis les chiffres défilent, le graphique pousse
  et l’île dynamique annonce la commande (la barre d’état s’efface, comme dans iOS).
- **Profondeur au défilement.** Une seule variable (`--hy`, de 0 à 1) écarte les objets : la fenêtre bouge peu, la
  carte un peu plus, l’iPhone davantage, et le reflet de l’écran glisse.
- **Récits collants.** L’étape lue pilote l’objet dessiné. Sur l’iPhone, transitions d’iOS : la page glisse,
  l’écran se réveille et la notification arrive, l’écran se déverrouille, l’app s’ouvre depuis son icône. Dans
  Safari, le site se construit : grille, texte qui se tape, photo qui se dévoile, notification « Nouvelle commande ».
- **Titres mot à mot.** Les mots des titres de section montent un à un de sous leur ligne ; le passage en dégradé
  reste d’un seul tenant ; le titre est remis tel quel à la fin (lecteurs d’écran et copier-coller inchangés).
- **Bandeau des métiers.** Il accélère et s’incline avec la vitesse du défilement.
- **Titre de l’accueil « inspecté ».** Comme dans un outil de design, et pour montrer que le studio travaille pour
  tous les métiers : à chaque « projet » (restaurant, boulangerie, coiffure, artisan, boutique, sport, immobilier,
  puis retour au titre d’origine), un ou deux mots seulement changent (« réserver. », « racheter. », « régale. »…),
  chacun avec son style (italique à empattements, graisse 400, couleur de marque, dégradé du logo, contour rempli).
  Un cadre de sélection à poignées passe sur chaque mot qui change ; les étiquettes affichent la balise et le projet
  (`em[data-projet="restaurant"]`) et les valeurs réelles relues à chaque image (`font-size`, dimensions, propriété
  qui change), puis le cadre englobe le titre (`line-height`). Un mot qui ne tiendrait pas sur sa ligne à la largeur
  de l’écran n’est pas remplacé (aucun saut de ligne). Lecteurs d’écran et moteurs lisent toujours la phrase
  d’origine (copie `sr-only`, titre animé `aria-hidden`). Au survol, le cadre saute sur le mot visé. Exception
  assumée à la règle des propriétés : la graisse, la couleur et le contour s’animent. Sur mobile, une seule
  étiquette (balise et projet) au-dessus du mot.
- **Bandeau des métiers.** Il accélère et s’incline avec la vitesse du défilement.
- **Titre de l’accueil « inspecté ».** Comme dans un outil de design : un cadre de sélection à poignées passe de
  « entrer. » à « revenir. » puis « reste. », et le mot change de style (italique à empattements, graisse 800 → 400,
  contour → plein) ; des étiquettes aux coins affichent les valeurs réelles relues à chaque image (`font-size`,
  dimensions, `font-weight`, `-webkit-text-stroke`), puis le cadre englobe tout le titre (`line-height`). Au survol
  (souris), le cadre saute sur le mot visé. Seul le style change, jamais le texte ; le mot garde sa largeur pour ne
  pas faire sauter la ligne. Exception assumée à la règle des propriétés : la graisse et le contour s’animent
  (police variable). Sur mobile, une seule étiquette, posée au-dessus du mot.
- Courbes : ressorts en CSS `linear()` (repli `cubic-bezier`), courbe d’iOS `cubic-bezier(.32, .72, 0, 1)` ;
  uniquement `transform`, `opacity`, `filter` et `clip-path`.
- Survols informatifs réservés aux écrans à souris (`@media (hover: hover)`).
- Mouvement réduit : pas d’animation ni de profondeur ; les récits affichent leur dernière étape, les cartes leur
  état, les titres leur forme finale. Sans JavaScript, tout est visible à l’état final.

## 7. Fichiers

- `assets/css/vitrine.css` et `assets/js/vitrine.js` : la feuille et le script de tout le site, sans dépendance.
- `film.js`, `projet.js`, `contact.js`, `site.js`, `film.css`, `projet.css` : utilisés uniquement par les anciennes
  pages `/realisations/<app>/`, à garder tant qu’elles restent en ligne.
- `assets/img/mtx-icone.svg` (favicon) et `apple-touch-icon.png` : le logo X de l’ancien site.
- `outils/generateur/appareils.py` : les appareils dessinés et leurs icônes ; `assets/img/demo/` : les images des
  exemples.

## 8. Ton

« Nous », « le studio » ; ne jamais nommer le fondateur (sauf mentions légales) ni affirmer une équipe. Phrases
courtes et concrètes, pas de chiffres inventés, pas de faux avis, pas de logos clients. Les promesses du site
(réponse sous 24 h ouvrées, devis gratuit à prix fixe, délais, propriété du client) doivent rester vraies.
