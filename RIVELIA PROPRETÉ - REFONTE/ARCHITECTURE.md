# Architecture

## Vue d'ensemble

Un **générateur de site statique maison**, sans framework : un script Node assemble des gabarits
JavaScript en pages HTML complètes. Le navigateur reçoit du HTML déjà prêt (idéal pour le
référencement et la vitesse), une feuille de styles, un script d'animations et quatre bibliothèques
auto-hébergées.

```
src/site.mjs ──┐                     ┌─> dist/index.html
src/layout.mjs ├─> scripts/build.mjs ├─> dist/services/<slug>/index.html (× 6)
src/pages/*.mjs┘   (node, ~0,2 s)    ├─> dist/{services,zones-intervention,contact,…}/index.html
                                     ├─> dist/sitemap.xml, robots.txt, 404.html
src/css, src/js, src/img, polices ───┴─> dist/assets/…
```

**Pourquoi pas WordPress, Next.js ou Astro ?** Le site est une vitrine de 14 pages sans contenu
dynamique. Un CMS ajouterait une base de données, des mises à jour de sécurité et un hébergement
plus cher ; un framework JavaScript ajouterait une étape de compilation et des dépendances lourdes.
Ici, la seule dépendance de construction est Node.js, le résultat s'héberge gratuitement partout, et
il n'y a rien à « maintenir » côté serveur.

## Arborescence

```
RIVELIA PROPRETÉ - REFONTE/
├── src/
│   ├── site.mjs          Source unique des contenus : coordonnées, zones, 6 services, FAQ, méthode
│   ├── layout.mjs        Briques communes : <head> (SEO, OG, JSON-LD), en-tête, méga-menu, menu
│   │                     mobile, formulaire, bandeau d'appel, pied de page, images responsives
│   ├── pages/
│   │   ├── home.mjs      Accueil
│   │   ├── service.mjs   Gabarit des 6 pages services (une fonction, six pages)
│   │   ├── others.mjs    Services, Zones, Contact, mentions légales, CGV, confidentialité, 404
│   │   └── parts.mjs     Sections partagées : carte de la côte, méthode, engagements, FAQ, index des services
│   ├── css/main.css      Système de design complet (≈ 12 Ko compressé)
│   ├── js/main.js        Interactions et motion design (≈ 10 Ko compressé)
│   ├── img/              Photos encodées (AVIF + WebP, jusqu’à 4 largeurs de 640 à 2200 px) + images.json (dimensions, alt, point focal)
│   └── static/           favicon, manifeste, image de partage, _redirects, _headers
├── scripts/              build, serve, check, images (Python), og, captures
├── dist/                 Site généré, prêt à publier
└── captures/             Captures d'écran et vidéo de démonstration
```

## Pages et rôles

Chaque page a une fonction différente ; leur structure varie en conséquence.

| Page | Rôle | Moment fort |
| --- | --- | --- |
| Accueil | Impression, puis orientation | Titre « Le soin, jusqu'au reflet. », vitre embuée à essuyer, méthode épinglée |
| Services (hub) | Exploration | Lignes alternées image / texte, chaque image révélée par un balayage |
| 6 × Service | Conviction sur un besoin précis | Titre en trois lignes, périmètre, fiche « en bref », FAQ dédiée, service suivant |
| Zones | Réassurance géographique | Carte réelle du littoral (contours OpenStreetMap), reliée à la liste des zones |
| Contact | Conversion | Formulaire mis en avant dès le premier écran, coordonnées directes |
| Mentions, CGV, confidentialité | Conformité | Textes repris à l'identique du site actuel |

## Système de design

- **Concept : « le reflet »**. Le métier de Rivelia se voit à la lumière qui traverse une vitre propre.
  Tout le site joue sur ce passage du voilé au net : balayage des images comme une raclette, buée
  à essuyer, photo qui s'éclaircit à mesure des étapes de la méthode.
- **Couleurs** (variables CSS en tête de `main.css`) : papier chaud `#F3EFE7`, encre `#1A1D1B`,
  vert forêt `#15362B` (marque, sections immersives), laiton `#BC955A` (filets, repères), sauge.
  Pas de dégradé décoratif : seuls des voiles sombres servent la lisibilité du texte sur photo.
- **Typographie** : Funnel Display (titres, graisse variable réglée à 380, approches serrées) et
  Funnel Sans (texte, interface). Pas d'italique : le mot mis en valeur passe en vert forêt, un
  peu plus gras, et reçoit un filet laiton qui se trace à l'apparition, comme un coup de raclette
  (classe `is-drawn` posée par `reveals`). Polices de secours ajustées (`size-adjust`) pour éviter
  tout saut de mise en page au chargement.
- **Grille** : 12 colonnes à partir de 900 px, compositions asymétriques, marges généreuses.
- **Points de rupture** : mobile d'abord, puis 700, 900 et 1100 px. Les effets complexes (épinglage,
  image flottante au survol, curseur) sont réservés aux grands écrans ou aux souris.

## Système de mouvement

Deux courbes seulement, pour une signature cohérente :

| Nom | Courbe | Usage |
| --- | --- | --- |
| « Le geste » | `power4.inOut` / `cubic-bezier(.76,0,.24,1)` | Balayages, rideaux, menus : un mouvement de main, appuyé puis freiné |
| « L'arrivée » | `expo.out` / `cubic-bezier(.16,1,.3,1)` | Textes et éléments qui se posent |

Fonctions de `src/js/main.js` (une par effet, chacune autonome) :

| Fonction | Effet |
| --- | --- |
| `heroIntro` | Entrée : balayage de l'image avec lame lumineuse, montée des lignes du titre ; parallaxe au défilement (bureau) |
| `reveals` | Apparitions au défilement, lignes de liste balayées, titres ligne à ligne |
| `wipes` | Révélation « raclette » des images + parallaxe interne |
| `manifesto` | Mots du manifeste qui s'éclairent au fil du défilement (SplitText) |
| `glass` | Vitre embuée en `<canvas>` : le pointeur (ou le doigt) essuie la buée ; deux passages automatiques à l'arrivée |
| `method` | Section épinglée (bureau) : la même photo devient nette étape après étape ; version simple sur mobile |
| `maps` | La carte se découvre de gauche à droite (« le geste »), puis les zones se teintent, les liaisons depuis Saint-André-de-la-Roche se tracent et les repères se posent |
| `mapLinks` | Survol ou focus d'une zone (liste, article ou carte) : la commune, sa liaison et son repère s'allument ensemble. Actif même sans animation |
| `servicesHover`, `cursor`, `magnetic`, `ctaGlow` | Raffinements réservés aux souris : aperçu flottant, curseur à libellé, boutons aimantés, halo |
| `smoothScroll` | Défilement doux Lenis, synchronisé sur l'horloge GSAP (une seule boucle d'animation) |

**Garde-fous :**

- `prefers-reduced-motion` : le script le détecte avant tout affichage (classe `rm`) ; aucune
  animation décorative, pas de défilement doux, pas de buée, pas d'épinglage. Le contenu est visible d'emblée.
- Sans JavaScript, ou si un script ne charge pas : rien n'est masqué (les états initiaux cachés
  n'existent que sous `.js:not(.rm)`, et une sécurité réaffiche tout après 4 s si les animations n'ont pas démarré).
- Les animations ne touchent que `transform`, `opacity` et `clip-path` (pas de recalcul de mise en
  page ; CLS mesuré à 0). Les textes secondaires du héros apparaissent en CSS pur, sans attendre le
  JavaScript, pour un affichage principal rapide (LCP).
- L'épinglage utilise `gsap.matchMedia` : il se crée et se détruit proprement au redimensionnement.
- Les transitions entre pages utilisent les View Transitions natives du navigateur (aucun script) ;
  les navigateurs qui ne les gèrent pas naviguent normalement.

## SEO

- Titre, description, URL canonique, Open Graph et Twitter uniques par page ; un seul H1 ; hiérarchie de titres contrôlée par `npm run check`.
- Adresses propres et parlantes (`/services/nettoyage-bureaux/`), maillage interne : méga-menu, index
  des services, « service suivant », fil d'Ariane, pied de page.
- Données structurées JSON-LD : `HousekeepingService` (entreprise), `Service` et `BreadcrumbList`
  (pages services), `WebSite` (accueil). Uniquement des informations vérifiées : pas d'avis, de note,
  d'horaires ni de prix ; zones desservies limitées à Nice, Menton et Beausoleil.
- `sitemap.xml` et `robots.txt` générés ; redirections des anciennes adresses dans `_redirects`.
- Images : `<picture>` AVIF/WebP, `srcset`/`sizes`, dimensions explicites, textes alternatifs descriptifs, chargement différé hors premier écran.

## Formulaire

Validation accessible (messages liés aux champs, focus sur la première erreur, zone `aria-live`),
puis composition d'un e-mail pré-rempli (`mailto:`), avec copie du message en secours. Si
`formEndpoint` est renseigné dans `src/site.mjs`, l'envoi passe d'abord par ce service (POST), avec
repli sur l'e-mail en cas d'échec. Un champ caché anti-robots écarte les envois automatiques.
