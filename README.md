# MTX Développement

Site de MTX Développement (nom commercial MTX Studio) : sites internet, systèmes de fidélité et applications iPhone,
iPad et Mac pour les commerces et les professionnels. Aucun prix affiché : chaque bouton ouvre un e-mail prérempli.

En ligne : https://mtx-developpement.fr/

Contact : mtxdeveloppement@gmail.com

## Modifier le site

Les pages sont assemblées par un petit générateur Python, sans dépendance : `outils/generateur/`.

- `pages/*.html` : le contenu propre de chaque page (accueil, sites internet, fidélité, applications, mentions légales,
  confidentialité, 404). Jetons remplacés à la génération : `{{ROOT}}`, `{{BASE}}`, `{{EMAIL}}`, `{{ARROW}}`,
  `{{MAIL_PROJET}}` et les autres e-mails préremplis, `{{METIER:…}}` ;
- `gen.py` : en-tête, menu mobile, section contact, pied de page, données structurées (JSON-LD, FAQ lue dans la page),
  politique de sécurité (CSP), versions des fichiers (`?v=`), redirections des anciennes adresses ;
- `appareils.py` : les appareils dessinés. Dans une page, `<x-iphone>`, `<x-safari url="…">` et `<x-macbook app="…">`
  entourent un écran ; le générateur les remplace par l’appareil complet (cadre, barre d’état, île dynamique, barre
  d’outils, barre des menus) et n’ajoute les icônes (symboles SVG) qu’aux pages qui en ont besoin ;
- `apps.py` : la page d’assistance des apps et la politique de confidentialité de chaque app (adresses déclarées dans
  App Store Connect, à ne pas changer : `/realisations/<app>/confidentialite/`) ;
- `plan.py` : le plan du site (`sitemap.xml`) ;
- `images.mjs` : les images de partage (`og-*.png`), tirées des pages elles-mêmes (Playwright et le serveur local
  `npm run dev` nécessaires).

Après une modification :

```sh
python3 outils/generateur/gen.py .
python3 outils/generateur/apps.py .
python3 outils/generateur/plan.py .
npm run check          # liens, ancres, titres, images, plan du site
```

Pour un aperçu non indexé dans `/apercu/`, ajouter `--apercu` aux deux premières commandes.

## Ce qui reste en ligne sans être lié

- `/realisations/<app>/` : les anciennes pages des réalisations restent accessibles par leur adresse (liens déjà
  partagés, fiches App Store) mais ne sont plus liées depuis le site et sont marquées `noindex`. Leur code et leur
  direction leur sont propres : le générateur n’y touche pas, sauf pour les politiques de confidentialité.
- Les anciennes adresses (`/intelligence-artificielle/`, `/sites-internet/tarifs/`, `/sites-internet/refonte/`,
  `/realisations.html`, `/formules.html`, `/contact.html`, `/services.html`, `/studio.html`) renvoient vers la page
  qui les remplace.

## Images des exemples

`assets/img/demo/` : rendus 3D réalisés pour le site (boulangerie, salon de coiffure) et une photo du domaine public
(tasse de café, Rachel Michetti / Pikolo Espresso Bar, CC0, diffusée avec scikit-image). Les crédits figurent dans
les mentions légales ; toute nouvelle image doit être libre de droits ou produite pour le site, et hébergée ici
(aucune requête vers un service tiers).

Direction artistique : voir `DIRECTION.md`.
