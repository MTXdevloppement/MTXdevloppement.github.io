# MTX Développement : refonte (version 7, 31 décembre 2026)

> Textes entièrement réécrits le 1er janvier 2027 (refonte éditoriale, design inchangé). Règles de rédaction : voir
> « Écrire pour le site » dans `README.md`. Les phrases citées ci-dessous peuvent dater de la version précédente.

Validée et mise en ligne le 31 décembre 2026. L'ancienne direction reste décrite dans `DIRECTION.md`. La proposition précédente
(« Sur mesure ») a été refusée ; elle est conservée dans `Versions précédentes/version-sur-mesure.zip`. L'état avant les animations : `version-7-avant-animations.zip` ; avant les démos cliquables : `version-7-animee.zip`.

## Référence : apple.com
Demande : s'approcher le plus possible de la philosophie et de la sobriété d'apple.com.
- Retenu : une idée par tuile, un nom, une phrase, deux boutons, un grand visuel ; blanc, gris très clair et noir ; le
  bleu réservé aux actions ; barre fine translucide ; rangées qui glissent ; notes et fil d'Ariane en petit en pied de page.
- Écarté : logo, images, textes et fichiers de police d'Apple. Rien n'en est copié. Le pied de page rappelle que MTX Studio
  est indépendant et cite les marques.

## Couleur et typographie
Fonds blanc, #F5F5F7 et noir ; action #0071E3. Thème clair par défaut pour tous, sombre avec le bouton.
Police du système de chaque appareil (San Francisco sur Apple, Segoe UI sur Windows, etc.) : aucun fichier à charger.

## Visuels
Images de synthèse faites dans Blender, en local, avec les vraies captures des apps : `assets/img/calques/`.
Logo : le X en dégradé du site actuel (`LOGO` dans `gabarit.py`).
Les Aubiers, Atelier Lune et les commerces des cartes sont fictifs, et c'est écrit en pied de page.

## Mouvement (ajouté le 31 décembre 2026)
Le visuel raconte ce que fait le produit ; seules la position et la transparence bougent. Tout est affiché en place si le
visiteur demande moins d'animations, ou sans JavaScript.
- Accueil : « Votre [métier] × MTX = [résultat] », reprise du site actuel, avec bouton pause. Exemples : `EXEMPLES` dans `mtx.js`.
- Cartes de fidélité : elles sortent de derrière le téléphone et s'ouvrent en queue de paon, au rythme du défilement.
- iPhone : les deux de côté sortent de derrière celui du centre. Mac : l'écran s'ouvre, puis le téléphone arrive.
- Titres, cartes et étapes en cascade ; phrase du studio qui s'allume mot à mot ; tampons posés un à un ; site d'exemple qui
  passe seul du téléphone à l'ordinateur.
- Chaque appareil est une image séparée (`assets/img/calques/`), placée par `outils/generateur/calques.json` ; fonction
  `scene()` de `gabarit.py`, styles « Scènes » de `mtx.css` (variable `--p` : 0 replié, 1 déployé).

## Appareils cliquables (ajouté le 31 décembre 2026)
Chaque iPhone, Mac et tablette du site s'essaie : les vraies captures du projet, reliées par leurs vrais boutons, et quelques
fonctions rejouées en direct (course, tri de photos, partie de Space, tableur, tampons). Rien n'est enregistré ni envoyé.
- `assets/js/demos.js` : les scénarios (objet `P`) ; `assets/css/demos.css` : leurs styles. Chargés seulement quand un appareil
  approche de l'écran, ou au premier clic. Un cercle bleu montre où commencer ; un clic à côté montre toutes les zones.
- Sur ordinateur, la démo se joue dans l'appareil. Si l'écran affiché est trop petit (téléphone), elle s'ouvre en grand.
- Place exacte des écrans : `outils/generateur/ecrans.json`, posée par `scene()` (`data-e`, `data-q`).
- Atelier Lune et Les Aubiers (sites d'exemple) répondent aussi aux clics.

## Vraies photos sur les cartes
`assets/img/cartes/` : une photo par commerce, dans le bandeau des cartes en éventail, du téléphone et de la carte à essayer.
Trois étaient déjà dans les projets MTX (licence Unsplash), trois viennent de Wikimedia Commons (CC0). Crédits dans les
mentions légales.

## Fond de la première animation
Variable `--hero` de `assets/css/mtx.css`, une ligne pour le thème clair, une pour le sombre. Contrastes calculés : textes
et liens au moins 4,5:1, résultat en dégradé (très grands caractères) au moins 3,7:1.

## Réalisations
Vingt : les treize du site actuel et Épure, Synapse, Tiroir, Élan, Memora, Maillon et MTX Loyalty, avec le même modèle de
fiche (film, cinq captures, trois points). Filtre iPhone, Mac, Web et IA (`data-f` sur chaque fiche).

## Fichiers
- `assets/css/mtx.css`, `assets/js/mtx.js`, `assets/js/theme.js` : tout le site ; `demos.css` et `demos.js` : les appareils cliquables.
- Pages internes : `outils/generateur/` puis `python3 outils/generateur/construire.py .` L'accueil (`index.html`) se modifie
  directement.
- Contrôles : `npm run check` et `python3 outils/verifier.py .`
- `site.css`, `site.js` et `doc.js` (site actuel) ne sont plus chargés ; conservés en attendant validation.

## Contenu déplacé
- Questions fréquentes sur la fidélité et carte à essayer : de l'accueil vers `carte-fidelite-digitale/`.
- Site d'exemple redimensionnable : dans `creation-site-internet/`.
- Retirée : la démonstration de conversation avec l'IA et la liste des options de fidélité de l'accueil.
