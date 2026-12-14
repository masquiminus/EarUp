# EarUp — feuille de route

À poser à la racine du dossier EarUp, à côté de `CLAUDE.md` et de `docs/`.
L'agent suit cette feuille **chantier par chantier**, dans l'ordre, et ne passe au suivant
qu'une fois le précédent livré et vérifié.

Point de départ : **version 5.9**, cache `earup-v51`, livrée le 01/12/2026.
⚠️ Avant de toucher à `index.html`, vérifier que c'est bien la version du dépôt qui est dans le
dossier de travail — `grep VERSION_APP index.html`. Si le dossier et le dépôt divergent, demander
à Max laquelle fait foi.

---

## Chantier 0 — reconstruire `banc.js` et le committer

**Prérequis de tout le reste.** Le banc d'essai n'a jamais été versionné : il a été réécrit à
chaque fois, et c'est le seul contrôle qui attrape les pannes où la syntaxe est valide.
Cette fois, il entre dans le dépôt.

Ce qu'il doit faire, et les pièges qui ont chacun coûté un bug, sont décrits dans `CLAUDE.md` § 5.
À reprendre tel quel, sans rien retirer.

Rendu attendu :
- `outils/banc.js` — DOM et contexte audio simulés, rejouant l'initialisation complète de la page.
- `outils/sondes/` — une sonde par contrôle de régression musicale : basses en Boussole,
  neuvièmes mineures, règle du grave, suraigu, nuances non mélangées, natures jouées absentes
  des réponses.
- **Une seule commande** qui lance tout, sur le modèle de `npm.cmd run verif` de MaxoPad.
- Un `outils/LISEZ-MOI.md` disant ce que chaque sonde mesure et quel chiffre est attendu.

✅ Fini quand la commande tourne sur la 5.9 **sans rien modifier** et sort les chiffres déjà
connus : 0 basse fautive en Boussole, 0 neuvième mineure, 0 infraction à la règle du grave,
0 accord à nuances mélangées.
Si un chiffre ne tombe pas juste, **c'est la sonde qui est fausse avant d'être l'app** — la 5.9
a été vérifiée. Le dire à Max plutôt que de corriger l'app.

---

## Chantier 1 — le barème de Recon OP

**Le chantier choisi par Max le 12/12/2026.** Cahier des charges complet dans
`docs/08-bareme-recon-op.md`. À lire en entier avant la première ligne de code.

En une phrase : le barème de Boussole a été refait le 28/08 et se mesure sur l'**espace de
réponse** ; celui de **Recon OP n'a jamais été recalibré** et se mesure encore sur la seule
taille de la liste de natures. Les deux modes ne sont plus comparables, et plusieurs réglages
qui rendent Recon OP réellement plus difficile ne rapportent rien.

⚠️ **Ce chantier commence par de la lecture et de la mesure, pas par une formule.** Les deux
premières étapes du cahier des charges ne produisent aucun code : elles relèvent les formules
réellement en place. Ne pas les sauter — l'erreur la plus coûteuse du projet a été de mesurer ce
que le vivier déclarait au lieu d'écouter ce qui sortait.

⚠️ **Décision réservée à Max** : changer l'échelle veut dire changer la clé de podium
(`recon|…` → `recon2|…`), donc mettre ses anciens scores de côté. C'est ce qui a été fait pour
Boussole. **Ne pas trancher seul** : préparer la question avec les deux tables de progression
sous les yeux, et attendre sa réponse.

---

## Chantier 2 — préréglages nommés du Terrain

Seules les **claves** se gardent aujourd'hui (`CLAVES_GARDEES`), avec un formulaire maison, un
appui long pour effacer, et la métrique mémorisée avec la clave.

Étendre le même mécanisme à **l'ensemble des réglages du Terrain** : tempo, régime, clave, pistes
euclidiennes, familles, niveau, timbre, débits, accompagnement, décompte, boucle, affichage —
tout ce que `sauverCfg` / `chargerCfg` porte déjà.

- Reprendre **exactement** la même interface que les claves gardées : pas de `prompt()`, qui passe
  mal sur mobile ; appui long pour effacer.
- Chaque valeur est **revalidée à la relecture**, comme pour le reste des réglages.
- Un préréglage rappelé ne doit pas écraser ce qui ne le concerne pas (les scores, les sons).

---

## Chantier 3 — tempo à chaud et navigation dans la grille

Deux manques signalés de longue date :
- le **tempo ne s'applique qu'au relancement** ;
- **pas de moyen de reculer ou d'avancer** dans la grille.

⚠️ Le séquenceur calcule **en avance** (fenêtre de 450 ms, départ de `jouer` à 350 ms) à cause du
calage des attaques. Changer le tempo ou sauter une mesure en cours de route touche donc à des
événements **déjà programmés**. Lire `docs/05-terrain.md` et `docs/06-sons.md` avant d'y toucher,
et se souvenir du bug où retarder l'affichage avait aussi retardé `jam.courant`, dont le
séquenceur a besoin tout de suite.

Le tempo doit prendre effet **à la mesure suivante**, pas au pas suivant : changer de tempo au
milieu d'une mesure décalerait les appuis déjà posés.

---

## En attente de fichiers de Max — ne pas commencer

- **Kits de batterie** (kick, snare, HH, ride, shaker). Tout est encore en synthèse.
- **Sons de trombones et de trompettes.** Ce sont eux qui débloquent deux décisions restées en
  suspens : forcer la contrebasse sur les accords à 5 sons et plus pour les cuivres, et/ou
  grouper trombones + trompettes en une seule section.
- **Autres vélocités de piano.** Quand elles arriveront, le réglage d'ensemble des seuils est à
  refaire.
- **Samples de Rhodes au sustain plus long.**

---

## Décisions qui n'attendent que son oreille

À lui poser quand l'occasion se présente, sans relancer :

- **L'égrené de la 5.9** : environ un accord sur quatre roulé sur les claviers, 12 à 30 ms entre
  les voix. Jamais validé à l'écoute. Deux chiffres à bouger si besoin : `PART_EGRENE` et les
  bornes de `ecartEgrene`.
- **Le Rhodes chorus** : ce qu'il entend comme du souffle est la modulation du chorus lui-même,
  à 2,1 Hz. **Inhérent à l'échantillon** — soit on garde, soit on retire le timbre. Rien à corriger.
- Le **maj♭5** [0,4,6] est provisoire : « je ne pense pas qu'il y sera au final ».
- Le trou entre **Confirmé + et Pro** a été partiellement comblé (29 → 39 natures entendues) :
  reste à juger à l'écoute.

---

## Rappel de procédure, à chaque livraison

1. Asserter chaque substitution de texte **avant** de l'appliquer. Une substitution qui ne trouve
   pas sa cible échoue en silence.
2. Une modification qui touche **logique et interface** s'écrit en **une seule** opération.
3. Lancer le banc et les sondes.
4. Vérifier par `grep` la présence effective de ce qu'on vient d'écrire.
5. Incrémenter `VERSION_APP` dans `index.html` **et** `VERSION` dans `sw.js`, ensemble.
6. Dire en une ligne ce qui change et ce qui a été mesuré. Max écoute, et il remonte.
