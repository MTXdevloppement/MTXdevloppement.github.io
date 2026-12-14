# Ressources externes et licences

Toutes les ressources sont **gratuites, utilisables commercialement et auto-hébergées** : le site
ne charge rien depuis un serveur tiers (ni police Google, ni CDN, ni outil de mesure d'audience),
ce qui évite un bandeau de consentement aux cookies et protège la vitesse d'affichage.
Aucune ressource payante n'a été utilisée.

## Bibliothèques JavaScript

| Ressource | Version | Licence | Usage | Vérification |
| --- | --- | --- | --- | --- |
| [GSAP](https://gsap.com) (+ ScrollTrigger, SplitText) | 3.15.1 | [Licence standard « no charge » de GSAP](https://gsap.com/standard-license) | Animations, défilement scénarisé, découpe des mots | Licence indiquée dans `node_modules/gsap/package.json`. Depuis 2025, GSAP et tous ses plugins (dont SplitText) sont gratuits, y compris pour un usage commercial. La licence exclut seulement les outils concurrents de Webflow (constructeurs de sites visuels), ce qui ne concerne pas ce site. |
| [Lenis](https://github.com/darkroomengineering/lenis) | 1.3.30 | MIT | Défilement doux | Fichier `node_modules/lenis/LICENSE` |

Elles sont copiées depuis `node_modules/` dans `dist/assets/vendor/` lors de la construction.

## Polices

| Police | Licence | Source | Fichiers servis |
| --- | --- | --- | --- |
| [Funnel Display](https://github.com/Dicotype/Funnel) (variable, 300–800) | SIL Open Font License 1.1 | Paquet `@fontsource-variable/funnel-display` 5.3.1 | 1 fichier WOFF2 variable, sous-ensemble latin |
| [Funnel Sans](https://github.com/Dicotype/Funnel) (variable, 300–800) | SIL Open Font License 1.1 | Paquet `@fontsource-variable/funnel-sans` 5.3.1 | 1 fichier WOFF2 variable, sous-ensemble latin |

La licence OFL autorise l'usage commercial et l'intégration dans un site ; elle interdit seulement la
revente des polices seules. Textes complets : `node_modules/@fontsource*/*/LICENSE`.

## Photographies

14 photographies d'**illustration** issues d'[Unsplash](https://unsplash.com), sous
[licence Unsplash](https://unsplash.com/license) : utilisation gratuite, y compris commerciale,
sans autorisation ni attribution obligatoire. Elles ne doivent pas laisser croire qu'une personne
photographiée ou l'auteur cautionne l'entreprise, et ne peuvent pas être revendues telles quelles.
Aucune ne porte de filigrane.

Elles sont signalées comme photos d'illustration dans le pied de page et les mentions légales ; elles
ne représentent ni les équipes ni les interventions de RIVELIA PROPRETÉ.

| Nom dans le projet | Adresse source (service d’images Unsplash) | Utilisation |
| --- | --- | --- |
| `geste` | https://images.unsplash.com/photo-1603712725038-e9334ae8f39f | Visuel principal de l’accueil |
| `nice-reflet` | https://images.unsplash.com/photo-1491166617655-0723a0999cfc | Nice, Promenade du Paillon (accueil, page Zones) |
| `bureaux` | https://images.unsplash.com/photo-1462826303086-329426d1aef5 | Service bureaux ; aperçu du méga-menu |
| `bureaux-verre` | https://images.unsplash.com/photo-1497366754035-f200968a6e72 | Périmètre des services bureaux et vitres |
| `copro` | https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb | Service copropriétés ; méga-menu |
| `circulations` | https://images.unsplash.com/photo-1580256081112-e49377338b7f | Périmètre du service copropriétés |
| `location` | https://images.unsplash.com/photo-1600566753151-384129cf4e3e | Service locations saisonnières ; méga-menu |
| `salle-de-bain` | https://images.unsplash.com/photo-1600607688066-890987f18a86 | Périmètre du service locations saisonnières |
| `commerce` | https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d | Service commerces ; méga-menu |
| `remise` | https://images.unsplash.com/photo-1513694203232-719a280e022f | Service remise en état ; méga-menu |
| `vitres` | https://images.unsplash.com/photo-1600573472550-8090b5e0745e | Service vitres, vitre embuée de l’accueil ; méga-menu |
| `detail` | https://images.unsplash.com/photo-1585421514284-efb74c2b69ba | Manifeste de l’accueil (recadrée pour écarter une étiquette de marque) |
| `lumiere` | https://images.unsplash.com/photo-1618221195710-dd6b41faaea6 | Méthode (photo qui s’éclaircit) ; périmètre du service commerces |
| `architecture` | https://images.unsplash.com/photo-1523217582562-09d0def993a6 | Périmètre du service remise en état |

Traitement appliqué (`scripts/images.py`) : recadrage, étalonnage commun léger (saturation
réduite, noirs adoucis, légère chaleur) pour une série cohérente, export AVIF et WebP en 4 largeurs.
Les originaux téléchargés sont conservés hors du dépôt (`assets-src/`, ignoré par git).

> Ces adresses sont celles d'où les fichiers ont été téléchargés (vérifiées pendant le projet).
> Les pages auteur correspondantes se retrouvent sur unsplash.com par recherche d'image. Avant
> publication, il est prudent de vérifier que chaque photo est toujours en ligne.

## Contenus et informations de l'entreprise

Source : le site actuel [riveliaproprete.fr](https://riveliaproprete.fr) (consulté pour cette refonte).
Repris tels quels : coordonnées, zones, descriptions des six services, les trois étapes de la
méthode, mentions légales, CGV et politique de confidentialité. Les textes nouveaux reformulent ces
informations sans rien ajouter de factuel (aucun avis, chiffre, ancienneté, certification, garantie ou prix).

## Carte des zones

Fond de carte construit pour ce projet à partir des données **OpenStreetMap**, distribuées par
l'**Overture Maps Foundation** (version `2026-11-18.0`, thèmes *divisions* et *base* : limites de
communes, bathymétrie, cours d'eau). Licence : [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/),
qui autorise l'usage commercial **à condition de créditer la source** : la mention « © contributeurs
OpenStreetMap, via Overture Maps Foundation » figure sous chaque carte et ne doit pas être retirée.

Fabrication (hors site, à relancer seulement pour modifier l'emprise) :

1. `python3 scripts/map_fetch.py` télécharge les données publiques d'Overture (Amazon S3, accès
   anonyme) dans `assets-src/map/` (ignoré par git). Prérequis : `pip install pyarrow shapely`.
2. `python3 scripts/map_build.py` projette, simplifie (~20 m) et écrit `src/pages/map-data.mjs`
   (chemins SVG, ~50 Ko non compressés). Le site lui-même n'embarque aucune bibliothèque de carte
   et ne contacte aucun serveur de tuiles.

Seules Nice, Menton et Beausoleil sont teintées comme zones d'intervention, Saint-André-de-la-Roche
comme base, Monaco hachuré « sur confirmation préalable » : les « alentours » de Nice ne sont pas
délimités, faute d'information fournie.

## Outils de développement (non livrés avec le site)

Node.js (construction), Python 3 + Pillow (encodage des images), Python 3 + pyarrow + shapely
(données de la carte), Playwright / Chromium (tests, captures, image de partage), ffmpeg (vidéo de démonstration).
