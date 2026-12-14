# EarUp — instructions de travail

Tu travailles sur **EarUp**, une application web d'entraînement de l'oreille harmonique,
écrite par **Maxime Berton** (saxophoniste). Lis ce fichier en entier avant de toucher au code.
Les fichiers de `docs/` contiennent le détail par chantier.

---

## 1. Ce qu'est le projet

- **Un seul fichier** : `index.html` (~350 Ko), qui contient tout — HTML, CSS, JavaScript,
  tables d'accords, synthèse audio. Pas de build, pas de framework, pas de dépendance.
  Testable en ouvrant le fichier dans Chrome.
- Distribué en **PWA sur GitHub Pages** : https://masquiminus.github.io/EarUp/
  (dépôt `masquiminus/EarUp`).
- Web Audio API pour le son, DOM nu pour l'interface.
- Public visé : musicien **confirmé à professionnel**. Le ticket d'entrée est assumé comme élevé.
  Ce n'est pas un outil pédagogique pour débutants, c'est un outil de travail personnel.

### Les quatre modes

| Mode | Nom | Ce qu'on y fait |
|---|---|---|
| 1 | **Recon OP** | reconnaissance d'accords hors contexte |
| 2 | **Boussole** | reconnaissance d'un accord DANS une tonalité, par degré |
| 3 | **Terrain** | jouer par-dessus une grille qu'on ne voit pas, avec batterie |
| 4 | **Practice** | écrire sa propre grille d'accords et jouer dessus |

Terrain et Practice n'ont **pas de points** : « il n'y a pas de mauvaises réponses, c'est fait pour jouer ».

---

## 2. Règles absolues — ne jamais enfreindre

### 🔴 Aucun traitement des échantillons audio
Ni rognage, ni fondu, ni normalisation, ni réencodage, ni compression. Ses fichiers sont lus
**tels quels, du premier échantillon, entiers**. Il entend immédiatement la dégradation.
Sa phrase : « Je ne veux aucun traitement ! » Le réalignement se fait **à la lecture**
(`corpsSon`, voir `docs/06-sons.md`), jamais dans les fichiers.
Le but de l'app est d'avoir un **super son** — « c'est précisément ce qui manque à toutes les autres ».

### 🔴 Les clés de stockage ne changent jamais
```
oreille.scores.v3   ← les scores
oreille.cfg.v1      ← tous les réglages
```
L'app s'appelait « Oreille » avant le 28/08/2026. **Renommer ces clés effacerait ses scores et
tous ses réglages.** Ne jamais les toucher pour une question de nom.

### 🔴 Incrémenter `VERSION` dans `sw.js` à chaque livraison
Sinon les testeurs restent bloqués sur l'ancienne version du cache.
État actuel : `index.html` → `VERSION_APP = '5.9'` · `sw.js` → `VERSION = 'earup-v51'`.
Les deux doivent monter ensemble.

### 🔴 Toute substitution de texte doit être assertée avant d'être appliquée
Leçon apprise trois fois à ses dépens : une substitution qui ne trouve pas sa cible **échoue en
silence** et l'app part en production à moitié modifiée. Et quand une modification touche
**logique et interface**, tout écrire dans **une seule opération** — un bloc a déjà réussi
pendant que l'autre échouait, laissant une interface neuve sur un moteur ancien.
**Vérifier la présence effective des marqueurs dans le fichier avant de livrer.**

### 🔴 Mesurer ce qui SONNE, jamais ce que le vivier déclare
Erreur commise : une sonde mesurait le pool de natures, alors qu'en niveau Pro les accords
viennent de la **grammaire de cadences**. Quinze ajouts au pool n'avaient eu **aucun effet**
audible. Il l'avait signalé et insisté, j'avais tort. Sa consigne, à prendre au mot :
> « quand j'affirme quelque chose et que j'insiste je te prie de me croire »

---

## 3. Conventions

- **Notes MIDI**, do du milieu = **C3 = MIDI 48**. C'est la convention de ses fichiers de
  voicings ET de ses échantillons de piano. (Un piano a été nommé une octave trop bas pour
  l'avoir ignorée : 54 fichiers à renommer.)
- **Octaves implicites** dans ses fichiers de voicings : le premier do est toujours un C3 ;
  quand l'octave manque ensuite, on prend la plus proche note **supérieure** à la précédente.
  `C G D A E` → C3 G3 D4 A4 E5.
- **Nommage des échantillons** : `<identifiant du timbre>-<numéro MIDI>.<ext>`, insensible à la
  casse. Les identifiants contiennent des tirets (`saxes-peche-52.ogg`, `pianoV-ff-60.wav`) :
  le nombre est ce qui suit le **dernier** `-` ou `_`.
- Il ne peut pas taper le **ø** à son clavier : c'est à moi de l'écrire quand il dit « 0 barré ».
  Ses coquilles se corrigent sans insister.
- Chiffrage **américain** (A→G) en Boussole, français en Recon OP. Une triade majeure se lit par
  sa seule lettre : « C », jamais « Cmaj ».

---

## 4. Méthode de travail avec lui

- **Il est développeur empirique** : il écoute, il repère à l'oreille, il remonte des symptômes
  précis. Ses diagnostics musicaux sont fiables — c'est un professionnel. Quand son oreille
  contredit ma mesure, c'est ma mesure qui est à revoir.
- **Toujours mesurer avant de fixer un seuil.** Mes seuils d'écart d'intervalles étaient plus
  stricts que sa propre pratique ; mesurés sur SES voicings, recalés, le nombre de formes a doublé.
- **Ne pas déduire de règle générale d'un refus particulier.** Il a écarté `C3 G3 E4 F4` ; j'en
  ai conclu « la tierce doit être au-dessus de la quarte » — faux, il garde `C3 E4 F4 G4`. Son
  vrai critère était le cluster. Demander plutôt que généraliser.
- **Il tranche, on applique.** Objection posée une fois, décision respectée, on n'y revient pas
  (ex. la 6ᵉ famille de réponse « Autre », créée malgré mon objection).
- Livraisons : **`index.html` + `sw.js`** seulement, dans la très grande majorité des cas.
  Les sons sont livrés à part, en zip, et ne changent presque jamais.

---

## 5. Banc d'essai — à reconstruire et à faire tourner

Il n'y a pas de framework de test. Le contrôle se fait par **`banc.js`** (anciennement `dom.js`) :
un DOM et un contexte audio **simulés sous Node**, qui rejouent l'initialisation complète de la
page hors navigateur. C'est le seul contrôle qui attrape les pannes où la syntaxe est valide.

Ce que `banc.js` doit impérativement émuler, chaque point ayant coûté un bug :
- `appendChild` qui **déplace** un nœud existant au lieu de l'empiler (l'ordre des réglages
  en dépend) ;
- `localStorage` (sans lui, la persistance n'était jamais éprouvée et paraissait cassée) ;
- une **horloge audio avançable** (`global._t`) — un `currentTime` figé fait que les mesures
  n'avancent jamais et que les tests de séquenceur ne mesurent rien ;
- `onclick` plutôt que `addEventListener`, qui n'est pas émulé.
- Penser à `arreterJam()` en fin de test : le `setInterval` du séquenceur garde le banc en vie.

Contrôles à garder à chaque livraison :
- identifiants manquants, **y compris ceux passés en argument** à `interrupteur`, `segment`,
  `brancherSon` ;
- classes CSS sans règle (les boutons prenaient `actif` alors que la feuille connaît `on`) ;
- orphelins et doublons des familles de réponse ;
- convention des tensions implicites ;
- **natures jouées absentes des réponses** (le pool et la source des accords sont deux chemins
  distincts : toute évolution de l'un se vérifie contre l'autre) ;
- basses fautives en Boussole (la fondamentale doit être la note la plus grave) ;
- neuvièmes mineures entre voix ;
- règle du grave ;
- nuances non mélangées au sein d'un même accord.

---

## 6. Où lire la suite

| Fichier | Contenu |
|---|---|
| `docs/00-ETAT.md` | état au 01/12/2026, chantiers ouverts, chiffres clés |
| `docs/01-harmonie.md` | les 75 natures, familles de réponse, tensions implicites, ambiguïtés |
| `docs/02-voicings.md` | disposition des notes, timbres, pupitres, big band, guitare |
| `docs/03-boussole.md` | mode 2 : niveaux, nomenclatures par degré, anti-fuite, barème |
| `docs/04-cadences.md` | grammaire des niveaux Pro et Pro + , modulations |
| `docs/05-terrain.md` | modes 3 et 4 : batterie, euclidien, claves, grille |
| `docs/06-sons.md` | échantillons, banques, gains, sortie audio, pièges |
| `docs/07-livraison.md` | PWA, service worker, GitHub Pages, procédure de livraison |
