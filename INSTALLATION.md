# EarUp — installation sur l'ordinateur, et prompt de démarrage

## 1. Cloner le dépôt — une commande

Ouvrir un terminal (PowerShell) là où se trouve `devMaxopad\`, sur le nouveau disque, puis :

```
mkdir devEarUp
cd devEarUp
git clone https://github.com/masquiminus/EarUp.git
```

➡️ Ça crée `devEarUp\EarUp\` avec **tout** : l'app, les sons, et l'historique git.

⚠️ **Ne pas télécharger le ZIP depuis GitHub.** Un ZIP ne contient pas le dépôt git : pas
d'historique, pas de remote configuré, donc rien à pousser ensuite. Le `git clone` donne les deux.
⚠️ Les sons font environ 95 Mo : le clone prend un moment.

## 2. Créer les deux dossiers qui restent hors du dépôt

Dans `devEarUp\`, à côté de `EarUp\` :
```
devEarUp\brut\         la matière première : SF2, zips de piano, mp3 de saxes d'origine
devEarUp\archives\     les versions successives de index.html
```
Y déposer ce qu'il reste de ces fichiers. Ils ne sont **pas** dans le dépôt, et c'est voulu —
plusieurs centaines de mégaoctets, et ce qu'on en tire est déjà dans `sons\`.

## 3. Déposer les fichiers de ce paquet

Dans **`devEarUp\EarUp\`** :

| Fichier | Où |
|---|---|
| `CLAUDE.md` | à la racine |
| `FEUILLE-DE-ROUTE.md` | à la racine |
| `STRUCTURE.md` | à la racine |
| `gitignore.txt` → renommer en **`.gitignore`** | à la racine |
| `00-ETAT.md` … `07-livraison.md` | dans `docs\` |
| `08-bareme-recon-op.md` | dans `docs\` |
| le dossier `sources\` entier | à la racine |

⚠️ Windows cache les extensions : après avoir renommé `gitignore.txt`, vérifier qu'il ne reste pas
`.gitignore.txt`. Le nom correct commence par un point et n'a pas d'extension.

Puis, dans le terminal, depuis `devEarUp\EarUp\` :
```
git add .
git commit -m "Memoire du projet, feuille de route, sources des voicings"
git push
```

## 4. Ouvrir Claude Code

Sur **`devEarUp\EarUp\`**. Garder le mode où Claude demande confirmation avant chaque
modification.

---

## Le prompt de démarrage

À coller tel quel dans la première session.

> Nous reprenons le développement d'EarUp, mon application d'entraînement de l'oreille harmonique.
> Avant toute chose, lis `CLAUDE.md`, puis `STRUCTURE.md`, puis `FEUILLE-DE-ROUTE.md`. Ne lis les
> fichiers de `docs/` qu'au moment où le chantier en cours les concerne — ils sont longs et chacun
> couvre un domaine précis.
>
> Ne modifie pas `index.html` pour l'instant. Commence par me confirmer trois choses :
> 1. la valeur de `VERSION_APP` dans `index.html` et de `VERSION` dans `sw.js` ;
> 2. que l'arborescence est bien celle décrite dans `STRUCTURE.md`, et ce qui manque ;
> 3. ce que tu comprends du chantier 0 de la feuille de route, en cinq lignes.
>
> Ensuite nous ferons le chantier 0 : reconstruire le banc d'essai `banc.js` et les sondes, et
> cette fois les committer. C'est le prérequis de tout le reste, et notamment du chantier 1, le
> barème de Recon OP, dont le cahier des charges est dans `docs/08-bareme-recon-op.md`.
>
> Trois choses à savoir sur ma façon de travailler, qui sont aussi dans `CLAUDE.md` mais que je
> préfère te dire : je suis saxophoniste et développeur empirique, je teste tout à l'oreille et je
> remonte des symptômes précis ; demande-moi confirmation avant chaque modification du fichier ; et
> quand mon oreille contredit une mesure, c'est la mesure qu'il faut revoir avant l'oreille.

---

## Ce qui reste à faire de mon côté, plus tard

- Mettre mes **inventaires de voicings** à jour dans `sources\` si j'en écris d'autres.
- Fournir les **kits de batterie**, les **sons de trombones et trompettes**, les **autres
  vélocités de piano** — trois chantiers en attente de fichiers.
- Exporter mes **scores en JSON** depuis les réglages de l'app : ils serviront à recalibrer la
  franchise de 1,2 s du mode deux gestes sur de vraies sessions.
- Trancher à l'oreille **l'égrené de la 5.9** et le **Rhodes chorus**.
