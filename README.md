# MTX Développement

Site de MTX Développement (nom commercial MTX Studio) : sites web, cartes de fidélité, applications iPhone, iPad, Mac
et web, et outils IA sur mesure, pour les professionnels comme pour les particuliers. Aucun prix affiché : chaque
projet a son devis gratuit.

En ligne : https://mtx-developpement.fr/

Contact : mtxstudio@proton.me

## Structure (version 5, 7 décembre 2026)

- `index.html` : l’accueil, une page unique écrite à la main (services, fidélité, réalisations, formules, méthode,
  studio, contact). Styles dans `assets/css/site.css`, interactions dans `assets/js/site.js` (aucune dépendance).
- `mentions-legales.html`, `confidentialite.html`, `404.html` : assemblées par `outils/generateur/pages_v5.py` à
  partir de `outils/generateur/pages/<nom>.html`, avec l’en-tête, le menu et le pied de page de l’accueil
  (`assets/js/doc.js` pour le menu mobile).
- `assistance/` et `realisations/<app>/confidentialite/` : page d’assistance des apps et politique de confidentialité
  de chaque app (adresses déclarées dans App Store Connect, à ne pas changer). Assemblées par `apps.py` avec le gabarit
  de la version 4 (`gen.py`, `assets/css/vitrine.css`).
- Les anciennes adresses (`/sites-internet/`, `/fidelite/`, `/applications/`, `/intelligence-artificielle/`,
  `/sites-internet/tarifs/`, `/sites-internet/refonte/`, `/realisations.html`, `/formules.html`, `/contact.html`,
  `/services.html`, `/studio.html`) renvoient vers la section de l’accueil qui les remplace. Elles sont écrites par
  `gen.py` (liste `REDIRECTIONS`).
- `/realisations/<app>/` : les anciennes pages des réalisations restent accessibles par leur adresse (liens déjà
  partagés, fiches App Store) mais ne sont plus liées depuis le site et sont marquées `noindex`.

## Modifier le site

- L’accueil : éditer `index.html`, `assets/css/site.css` ou `assets/js/site.js` directement.
- Les mentions légales, la confidentialité ou la page 404 : éditer `outils/generateur/pages/<nom>.html`, puis
  `python3 outils/generateur/pages_v5.py .`
- L’assistance ou une politique de confidentialité d’app : `outils/generateur/apps.py`, puis
  `python3 outils/generateur/apps.py .`
- Une redirection : liste `REDIRECTIONS` de `outils/generateur/gen.py`, puis `python3 outils/generateur/gen.py .`

Puis, dans tous les cas :

```sh
python3 outils/generateur/plan.py .   # plan du site (sitemap.xml)
npm run check                         # liens, ancres, titres, images, plan du site
```

Aperçu local : `npm run dev`, puis http://127.0.0.1:8765/

## Images, films et polices

- `assets/video/` et `assets/img/projets/` : films et captures des réalisations, tirés des vraies interfaces des apps
  du studio avec des données de démonstration fictives. `assets/img/apps/` : leurs icônes.
- `assets/img/photos/` : photos des exemples fictifs (Maison Arlette, Café Lumen, Les Aubiers), toutes libres de
  droits (CC0) ; auteurs et liens dans les mentions légales.
- L’accueil et les pages de texte utilisent les polices du système. Les pages d’assistance gardent Bricolage
  Grotesque, Geist et Geist Mono, hébergées avec le site.
- Tout est hébergé ici : aucune requête vers un service tiers (CSP `default-src 'self'`). Toute nouvelle image doit
  être libre de droits ou produite pour le site.

Direction artistique : voir `DIRECTION.md`.
