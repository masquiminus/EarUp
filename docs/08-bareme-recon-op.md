# Chantier 1 — recalibrer le barème de Recon OP

## Le problème

Le barème de **Boussole** a été refait le 28/08/2026. Il était faux : la difficulté se calculait
sur `poolCourant().length`, or ce pool n'alimente plus les accords au niveau Pro — Pro et Pro +
rapportaient donc la même chose. Il se mesure depuis sur l'**espace de réponse**, avec de petits
bonus additifs pour ce qui retire de l'information au joueur (la chaîne tonale, la notation par
degrés). La progression obtenue est propre : Débutant 13,4 → Pro + 55,3.

**Le barème de Recon OP n'a jamais suivi.** Il se mesure encore sur la seule **taille de la liste
de natures**, par `(log2 N)² / 2`. Deux conséquences :

1. **Les deux modes ne sont plus comparables.** Ils ne partagent plus ni la même grandeur mesurée
   ni la même transformation finale.
2. **Plusieurs réglages qui rendent Recon OP réellement plus difficile ne rapportent rien.** Les
   renversements, la basse libre, l'absence de contrebasse : à liste égale, le barème paie
   pareil. Et à l'inverse, rien n'empêche de jouer dans les réglages les plus faciles tout en
   touchant le maximum.

## Ce qui ne change pas

- ⭐ **Le système de paliers reste.** Sa règle, posée une fois pour toutes : *aucune formule ne
  rend comparables 4 et 63 natures — le palier tranche au lieu de maquiller.*
  Paliers : **≤6 / 7-15 / 16-30 / >30**. Top 10 par format de session **et** par palier.
- ⭐ **Ses quatre formats de session**, ses noms à garder : **Blitz** 10 ·
  **Officiel de l'équipe de France** 30 · **Mode retraité** 100 · **Ad lib** sans fin.
- La **franchise de 1,2 s** en mode deux gestes reste un principe : la réponse en deux temps coûte
  du temps, or la vitesse compte. Seule sa **valeur** est à recalibrer (étape 6).

---

## Étape 1 — relever les formules réellement en place

**Aucun code produit à cette étape.** Lire, et écrire noir sur blanc.

🔴 **Ne pas sauter cette étape et ne pas supposer les formules.** L'erreur la plus coûteuse du
projet a été de mesurer ce que le vivier déclarait au lieu d'écouter ce qui sortait : quinze
natures ajoutées au pool, aucun effet audible, et Max avait raison contre ma sonde. Ici de même :
les chiffres de progression cités plus haut viennent du journal du projet, pas d'une relecture du
code. C'est le code qui fait foi.

Relever et consigner :
- la fonction qui calcule la **difficulté de Recon OP**, et celle de **Boussole** ;
- la fonction qui calcule les **points d'une réponse juste**, dans les deux modes : comment la
  difficulté, le temps de réponse et la franchise s'y combinent exactement ;
- la **transformation finale** appliquée dans chaque mode (élévation au carré, division,
  plafond…) — c'est elle qui décide si les deux échelles sont du même ordre ;
- la **clé de podium** de chaque mode, telle qu'elle est écrite ;
- ce sur quoi porte réellement la **réponse** en Recon OP : la nature seule, ou la nature et la
  fondamentale. Boussole compte un facteur 12 pour les notes parce qu'il faut nommer la
  fondamentale ; **à confirmer dans le code que ce n'est pas le cas en Recon OP.** Toute la suite
  en dépend.

Rendu : une note de quinze lignes à Max, avec les formules exactes des deux modes côte à côte.

---

## Étape 2 — inventorier ce qui rend Recon OP difficile, et ce qui est payé

**Aucun code produit non plus.** Pour chaque réglage de Recon OP, deux colonnes : *est-ce que ça
change la difficulté réelle ?* et *est-ce que c'est payé aujourd'hui ?*

Les réglages à passer en revue : la liste de natures (taille **et** composition) · les
renversements · la basse (palette de 13 choix : libre, ou l'une des 12 notes) · la basse à la
contrebasse · le timbre, y compris la guitare · l'option quartes/quintes · le format de session ·
la réponse en un ou deux gestes.

Ce qui est attendu de cette revue, et qui est **mon analyse, à valider par Max avant de coder** :

- **La taille de la liste (N)** — déjà payée. C'est la seule chose qui l'est.
- **Les renversements** — pas payés, et c'est le plus gros manque. Une nature qui peut arriver
  dans n'importe quelle position est bien plus dure à nommer. Et surtout, c'est ce qui rend les
  **groupes d'ambiguïté vivants** : maj6 = m7, sus4 = sus2, ø = m6, Δ7 = m♭6.
  ⚠️ Nuance importante : `protegeAmbigus` garde déjà en position fondamentale les natures imitées
  par une autre de la **même liste**. La protection est donc **contextuelle**, et le danger est
  partiellement neutralisé. Ce qui se paie n'est donc pas « les renversements sont cochés » mais
  **les renversements cochés sur une liste effectivement ambiguë**.
- **La basse libre contre la basse fixe** — pas payée. Une basse fixe est une pédale : la même
  note à chaque question donne un point de repère, et l'accord s'entend contre lui. La basse libre
  retire l'ancrage.
- **La contrebasse décochée** — pas payée. Sans basse qui énonce la fondamentale, les voicings
  sans fondamentale deviennent beaucoup plus durs, et l'ambiguïté ne se lève plus. C'est
  exactement pour cette raison que la guitare force la contrebasse en Boussole.
- **L'ambiguïté effective de la liste** — pas payée du tout, et c'est l'idée neuve de ce chantier.
  Deux listes de 8 natures ne sont pas d'égale difficulté : l'une qui contient maj6 **et** m7 est
  plus dure que huit natures que rien n'imite. C'est mesurable, et la machinerie existe déjà —
  c'est la **signature invariante par transposition et renversement** qui sert à `protegeAmbigus`.
- **Le timbre** — question ouverte, **à ne pas trancher seul**. La guitare n'a que 4 voix et laisse
  des groupes entiers indistinguables (9♯11 = 13♯11, Δ7♯11 = Δ9♯11 = Δ13♯11, m7♭6 = m9♭6 = m11♭6…).
  Est-ce une difficulté à payer, ou une limite de l'instrument qui n'a pas à entrer dans le score ?
  Poser la question à Max.
- **Les deux gestes** — ne sont pas une difficulté mais un coût en temps, déjà compensé par la
  franchise. Ne rien y ajouter.

---

## Étape 3 — la formule

La contrainte qui gouverne tout : **les deux modes doivent partager la même grandeur mesurée et
la même transformation finale**, sinon ils restent incomparables et le chantier n'a servi à rien.

Forme proposée, sur le modèle exact de Boussole — `log2(espace)` plus de petits bonus additifs,
puis la transformation finale du mode :

```
espace    = N                        (le nombre de réponses offertes)
difficulté = T( log2(espace)
                + a · ambiguïté_effective      renversements actifs ET liste ambiguë
                + b                            basse libre
                + c )                          contrebasse décochée
```
où `T` est **la transformation relevée à l'étape 1 pour Boussole**, appliquée telle quelle.

`ambiguïté_effective` : pour chaque nature de la liste, compter combien de natures **de cette même
liste** partagent sa signature invariante ; en tirer la part des natures de la liste qui sont
ambiguës dans leur propre contexte. Une liste sans aucune collision donne 0 et ne touche à rien.

⚠️ Les coefficients `a`, `b`, `c` ne se devinent pas. Les calibrer à l'étape 4, et rester dans
l'ordre de grandeur des bonus de Boussole : ce sont des **corrections**, pas des multiplicateurs.
Si un bonus pèse plus que l'écart entre deux paliers de liste, il est trop gros.

---

## Étape 4 — simuler et produire la table

Avec le banc du chantier 0 :

1. Balayer les combinaisons de réglages : trois ou quatre tailles de liste par palier × listes
   ambiguës et non ambiguës × renversements on/off × basse fixe/libre × contrebasse on/off.
2. Sortir une **table de progression**, dans la forme de celle de Boussole : la difficulté
   obtenue pour chaque combinaison, et les points d'une réponse juste à 2 s.
3. **Contrôle de non-contournement, à faire sans faute** : vérifier qu'aucun réglage ne permet de
   gagner plus en se facilitant la vie. Pour chaque bonus, les points d'une réponse juste ne
   doivent monter que là où la réponse est réellement plus dure. Si une combinaison paie mieux en
   étant plus facile, le coefficient est faux.
4. Vérifier que l'échelle de Recon OP et celle de Boussole sont enfin **du même ordre** à
   difficulté comparable.

---

## Étape 5 — la clé de podium : décision de Max

Changer l'échelle rend les anciens scores incomparables aux nouveaux. Pour Boussole, la clé est
passée de `ctx|` à **`ctx2|`** : les anciens scores ont été **laissés de côté** plutôt que
mélangés. Ceux de Recon OP, eux, n'ont jamais bougé.

🔴 **Ne pas trancher seul.** Préparer la question avec les deux tables sous les yeux — l'ancienne
échelle et la nouvelle — et lui demander s'il veut passer `recon|` en `recon2|`.

Rien n'est effacé dans les deux cas : les scores restent dans `oreille.scores.v3`, sous leur
ancienne clé. ⚠️⚠️ **Et cette clé de stockage ne change jamais** — la renommer effacerait ses
scores et tous ses réglages.

---

## Étape 6 — la franchise et le modèle de justesse, sur ses vraies données

Deux constantes ont été posées par simulation, avec un modèle de justesse et de lenteur
**assumé, jamais mesuré** : la **franchise de 1,2 s** du mode deux gestes, et le modèle qui a
servi à valider `(log2 N)² / 2`.

L'app mesure déjà le temps réel du second geste et affiche sa **médiane dans le bilan**. Il y a
donc de quoi recalibrer sur du réel.

➡️ Demander à Max l'**export JSON de ses scores** (la fonction existe dans les réglages), et
rejouer la calibration sur ses vraies sessions. Si la médiane de son second geste est loin de
1,2 s, c'est la franchise qui change — pas le reste de la formule.

⚠️ À faire **en dernier**, et seulement s'il fournit l'export. Sans ses données, on remplacerait
une constante supposée par une autre.

---

## Ce que l'on ne touche pas dans ce chantier

- Le barème de **Boussole**. Il a été refait, il est juste, et il sert de modèle. Si l'étape 1
  révèle qu'il est faux lui aussi, **le signaler et s'arrêter** — c'est un autre chantier.
- La **table des natures**, les **voicings**, les **sons**. Rien de musical ne bouge ici.
- Le nombre de natures des niveaux de Boussole : la difficulté se mesure dessus, elle ne les change
  pas.
