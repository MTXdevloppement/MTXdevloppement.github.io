# RIVELIA PROPRETÉ — Refonte du site

Refonte complète de [riveliaproprete.fr](https://riveliaproprete.fr) : site vitrine statique multi-pages
(14 pages), direction artistique éditoriale, motion design GSAP, SEO local.

- **Le site prêt à publier** est dans `dist/` (HTML/CSS/JS/images statiques, aucune base de données).
- **Les sources** sont dans `src/`, les outils dans `scripts/`.
- **Les captures** (bureau, tablette, mobile) et la **vidéo de démonstration** sont dans `captures/`.

Documents associés :

| Fichier | Contenu |
| --- | --- |
| `ARCHITECTURE.md` | Organisation du code, générateur, système de design et de mouvement |
| `RESSOURCES-ET-LICENCES.md` | Bibliothèques, polices et photographies utilisées, avec leurs licences |

---

## 1. Lancer le site en local

Prérequis : [Node.js](https://nodejs.org) 18 ou plus récent.

```bash
npm install        # installe GSAP, Lenis et les polices (copiés ensuite dans dist/, aucun CDN)
npm run build      # génère dist/ à partir de src/
npm run serve      # serveur local → http://127.0.0.1:4173/
```

Ou en une fois : `npm run dev`.

> Le site utilise des adresses absolues (`/assets/...`, `/services/...`) : il doit être servi à la
> racine d'un domaine (ou par `npm run serve`). Ouvrir `dist/index.html` par double-clic ne
> chargera pas les styles.

Pour changer de port : `node scripts/serve.mjs 8080`.

## 2. Modifier le contenu

Presque tout le texte vit dans **`src/site.mjs`** : coordonnées, zones, services (titres, descriptions,
tâches, FAQ), étapes de la méthode. Après chaque modification : `npm run build`.

| Je veux… | Où |
| --- | --- |
| Changer le téléphone, l'e-mail, les zones | `src/site.mjs` → `site` |
| Modifier un service (texte, FAQ, image) | `src/site.mjs` → `services` |
| Modifier la mise en page d'une page | `src/pages/*.mjs` |
| Modifier l'en-tête, le pied de page, le formulaire | `src/layout.mjs` |
| Changer couleurs, typographies, espacements | `src/css/main.css` (variables en tête de fichier) |
| Ajuster une animation | `src/js/main.js` (une fonction par effet) |

## 3. Scripts disponibles

| Commande | Rôle |
| --- | --- |
| `npm run build` | Génère `dist/` : pages, `sitemap.xml`, `robots.txt`, empreintes de cache |
| `npm run serve` | Sert `dist/` en local avec des adresses propres |
| `npm run check` | Contrôle statique : liens internes, ancres, images (alt, dimensions, srcset), un seul H1, hiérarchie des titres, titres et descriptions uniques, JSON-LD valide, cohérence du plan du site |
| `npm run images` | Re-télécharge et ré-encode les photos (AVIF + WebP, 4 largeurs) depuis `scripts/photos.json`. Python 3 + Pillow (avec AVIF) requis |
| `npm run captures` | Régénère les captures et la vidéo (`captures/`). Serveur lancé + Playwright requis ; ffmpeg pour le .mp4 |
| `node scripts/og.mjs` | Régénère l'image de partage (1200 × 630) et l'icône Apple. Serveur lancé + Playwright requis |
| `python3 scripts/map_fetch.py` puis `python3 scripts/map_build.py` | Re-télécharge les données OpenStreetMap (via Overture Maps) et régénère la carte des zones `src/pages/map-data.mjs`. Python 3 + `pyarrow` + `shapely` requis ; inutile tant que l'emprise ne change pas |

## 4. Mettre en ligne

`dist/` se publie tel quel sur n'importe quel hébergement statique.

- **Cloudflare Pages / Netlify** : dossier de publication `dist`, commande `npm run build`.
  Les fichiers `_redirects` (anciennes adresses → nouvelles) et `_headers` (cache, sécurité) sont pris en compte automatiquement.
- **Autre hébergeur** : déposer le contenu de `dist/` à la racine. Reproduire si possible les
  redirections de `dist/_redirects` (sinon les anciennes adresses `/mentions-legales.html`, etc. afficheront la page 404).
- Après la mise en ligne : déclarer `https://riveliaproprete.fr/sitemap.xml` dans Google Search Console.

> ⚠️ Ce dossier se trouve dans le dépôt `mtxdevloppement.github.io`, qui publie le site
> mtx-developpement.fr. Il a été poussé sur une **branche de travail uniquement**. Ne pas le fusionner
> sur `main` : il serait publié sur mtx-developpement.fr (et y fonctionnerait mal, faute d'être à la racine du domaine).

## 5. Points à confirmer avant publication

Rien n'a été inventé : aucun avis, chiffre, ancienneté, certification, garantie, prix ou horaire.
Les points suivants demandent une décision de votre part :

1. **Formulaire de devis.** Comme sur le site actuel, il n'y a pas de serveur : le formulaire vérifie
   les champs puis **prépare un e-mail** dans la messagerie du visiteur (adresse rivelia.proprete@outlook.fr).
   Pour recevoir les demandes directement, renseigner `formEndpoint` dans `src/site.mjs` (ex. un
   formulaire Formspree, Basin ou Netlify Forms) ; l'envoi se fait alors en arrière-plan, avec repli
   automatique sur l'e-mail. Dans ce cas, **ajouter ce prestataire à la politique de confidentialité**.
2. **Hébergeur dans les mentions légales.** Le texte actuel (hébergement ChatGPT Sites / OpenAI et
   Cloudflare) a été repris à l'identique. À mettre à jour si le nouveau site change d'hébergeur
   (repère `À METTRE À JOUR` dans `src/pages/others.mjs`).
3. **Photographies.** Ce sont des photos d'illustration libres de droits (Unsplash), signalées comme
   telles dans le pied de page et les mentions légales. Elles ne montrent ni vos équipes ni vos
   chantiers. Des photos réelles de vos interventions renforceraient la crédibilité : il suffit de les
   déclarer dans `scripts/photos.json` (ou de remplacer les fichiers de `src/img/`).
4. **Monaco.** Présenté partout comme « sur demande / à confirmer au préalable », comme sur le site
   actuel, et volontairement **exclu des données structurées** (zones desservies : Nice, Menton, Beausoleil).
5. **Adresse dans les données structurées.** Seuls la commune et le code postal sont déclarés aux
   moteurs de recherche ; l'adresse complète reste dans les mentions légales, comme aujourd'hui.
6. **Profil Google / réseaux sociaux.** Aucun lien `sameAs` n'a été ajouté faute de profil confirmé.
   Si une fiche Google Business Profile existe, l'ajouter renforcera le référencement local.
7. **Horaires d'intervention.** Non affichés (non communiqués sur le site actuel).

## 6. Résultats des tests (au moment de la livraison)

Mesurés en local avec Chromium (Playwright), serveur `npm run serve` :

- `npm run check` : 14 pages, 0 erreur (1 avertissement attendu : description courte de la page 404, non indexée).
- 14 pages × 5 largeurs (1440, 1024, 834, 390, 360 px), défilement complet aller-retour : aucune erreur
  JavaScript, aucun débordement horizontal, aucun contenu resté invisible.
- Interactions : méga-menu (survol, clavier, Échap), menu mobile (focus piégé, Échap), formulaire
  (erreurs accessibles, préparation de l'e-mail, présélection `?service=`), FAQ, section épinglée au
  redimensionnement, ancres depuis une autre page, retour arrière, lien d'évitement au premier Tab.
- Mouvement réduit (`prefers-reduced-motion`) : tout le contenu visible d'emblée, pas de défilement
  doux, pas de buée ni d'épinglage. Sans JavaScript : tout le contenu reste lisible.
- Performance (accueil) : CLS 0 ; LCP ≈ 0,1 s en local bureau et ≈ 1,8 s en mobile simulé
  (réseau 1,6 Mb/s + 150 ms de latence, processeur ralenti ×4). Poids transféré ≈ 525–610 Ko.
  Ces mesures locales ne remplacent pas un test PageSpeed Insights une fois le site en ligne.
