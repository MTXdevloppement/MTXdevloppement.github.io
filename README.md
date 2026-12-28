# MTX Développement

Site de MTX Développement (nom commercial MTX Studio) : sites internet, systèmes de fidélité et applications iPhone,
iPad et Mac pour les commerces et les professionnels. Les prix de départ sont affichés (« à partir de », hors taxes) ;
les boutons d’action mènent au formulaire de demande, en bas de chaque page d’offre.

En ligne : https://mtx-developpement.fr/

Contact : mtxdeveloppement@gmail.com

## Modifier le site

Les pages sont assemblées par un petit générateur Python, sans dépendance : `outils/generateur/`.

- `pages/*.html` : le contenu propre de chaque page (accueil, sites internet, fidélité, applications, mentions légales,
  confidentialité, 404). Jetons remplacés à la génération : `{{ROOT}}`, `{{BASE}}`, `{{EMAIL}}`, `{{ARROW}}`,
  `{{PRIX:…}}` (tarifs, table `PRIX` de `gen.py`), `href="{{MAIL_SITE}}"` et les autres boutons d’action (vers le
  formulaire, besoin présélectionné), `href="{{METIER:…}}"` (formulaire, métier dans le message), `{{MAIL_QUESTION}}`
  et `{{MAIL_DONNEES}}` (e-mails préremplis) ;
- `gen.py` : en-tête, menu mobile, section contact et formulaire, tarifs, pied de page, données structurées (JSON-LD,
  FAQ lue dans la page, prix de départ des offres),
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

## Formulaire de demande

Le formulaire de la section contact envoie les demandes par Web3Forms (web3forms.com), qui les transmet par e-mail à
mtxdeveloppement@gmail.com. Pour l’activer : créer la clé d’accès sur web3forms.com avec cette adresse, la coller dans
`WEB3FORMS_KEY` (en haut de `gen.py`), puis régénérer. La clé est publique par conception (elle ne permet que
d’écrire à cette adresse). La politique de sécurité (CSP), le texte du bouton et la page Confidentialité suivent
d’eux-mêmes (`<!--si-formulaire-->` / `<!--sans-formulaire-->` dans `pages/confidentialite.html`).
Sans clé, le formulaire prépare le même message dans la messagerie du visiteur : rien n’est perdu, mais rien ne
passe par le site.

## Tarifs

Prix de départ hors taxes dans la table `PRIX` de `gen.py` (un seul endroit) ; `TAXE` donne la mention affichée
(« HT », ou « TTC » / rien en franchise de TVA). Les pages les citent par `{{PRIX:site-vitrine}}`, etc. ; les données
structurées des services (`offers`, `minPrice`) suivent la même table. Seul `llms.txt`, écrit à la main, est à mettre à jour
séparément.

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
