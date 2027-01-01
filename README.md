# MTX Développement

Site de MTX Développement (nom commercial dans les mentions légales : MTX Studio) : sites internet, applications iPhone,
iPad, Mac et web, outils métiers, cartes de fidélité et outils IA, d’abord pour les indépendants, commerçants, artisans,
TPE et PME, et aussi pour les particuliers. Prix de départ affichés,
devis gratuit à prix fixe.

En ligne : https://mtx-developpement.fr/

Contact : mtxdeveloppement@gmail.com

## Structure (janvier 2027)

Tout le site partage le même design, en thème sombre (fond noir) ou clair (fond blanc) : polices du système, même
en-tête et même pied de page.

- `index.html` : l’accueil, une page unique écrite à la main (services, fidélité, réalisations, formules, méthode,
  studio, contact). Styles dans `assets/css/mtx.css`, interactions dans `assets/js/mtx.js`, thème dans
  `assets/js/theme.js`, démonstrations à manipuler dans `assets/js/demos.js` (aucune dépendance). Quelques blocs sont
  partagés avec les autres pages et réécrits par le générateur entre deux repères : `<!-- contact -->` (section
  contact), `<!-- langues -->`, `<!-- hreflang -->`. Les modifier dans `outils/generateur/gabarit.py`, pas ici.
  Chaque réalisation a un lien direct qui ouvre sa fiche (son film, puis ses captures d’écran à un clic) : `/#p-<app>` (par exemple `/#p-gorun`).
- `it/`, `en/` : accueil et page de confidentialité en italien et en anglais, fabriqués à partir des pages françaises
  (voir « Langues »). Ne pas les modifier à la main.
- `mentions-legales.html`, `confidentialite.html`, `404.html` : pages de texte, construites à partir de
  `outils/generateur/pages/<nom>.html`.
- `assistance/` et `realisations/<app>/confidentialite/` : page d’assistance des apps et politique de confidentialité
  de chaque app, construites à partir des données de `outils/generateur/apps.py`. Ces adresses sont déclarées dans
  App Store Connect : ne pas les changer.
- Pages de service (v5.6) : `/creation-site-internet/`, `/application-ios/`, `/application-macos/`,
  `/application-web/`, `/solutions-ia/`, `/carte-fidelite-digitale/`, une par intention de recherche. Construites par
  `outils/generateur/services.py` (en-tête, méthode, autres expertises, formulaire de contact, JSON-LD WebPage, Service,
  BreadcrumbList et FAQPage tirée des questions affichées) ; le corps propre à chaque page est dans
  `outils/generateur/pages/services/<slug>.html` (jetons `{{ROOT}}`, `{{PRIX:cle}}`, `{{IC:nom}}`, `{{TRAVAUX:cle,cle}}`).
  Rien d’inventé : réalisations, prix et garanties sont ceux de l’accueil. Chaque page a son bouton principal (`cta`), sa
  méthode et son appel final dans `SERVICES`.
- Anciennes adresses : `/sites-internet/` (et ses pages tarifs et refonte), `/fidelite/`, `/applications/` et
  `/intelligence-artificielle/` renvoient vers la page de service qui les remplace ; les anciennes pages de contact,
  formules… renvoient vers la section de l’accueil, et les anciennes pages des réalisations (`/realisations/<app>/`)
  ouvrent la carte de l’app sur l’accueil.
- `realisations/viewer/exemple/atelier-lune/` : site d’exemple fictif qui sert aux démonstrations de MTX Viewer
  (non indexé, photos créditées dans `img/credits.txt` et dans les mentions légales).

## Écrire pour le site (janvier 2027)

- **Nom** : toujours « MTX Développement ». « MTX Studio » ne reste que dans les mentions légales, dans les alias des
  données structurées (`alternateName`) et pour la fiche Google, qui porte encore ce nom.
- **Ton** : « nous » pour le studio, « vous » pour le client (« tu » en italien). Partir d’une situation réelle, puis
  dire ce que ça change. Pas de slogan en trois mots, pas de superlatif, pas de jargon sans explication.
- **Ne pas écrire** sans preuve : délai de réponse, classement Google, nombre de clients, témoignage, mise en production.
- **Propriété** : domaine, comptes et contenus au nom du client ; la remise du code et les droits d’utilisation sont
  « précisés dans le devis ».
- **Fidélité** : les fonctions avancées (relances, jeu, parrainage, statistiques…) sont des options du devis.
- **Longueur** : sur l’accueil, la phrase sous le titre d’un service tient sur une ligne à 390 px (environ 35 signes) et
  son premier bouton ne dépasse pas 16 signes, sinon le visuel vient toucher les boutons sur téléphone.

## Modifier le site

- L’accueil : éditer `index.html`, `assets/css/mtx.css` ou `assets/js/mtx.js` directement, puis reconstruire : le
  générateur met à jour le `?v=` de chaque feuille de style et script dans toutes les pages (8 premiers caractères du
  SHA-1 du fichier). Un fichier modifié change ainsi d’adresse : dès que la page est rechargée, le navigateur (Safari sur iPhone
  compris) prend le nouveau au lieu de l’ancien gardé en cache. La page elle-même reste en cache 10 minutes au plus
  (GitHub Pages).
  `npm run check` signale tout `?v=` périmé.
- Le reste : éditer `outils/generateur/pages/<nom>.html` (pages de texte), `outils/generateur/apps.py` (assistance et
  politiques des apps) ou la liste `REDIRECTIONS` de `outils/generateur/construire.py`, puis reconstruire.

```sh
python3 outils/generateur/construire.py .   # pages de texte, pages des apps, redirections, plan du site, ?v= (npm run build)
npm run check                               # liens, ancres, titres, images, plan du site
python3 outils/verifier.py .
```

Aperçu local : `npm run dev`, puis http://127.0.0.1:8765/ (si le port 8765 est déjà pris :
`python3 -m http.server 8790 --bind 127.0.0.1`, puis http://127.0.0.1:8790/).

Fichiers du générateur : `gabarit.py` (en-tête, menu, pied de page, sécurité, prix, section contact), `construire.py`
(ce qui est construit), `services.py` (pages de service), `apps.py` (données des apps), `langues.py` et `langues.json`
(italien et anglais), `plan.py` (`sitemap.xml`), `pages/` (corps des pages de texte).

## Prix

Une seule source : `PRIX`, en haut de `outils/generateur/gabarit.py`. Changer un montant puis reconstruire le met à jour
partout : accueil (éléments `data-prix`), pages de service, données structurées, versions italienne et anglaise.
À reprendre à la main : `llms.txt`. L’année du pied de page est celle de la construction.

## Formulaire et note Google

Le site est statique : deux petites fonctions hébergées chez Supabase (projet `mtx-site`, Paris) font ce qu’il ne peut pas
faire seul. Leur source est dans `outils/supabase/`.

- `contact` : vérifie la demande, l’enregistre dans la table `demandes`, puis l’envoie par e-mail avec Brevo. Si l’e-mail
  échoue, la demande reste enregistrée et repart avec la suivante, ou le lendemain matin (tâche `relance`). Sans aucune
  demande pendant 30 jours, le studio reçoit un e-mail de contrôle, qui garde aussi la clé Brevo active (Brevo désactive
  une clé restée 90 jours sans usage). Protection : champ piège pour les robots, cinq
  demandes par heure et par adresse IP (gardée sous forme d’empreinte, effacée après un jour). Les demandes sont effacées
  après trois ans (tâche `menage`, chaque nuit).
- `avis` : demande à Google la note et le nombre d’avis de la fiche, trente fois par jour au plus. Sans réponse, la page
  garde la note écrite dans `index.html` (5,0) : la corriger si la vraie note baisse.

Secrets, à saisir dans Supabase (Edge Functions, Secrets), jamais dans ce dépôt : `BREVO_API_KEY` et `GOOGLE_PLACES_KEY` ;
facultatifs : `EXPEDITEUR`, `DESTINATAIRE`, `GOOGLE_PLACE_ID`. L’expéditeur doit être validé dans Brevo.

## Langues

L’adresse principale s’ouvre dans la langue du navigateur (début de `assets/js/theme.js`) : français, italien, et anglais
pour toutes les autres. Le choix fait dans le menu déroulant de l’en-tête est retenu (`localStorage`, clé `mtx-langue`) et
passe avant. Seule l’adresse `/` redirige : un lien direct vers `/it/`, `/en/` ou une autre page est respecté. Les robots ne
sont jamais redirigés, sinon Google, qui se présente en anglais, ne verrait plus la page française. Pour tester avec
Playwright, donner une langue au navigateur (`locale: 'fr-FR'`), anglais par défaut.

`langues.json` contient une ligne par texte : français, italien, anglais (`{€}` marque un prix). Après un changement de
texte dans `index.html` ou `pages/confidentialite.html`, reconstruire : si une traduction manque, la construction s’arrête
et affiche la ligne à compléter. Les textes écrits par les scripts (messages du formulaire, démonstrations) sont dans la
table `T` de `mtx.js`, la table `trad` de `demos.js` et le début de `theme.js`. Pages de service, mentions légales, interfaces
des apps et films restent en français.

## Thème clair et thème sombre

Chaque page existe en thème sombre (celui de la version 5, inchangé) et en thème clair. La bascule soleil / lune de
l’en-tête passe de l’un à l’autre sans recharger la page.

- **Quel thème** : clair à la première visite. Dès que le visiteur touche la bascule, son choix est gardé dans ce navigateur (`localStorage`, clé `mtx-theme`), sur
  toutes les pages et aux visites suivantes ; les autres onglets ouverts suivent.
- `assets/js/theme.js` pose `data-theme="dark"` ou `"light"` sur `<html>`. Il est chargé dans le `<head>`, avant
  `mtx.css` et sans `defer`, pour que le bon thème soit en place dès le premier affichage (aucun flash) ; c’est un
  fichier à part parce que la CSP interdit les scripts écrits dans la page. Il met aussi à jour
  `meta[name=theme-color]` et le libellé de la bascule, et anime le changement : un cercle qui s’étend depuis le
  bouton (View Transitions), un simple fondu dans les navigateurs qui ne les connaissent pas, rien avec
  `prefers-reduced-motion`.
- Sans JavaScript : thème sombre, bascule masquée.
- **Couleurs** : elles passent par les jetons du `:root` de `mtx.css` (`--bg`, `--tile`, `--fg`, `--gray`, `--link`,
  `--line`, `--grad`…), dont les valeurs sont celles du thème sombre. La section « THÈME CLAIR », en fin de fichier,
  les redéfinit (`:root[data-theme="light"]`) et ajuste les maquettes qui en ont besoin. Pour un voile qui s’inverse
  avec le thème : `rgba(var(--on),.08)` (blanc en sombre, noir en clair). Une nouvelle règle utilise ces jetons
  plutôt qu’une couleur écrite en dur, ou ajoute sa variante claire dans cette section.
- Pages construites : la bascule et la balise du script viennent de `gabarit.py` (constante `TOGGLE`) ; reconstruire
  après une modification.
- Pour vérifier : la bascule, ou l’émulation de `prefers-color-scheme` dans les outils de développement du
  navigateur (après `localStorage.removeItem('mtx-theme')` dans la console, pour revenir au thème de l’appareil).

## Images et films

- `assets/img/ecrans/<app>-<n>.webp` : les captures d’écran de chaque réalisation, prises sur les vraies apps (simulateur
  iOS, fenêtres Mac, navigateur) avec des données de démonstration fictives. Aucune image dessinée ou générée. Téléphone :
  640 px de large au plus ; fenêtre : 1600 px. La carte montre les deux premières (téléphone) ou la première (fenêtre) ;
  la fiche les montre toutes, dans l’ordre de l’attribut `data-shots` de la carte (`type|légende;…`, type `p` téléphone
  ou `m` fenêtre). Pour en ajouter une : `cwebp -q 80 -m 6 -sharp_yuv capture.png -o assets/img/ecrans/<app>-<n>.webp`,
  puis une entrée dans `data-shots`.
  Les photos visibles dans les captures (souvenirs d’Escale, photo et fond d’écran de Mue) sont de vraies photos de
  Wikimedia Commons, créditées dans les mentions légales (`outils/generateur/pages/mentions-legales.html`).
- `assets/video/<app>.mp4` : le film de chaque réalisation. Sa fiche s’ouvre dessus : il se lance sans le son,
  « Avec le son » le reprend au début avec sa musique, et « Voir les captures d’écran » passe aux captures. Sur
  iPhone, il se lance grâce aux attributs `muted` et `playsinline` et à `play()` appelé pendant le toucher qui ouvre
  la fiche ; sur téléphone, « Avec le son » et Fermer sont dans une bande au-dessus du film pour ne pas couvrir ses
  commandes. Il se lance aussi en mouvement réduit (c’est le contenu demandé, et ses commandes l’arrêtent).
  Dans le carrousel, la carte affichée joue aussi son film, muet, à la place de ses captures (fondu dès qu’il
  tourne), et le carrousel passe à la carte suivante à la fin du film, la pastille se remplissant avec lui. Seul le
  film de la carte affichée se charge, quand la section est à l’écran ; il s’arrête quand la fiche est ouverte, la
  section hors de l’écran ou sur Pause. Les captures restent, avec un défilement toutes les 8 s, en mouvement
  réduit (tant qu’on n’appuie pas sur Lire), en économie de données (`saveData`), si le navigateur refuse la lecture
  automatique (iPhone en mode économie d’énergie) ou si le film ne se charge pas. Films en 720 × 1280 (H.264, son AAC), tirés des vraies interfaces avec des données de démonstration fictives.
  Pour en ajouter un : `ffmpeg -i source.mp4 -vf scale=720:1280 -c:v libx264 -crf 27 -maxrate 900k -bufsize 1800k
  -c:a aac -b:a 96k -movflags +faststart assets/video/<app>.mp4`, puis `data-film` sur la carte dans `index.html`.
  Sans `data-film`, la fiche s’ouvre sur les captures seules. Les vingt réalisations ont chacune leur film.
- `assets/video/fidelite.mp4` : le film de la fidélité (44 s, sous-titres incrustés), dans la section Fidélité de
  l’accueil, juste sous son titre : texte à gauche, film à droite (bloc `.fm` ; sur téléphone, le film d’abord). Il se
  lance sans le son quand la moitié du film est à l’écran, s’arrête quand il en sort et reprend où il en était, sans
  boucle ; « Avec le son » le reprend au début avec sa musique. Les commandes sont celles du navigateur : une pause du
  visiteur est respectée. En mouvement réduit, en économie de données ou si le navigateur refuse la lecture
  automatique (iPhone en mode économie d’énergie), l’affiche porte un bouton « Lire le film », qui le lance avec le
  son. Le fichier n’est téléchargé qu’à la première lecture (`preload="none"`). Script : « FILM DE LA FIDÉLITÉ » dans
  `mtx.js`. Les liens « Essayer la carte » mènent à la démonstration, placée sous le film (`/#essayer`).
  Pour le remplacer : `ffmpeg -i source.mp4 -c:v libx264 -preset slower -crf 27 -profile:v high -level:v 3.1 -refs 4
  -pix_fmt yuv420p -maxrate 1800k -bufsize 3600k -g 100 -c:a aac -b:a 96k -movflags +faststart -map_metadata -1
  assets/video/fidelite.mp4` (débit plus haut que pour les films des réalisations : ce sont de vraies prises de vue),
  puis son affiche, une image du film : `ffmpeg -ss 1.8 -i source.mp4 -frames:v 1 -c:v libwebp -quality 60
  assets/img/fidelite-film.webp`. Si la durée change, mettre à jour le titre « en 44 secondes » dans `index.html`.
- `assets/img/apps/` : icônes des apps.
- `assets/img/photos/` : photos des exemples fictifs (Maison Arlette, Café Lumen, Les Aubiers), toutes libres de
  droits (CC0) ; auteurs et liens dans les mentions légales.
- Images, films et scripts sont hébergés ici. La CSP n’autorise qu’une adresse extérieure, celle des deux fonctions
  Supabase (`connect-src`). Toute nouvelle image doit
  être libre de droits ou produite pour le site.

Les versions précédentes (pages d’offres, anciennes pages des réalisations et leurs outils de fabrication des films)
restent dans l’historique Git : `git show 8d8027d` (version 5 d’origine) ou `5b1b089` (version 4.1).

Direction artistique : voir `DIRECTION.md`.
