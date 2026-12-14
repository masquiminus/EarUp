# EarUp — arborescence du projet

À poser dans `EarUp\`, à côté de `CLAUDE.md`.

## La forme

```
devEarUp\                        ← dossier parent, à côté de devMaxopad\
│
├── EarUp\                       ← LE DÉPÔT GIT (clone de masquiminus/EarUp)
│   │                              c'est CE dossier qu'on ouvre dans Claude Code
│   ├── CLAUDE.md                  les règles du projet, lu automatiquement
│   ├── FEUILLE-DE-ROUTE.md        les chantiers, dans l'ordre
│   ├── STRUCTURE.md               ce fichier
│   │
│   ├── index.html                 ⚠️ l'app entière. Reste à la racine.
│   ├── sw.js                      ⚠️ VERSION à incrémenter à chaque livraison
│   ├── manifest.webmanifest
│   ├── icone.svg
│   │
│   ├── sons\
│   │   ├── instruments.json       la liste des fichiers à charger
│   │   ├── index.json             les sons de retour (juste / faux / passe)
│   │   ├── saxes\                 312 fichiers, 9 banques
│   │   ├── claviers\              214 fichiers
│   │   └── basses\                44 fichiers (contrebasse)
│   │
│   ├── docs\                      la mémoire du projet
│   │   ├── 00-ETAT.md
│   │   ├── 01-harmonie.md
│   │   ├── 02-voicings.md
│   │   ├── 03-boussole.md
│   │   ├── 04-cadences.md
│   │   ├── 05-terrain.md
│   │   ├── 06-sons.md
│   │   ├── 07-livraison.md
│   │   └── 08-bareme-recon-op.md
│   │
│   ├── sources\                   ⭐ CE QUE MAX A ÉCRIT À LA MAIN
│   │   ├── voicings\                ses inventaires par nature
│   │   └── reductions-sax\          ses réductions à 5 voix pour la section
│   │
│   └── outils\                    le contrôle, jamais déployé mais versionné
│       ├── banc.js                  DOM et audio simulés (chantier 0)
│       ├── sondes\                  une sonde par contrôle de régression
│       ├── table_max.py             relit les fichiers de sources\voicings\
│       ├── integrer_sax.py
│       ├── lire_sax.py
│       ├── sf2_vers_wav.py
│       ├── comparer.py
│       ├── conv.py
│       └── LISEZ-MOI.md             ce que chaque sonde mesure, chiffre attendu
│
├── brut\                        ← HORS GIT, hors de portée de l'agent
│   ├── sf2\                       Double_Bass_Iowa.sf2, Rhodes, Wurlitzer, Elepian
│   ├── piano\                     piano.zip, PIano_pas_fort.zip, PianoMultiVel.zip
│   └── saxes\                     ses 312 mp3 d'origine, octet pour octet
│
└── archives\                    ← HORS GIT, hors de portée de l'agent
    └── les versions successives de index.html
```

## Les trois règles qui expliquent cette forme

### 1. `index.html` ne quitte pas la racine du dépôt
GitHub Pages sert la racine du dépôt : c'est ainsi que l'app est en ligne aujourd'hui.
Elle pourrait techniquement vivre dans un sous-dossier, en changeant la source dans les réglages
Pages — l'URL publique et la portée du service worker resteraient les mêmes. Mais c'est un réglage
de plus à ne pas rater, pour un gain purement cosmétique. **On n'y touche pas.**

Conséquence : `docs\`, `outils\` et `sources\` sont eux aussi servis par Pages. Sans importance —
ce sont des `.md`, `.py` et `.txt`, personne n'ira les chercher.

### 2. `sources\` entre dans le dépôt
Ses inventaires de voicings écrits à la main sont **le seul matériau du projet qui ne se
reproduit pas** : la table de l'app en est dérivée, jamais l'inverse. Ils doivent être versionnés
et sauvegardés sur GitHub, c'est-à-dire dans le dépôt.

Objection prévisible — « ça les rend publics ». Elle ne tient pas : la table `VOICINGS_MAX` est
**déjà** dans `index.html`, donc déjà en ligne. Les fichiers sources n'exposent rien de plus.

### 3. `brut\` et `archives\` restent dehors
- **`brut\`** : plusieurs centaines de mégaoctets de matière première (les SF2, les zips de piano
  multi-vélocités). Les fichiers qu'on en tire sont déjà dans `sons\` ; remettre la matière
  première dans git ferait enfler l'historique pour rien. Mais elle doit être **gardée** : sans
  elle, impossible de réextraire une banque autrement réglée.
- **`archives\`** : même principe que `MaxoPad-dev` — hors du dossier de travail, donc hors de
  portée de l'agent par défaut. Accès donnable en parallèle plus tard, si le besoin se présente.

⚠️ Les sons de `sons\` sont déjà dans le dépôt, c'est ce qui permet à Pages de les servir et au
service worker de les mettre en cache. **Ne jamais les recommiter modifiés** — ils ne changent
jamais, et c'est précisément l'hypothèse sur laquelle repose la stratégie de cache.

## Où ouvrir Claude Code

Sur **`devEarUp\EarUp\`**, le dépôt lui-même. C'est là que se trouve le `CLAUDE.md` que l'agent
lit automatiquement à chaque session, et il a sous la main tout ce dont il a besoin : le code, les
docs, les outils et les sources.
