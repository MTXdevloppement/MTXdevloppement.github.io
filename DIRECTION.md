# MTX Studio — direction artistique (version 3, décembre 2026)

## Historique

- **Version 1** (novembre 2026) : Geist, cartes arrondies, pastilles, dégradé bleu-violet partout. Jugée « faite par IA ».
- **Version 2** (fin novembre 2026) : trois collections de couleur (bleu, rouge, jaune) en bandeaux pleins, Bricolage
  Grotesque, coins droits. Jugée incohérente : les bandeaux primaires faisaient penser à une enseigne de supérette.
- **Version 3** (celle-ci) : on repart de l’accueil de la mi-novembre, celui où un iPhone et une Apple Watch dessinés
  en HTML ouvrent les apps du studio, avec un thème sombre et un thème clair. On garde ce qui en faisait la force (la
  scène, les détails d’interface), on retire ce qui faisait « généré » (pastilles, dégradés, cartes partout).

Les sites des réalisations (`/realisations/`) ne suivent pas cette direction : chacun a la sienne et n’est pas modifié.

## 1. Idée : l’établi

Chaque page s’ouvre sur un objet qui fonctionne, dessiné en HTML et CSS, qu’on peut toucher :

| Page | Objet du premier écran |
| --- | --- |
| `/` | L’écran d’accueil du studio : un iPhone et une Apple Watch ; on ouvre une app, elle déroule ses vraies captures |
| `/sites-internet/` | Un navigateur et un téléphone qui affichent de vrais sites du studio, au choix |
| `/sites-internet/refonte/` | Un comparateur avant / après (garage fictif, annoncé comme tel) |
| `/sites-internet/tarifs/` | Le devis qui s’écrit pendant qu’on compose sa demande (`#devis`) |
| `/applications/` | Trois apps sur leurs appareils : Volta sur Mac, Kompagnion sur iPhone, GoRun sur Apple Watch |
| `/intelligence-artificielle/` | Une réponse d’assistant dont chaque citation surligne le passage de la source |

Autour de l’objet, l’interface se tait : noir ou blanc, du texte, des filets fins.

## 2. Couleur

La couleur vient des apps du studio (icônes, captures) et du X du logo, nulle part ailleurs. Aucune couleur par pôle :
on sait où l’on est par la barre du pôle (chemin de la page et rubriques), pas par un bandeau.

| Rôle | Clair | Sombre |
| --- | --- | --- |
| Fond | `#ffffff` | `#000000` |
| Zone (bandes, établi) | `#f5f5f7` | `#0c0c0e` |
| Surface d’objet | `#ffffff` | `#161618` |
| Texte | `#1d1d1f` | `#f5f5f7` |
| Texte secondaire | `#56565b` (7,3:1) | `#a1a1a6` (8,2:1) |
| Adresses, ancres | `#6e6e73` (5,1:1) | `#86868b` (5,8:1) |
| Filets | `#e6e6ea` / `#d2d2d7` | `#1d1d20` / `#323236` |
| Signal (focus, surlignage) | `#0066d6` | `#2997ff` |
| Marque | dégradé du X : `#2997ff` → `#a78bfa` → `#ff6ec7` → `#ffb86b`, réservé au logo et à l’intérieur du téléphone |

Le thème suit le réglage de l’appareil ; le bouton soleil / lune l’impose, et le choix (`mtx-theme`) est partagé avec
les sites des réalisations. Les captures existent en clair et en sombre : la page montre celle du thème affiché.

## 3. Typographie

- **Geist** (Vercel, SIL Open Font License) pour tout le texte, un seul fichier variable hébergé avec le site.
  Titres serrés (−0,04 em), graisse 600 ; texte courant 17 px, interligne 1,55, moins de 70 signes par ligne.
- **Geist Mono**, seulement pour ce qui est littéralement une adresse ou du code : le chemin de la page
  (`mtx-developpement.fr / sites-internet / tarifs`), l’ancre de chaque rubrique (`#methode`), l’adresse dans les
  navigateurs dessinés, les technologies d’une réalisation (`SwiftUI, HealthKit`). Ce sont les « détails HTML » du site.
- Pas de capitales espacées, pas de mot coloré dans un titre, pas de numéros sauf pour une vraie suite (méthode,
  paiement, étapes du devis).

## 4. Composition

- Grille de 12 colonnes, 1 280 px au plus, texte aligné à gauche.
- Chaque rubrique : un titre, parfois une phrase d’introduction, l’ancre de la rubrique en petit à droite.
- Listes en lignes réglées (titre, une phrase), en deux ou trois colonnes. Une boîte n’existe que si on agit dessus :
  formules, demande de devis, maintenance, chemins création / refonte, objets du premier écran.
- Rayons : 14 px pour les objets et fenêtres, 10 px pour les boutons et champs. Les appareils gardent les leurs.
- Mobile : le texte d’abord, l’objet ensuite ; la barre du pôle devient une ligne de rubriques qui défile ;
  un bouton flottant reprend l’action principale du pôle.

## 5. Mouvement

- Un seul moment orchestré par page : l’objet du premier écran. Sur l’accueil, la scène entre, pivote doucement avec
  la souris et ouvre les apps tour à tour tant que le visiteur n’a rien touché (démonstration arrêtée au premier geste).
- Le reste répond à un geste : ouvrir une question, choisir une formule, toucher une citation, changer de site dans
  la vitrine. Aucune apparition au défilement.
- Mouvement réduit : pas de démonstration, pas de flottement, transitions coupées.

## 6. Fichiers

- `assets/css/studio.css` : la feuille, lisible. `outils/generateur/gen.py` la minifie dans `studio.min.css` (seul
  fichier chargé) et duplique le bloc « sombre » pour le réglage du système.
- `assets/js/studio.js` (menu, thème, adresse ajustée, index des réalisations, rubrique en cours),
  `scene.js` (la scène de l’accueil), `pole.js` (vitrine, comparateur, devis, citations), `contact.js` (copie de
  l’adresse, partagé avec les réalisations).
- `site.css`, `pole.css`, `mtx.css` et `site.js` restent pour les pages rangées dans `/realisations/`
  (politiques de confidentialité des apps), qui gardent la présentation de la version 2.

## 7. Ton

Inchangé : « nous », « le studio » ; ne jamais nommer le fondateur (sauf mentions légales) ni affirmer une équipe.
Phrases courtes et concrètes, chiffres réels, pas de faux avis. Les conditions sont écrites à côté des prix.
