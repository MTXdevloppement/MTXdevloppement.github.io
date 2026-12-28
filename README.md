# MTX Développement

Site de MTX Développement (nom commercial MTX Studio) : sites web, cartes de fidélité, applications iPhone, iPad, Mac
et web, et outils IA sur mesure, pour les professionnels comme pour les particuliers. Aucun prix affiché : chaque
projet a son devis gratuit.

En ligne : https://mtx-developpement.fr/

Contact : mtxdeveloppement@gmail.com

## Structure (version 5, décembre 2026)

Tout le site partage le même design : fond noir, polices du système, même en-tête et même pied de page.

- `index.html` : l’accueil, une page unique écrite à la main (services, fidélité, réalisations, formules, méthode,
  studio, contact). Styles dans `assets/css/site.css`, interactions dans `assets/js/site.js` (aucune dépendance).
  Chaque réalisation a un lien direct qui ouvre sa fiche et son film : `/#p-<app>` (par exemple `/#p-gorun`).
- `mentions-legales.html`, `confidentialite.html`, `404.html` : pages de texte, construites à partir de
  `outils/generateur/pages/<nom>.html`.
- `assistance/` et `realisations/<app>/confidentialite/` : page d’assistance des apps et politique de confidentialité
  de chaque app, construites à partir des données de `outils/generateur/apps.py`. Ces adresses sont déclarées dans
  App Store Connect : ne pas les changer.
- Anciennes adresses : `/sites-internet/`, `/fidelite/`, `/applications/`, `/intelligence-artificielle/`, les
  anciennes pages de tarifs, de refonte, de contact… renvoient vers la section de l’accueil qui les remplace, et les
  anciennes pages des réalisations (`/realisations/<app>/`) ouvrent la carte de l’app sur l’accueil.
- `realisations/viewer/exemple/atelier-lune/` : site d’exemple fictif qui sert aux démonstrations de MTX Viewer
  (non indexé, photos créditées dans `img/credits.txt` et dans les mentions légales).

## Modifier le site

- L’accueil : éditer `index.html`, `assets/css/site.css` ou `assets/js/site.js` directement.
- Le reste : éditer `outils/generateur/pages/<nom>.html` (pages de texte), `outils/generateur/apps.py` (assistance et
  politiques des apps) ou la liste `REDIRECTIONS` de `outils/generateur/construire.py`, puis reconstruire.

```sh
python3 outils/generateur/construire.py .   # pages de texte, pages des apps, redirections, plan du site
npm run check                               # liens, ancres, titres, images, plan du site
python3 outils/verifier.py .
```

Aperçu local : `npm run dev`, puis http://127.0.0.1:8765/

Fichiers du générateur : `gabarit.py` (en-tête, menu, pied de page, sécurité), `construire.py` (ce qui est
construit), `apps.py` (données des apps), `plan.py` (`sitemap.xml`), `pages/` (corps des pages de texte).

## Images et films

- `assets/video/<app>.mp4` et `assets/img/projets/<app>-affiche.webp` : le film de chaque réalisation et son affiche.
  Films en 720 × 1280 (H.264, son AAC), tirés des vraies interfaces avec des données de démonstration fictives.
  Pour en ajouter un : `ffmpeg -i source.mp4 -vf scale=720:1280 -c:v libx264 -crf 27 -maxrate 900k -bufsize 1800k
  -c:a aac -b:a 96k -movflags +faststart assets/video/<app>.mp4`, puis une carte dans `index.html`.
- `assets/img/apps/` : icônes des apps.
- `assets/img/photos/` : photos des exemples fictifs (Maison Arlette, Café Lumen, Les Aubiers), toutes libres de
  droits (CC0) ; auteurs et liens dans les mentions légales.
- Tout est hébergé ici : aucune requête vers un service tiers (CSP `default-src 'self'`). Toute nouvelle image doit
  être libre de droits ou produite pour le site.

Les versions précédentes (pages d’offres, anciennes pages des réalisations et leurs outils de fabrication des films)
restent dans l’historique Git : `git show 8d8027d` (version 5 d’origine) ou `5b1b089` (version 4.1).

Direction artistique : voir `DIRECTION.md`.
