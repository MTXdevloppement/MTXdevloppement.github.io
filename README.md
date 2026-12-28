# MTX Studio

Site de MTX Studio : des apps pour iPhone, iPad, Apple Watch et Mac, des sites et applications web, des logiciels sur mesure, des systèmes d’IA, des jeux, et le site de chacun.

En ligne : https://mtx-developpement.fr/

Contact : mtxdeveloppement@gmail.com

## Modifier le site

Les pages du studio (accueil, trois pôles, formules, refonte, assistance, mentions légales, confidentialité, 404) sont
assemblées par un petit générateur Python, sans dépendance : `outils/generateur/`.

- `pages/*.html` : le contenu propre de chaque page ;
- `gen.py` : en-tête, barre globale, barre du pôle, menu mobile, pied de page et données structurées communs ;
- `config.py` : liste des pages, réalisations, objets des premiers écrans (vitrine, scène iPhone, étagère d’appareils) ;
- `apps.py` : la page d’assistance des apps ; avec `--confidentialite`, les politiques de confidentialité rangées dans
  `/realisations/`, qui gardent le gabarit de la version 2 (`gen_v2.py`) ;
- `plan.py` : le plan du site.

Après une modification : `python3 outils/generateur/gen.py .`, `python3 outils/generateur/apps.py .`,
`python3 outils/generateur/plan.py .`, puis `npm run check` pour vérifier liens, ancres, titres, images et plan du site.
Pour un aperçu non indexé dans `/apercu/`, ajouter `--apercu` aux deux premières commandes.

Les sites des réalisations (`/realisations/`) ont chacun leur code et leur direction : le générateur n’y touche pas.
Direction artistique du site du studio : voir `DIRECTION.md`.
