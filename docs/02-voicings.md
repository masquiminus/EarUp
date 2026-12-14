# Voicings — disposition des notes, timbres, pupitres

## Ses voicings font loi

Il a **reconstruit lui-même tous les voicings des 75 natures**, à la main, en plusieurs
livraisons. Quand une nature figure dans sa table, **on ne passe plus par les recettes
mécaniques**. Table `VOICINGS_MAX` dans l'app.

État : **2 861 voicings, 75/75 natures, 0 note étrangère.**

Son cahier des charges, posé le 20/08 :
- le voicing **serré est toujours présent** ;
- à partir de **4 sons, 6 positions de base** (une redistribution des voix) ;
- à **5 sons, 2 positions de base élargies à 6** par les drop 2 et drop 2-4 de chacune ;
- une **section d'accords en quartes ou en quintes** ;
- chaque accord **décliné à tous les endroits possibles de la tessiture**, plus une version
  grave quand l'intervalle basse → deuxième note est assez grand ;
- ⚠️ **la basse est toujours présente et jamais doublée** — c'est la contrebasse qui s'en charge,
  à l'octave inférieure ou à l'unisson ;
- notation en lettres A-G avec octave, **C3 = MIDI 48**. C'est à moi de transposer sur les
  11 autres tons.

Outils (à reconstruire si besoin) : `table_max.py` relit ses fichiers et régénère la table en une
commande · `integrer_sax.py` + `lire_sax.py` pour ses réductions de section ·
`comparer.py` produit le tableau nature / siens / générés / notes étrangères.

### Pièges de lecture de ses fichiers, tous rencontrés
- Le titre peut être `### 01 — 9` : retirer le **numéro d'ordre**.
- Suffixes à retirer : « — 6 sons », « — 7 sons complet », « sans 5te ».
  ⚠️ **Couper le suffixe AVANT le numéro d'ordre**, sinon « 13 — 6 sons » perd son 13.
- L'écriture est ASCII : `#` → ♯, `b` → ♭ devant un chiffre.
- **`6/9` ne doit pas être coupé au slash** — seul « A / B » avec espaces sépare deux écritures
  d'une même nature.
- Un titre peut contenir des espaces (« Δ9#11 / Maj9#11 ») : sans les accepter, la nature n'était
  pas reconnue et ses notes glissaient sur la précédente, **décalant tout le reste du fichier**.
- Certains blocs disent « Sources fusionnées » au lieu de « Notes complètes ».
- Un bloc marqué « position source écartée » ne doit pas être lu.
- Son `°7` a longtemps été écrit avec une **tierce majeure** (C E G♭ A) : erreur confirmée par lui,
  « sinon c'est un C6 ».

## Règles d'écriture — toutes vérifiées sur des milliers de tirages

### Aucune neuvième mineure (13 demi-tons) entre deux voix
Quinte et ♭13, tierce et ♯9, sixte et ♭7, quinte et ♯11 : ces notes ne cohabitent qu'**au
demi-ton**, sinon la voix du dessous remonte d'une octave.
**Seule exception** : la ♭9 au-dessus de la fondamentale d'un dominant ou d'un sus.

Deux formes, selon l'instrument :
- `eviterNeuvieme()` **corrige** → claviers, sections ;
- `sansNeuviemeMineure()` **filtre** → guitare, car une position de manche ne se corrige pas,
  elle se rejette.

### La règle du grave, qu'il a dictée
```js
const ECART_GRAVE = x => x < 36 ? 7 : x < 48 ? 5 : x < 55 ? 4 : 0;
const TRITON_INTERDIT = x => x < 48;
```
Plus la basse est basse, plus l'intervalle au-dessus doit être large. Sa formulation :
« Les intervalles minimum dans l'octave 1 sont la quinte ; octave 2 la quarte/quinte — la quarte
augmentée est exclue, trop tendue dans le grave. »
Un drop ne l'annule pas. ✅ 0 infraction sur 1 800 accords.

### Autres
- `limiterRepetitions()` : jamais trois fois la même classe de hauteur (on garde la plus grave et
  la plus aiguë). Le doublage ne prend **que la fondamentale ou la quinte**, jamais une tension —
  doubler une ♭9 en ferait une fausse note — et jamais sous la basse.
- **Seconde mineure entre voix voisines** : tolérée à partir de 7 demi-tons au-dessus de la basse,
  interdite en dessous. Sans cette tolérance, maj♭6 et m♭6 n'avaient plus qu'un seul voicing
  valide, puisqu'ils contiennent forcément sol–la♭.
- Trou interdit au-delà de 12 demi-tons dans la structure ; envergure totale bornée.
  ⚠️ Ces seuils ont été **recalés sur ses propres voicings** (écart maximal dans la structure
  18 demi-tons, envergure au 95ᵉ centile 43) : mes seuils initiaux étaient plus stricts que sa
  pratique et écartaient la moitié des formes.

### Sa correction sur le drop 2, à ne jamais réinverser
La voix descendue peut devenir la basse, **mais il faut alors descendre aussi la fondamentale
d'une octave** — « la basse doit rester la basse, elle est déterminante ».
(Ma première correction, bloquer le drop, était le mauvais remède.)
Il signale aussi les **drop 2-4**.

## Registre et densité

- « Une grande tessiture ne veut pas dire qu'elle doit être exploitée tout le temps. »
  ➡️ `octaveAuHasard` tire un **registre de jeu** (grave 46 / médium 58 / aigu 70) puis l'octave
  qui s'en approche. Un tirage uniforme sur les octaves ramenait tout au centre.
- Les accords simples ne sont pas systématiquement doublés : **les triades restent à 3 notes dans
  77 % des cas.** Doublage du lead à l'octave supérieure 18 % (10 % sur triade).
- **En basse fixe**, la structure supérieure peut monter de 12 ou 24 demi-tons au-dessus de la
  pédale (40 % des cas) — main gauche en bas, main droite en haut.
  ⚠️ C'était la **basse fixe**, et non le placement, qui clouait tout dans le grave.

### Contenir le suraigu — `replierAigu()`
Il l'a entendu deux fois (aux saxes, puis au piano) et la mesure lui a donné raison les deux fois :
un tiers des accords montaient au-dessus du fa5 aux saxes, **57 % dépassaient le do5 aux claviers
et 24 % le do6**.

`replierAigu()` tente de descendre l'accord **entier** d'une ou deux octaves sous un plafond, et
ne laisse monter au-delà que si rien ne tient plus bas. `plafondDe(t)` rend `t.plafond` s'il
existe, sinon **sol5 (79) pour les sections** et **si5 (83) par défaut**.
15 % de suraigus sont laissés passer volontairement.
✅ Après : 11 % au-dessus du fa5 aux saxes, 4 % au-dessus du do6 aux claviers.

### Accords plus serrés
Il a signalé que « les accords serrés ne sortent jamais ». La position serrée est **pondérée ×3**
dans la palette de styles, sinon elle ne sortait qu'une fois sur sept.
Part des accords tenant dans l'octave : passée de 11 % à 20 %.

## Timbres et pupitres

Chaque timbre porte son **style de voicing**, son **ambitus**, son **registre de basse**, son
profil de synthèse (`PROFILS`) et son **gain**. Un timbre sans banque d'échantillons retombe
silencieusement sur la synthèse : les timbres peuvent donc arriver un par un sans rien casser.

**Styles** : palette tirée au sort par accord — serré, drop 2, drop 2-4, ouvert, section, quartes,
quintes. Les quartes/quintes sont une **option à cocher** (`cfg.quartes`).

### Section de saxes
Tessitures en **notes réelles** : baryton 36-69 · ténor 44-76 · alto 49-86 (ses suraigus
d'alto, joués « plutôt que par un soprano pour le moment ») · soprano 56-88.

**Composition : 1 baryton, 2 ténors, 2 altos → cinq sièges.** Maximum 5 voix
(`voixMax` + `reduireVoix()`).
- À partir de 5 voix, le **lead alto est doublé par le baryton à l'octave inférieure**, sauf si le
  baryton prend la basse.
- **Jamais d'unisson sur le même sax** (problème de son) : si l'accord a moins de sons, on ne
  double pas. Un unisson n'est acceptable qu'entre deux instruments différents.
  ✅ Vérifié sur 30 889 voix : 0 unisson sur le même sax.
- `reduireVoix()` sacrifie dans l'ordre : quinte juste, fondamentale, tensions naturelles.
  Priorité gardée : tierce/suspension, septième, quinte altérée, tensions altérées.
  **La fondamentale est gardée en tête si la contrebasse est décochée** ; sinon le voicing est
  sans fondamentale, et m13♯11 aux saxes donne exactement ♭3 ♭7 9 ♯11 13 — la triade supérieure
  superposée qu'il veut entendre.
- **18 natures n'ont aucune forme de 5 voix ou moins** dans sa table (toutes à 6 ou 7 sons) :
  13, 13♯11, 13♭9, 13♭9♯11, 13sus4, 13sus4♭9, 7sus4♭9♭13, Δ13, Δ13♯11, Δ9♭6, m11, m13, m13Δ7,
  m13♯11, m9♯11, m9♭6, m11♭6, ø11. Elles passent par `reduireVoix`.
  **Aucune nature n'est injouable aux saxes.**
- `ZONES_ISOLEES` — pour une note jouée **seule** dans le feuillet, en trois tranches égales :
  baryton 36-52 · ténor 53-69 · alto 70-86. Distinct des tessitures physiques, qui se chevauchent.
  (Bug corrigé : une note isolée étant toujours la voix n° 0, elle sortait toujours au baryton.)
- **Ses réductions à 5 voix** (fichier du 30/08) : 353 voicings, 24 natures, deux jeux par nature —
  option 1 section autonome avec fondamentale, option 2 contrebasse + cinq saxes.
  Table `VOICINGS_SAX`, clé `id` ou `id|cb`.
  Sa règle pour les notes hors tessiture : **on n'élargit pas la tessiture des saxes** ; on octavie
  le **voicing entier** (jamais une seule voix, les rapports d'intervalles doivent tenir) ; si ça
  ne rentre toujours pas, on écarte. 331 tiennent tels quels, 22 octaviés, 0 écarté.

### Big band — sa définition
> « La section de sax comme tu la connais. Une section de 4 trombones dont un basse. Et une
> section de 4 trompettes dont un lead (qui a une tessiture aiguë développée). »

- `trombones` : ambitus 36-74 — basse 36-65, trois ténors 40-70, lead à 74. `voixMax: 4`.
- `trompettes` : ambitus 52-86 — trois trompettes 52-82, lead à 86. `voixMax: 4`.
- L'ancien timbre « Cuivres » (formation classique tuba/cor/trombone/trompette) est **conservé**.

**Trombones** — ils font le plus souvent le « comping du piano », c'est-à-dire une **harmonie à
5 sons à laquelle on retire la basse**, puis renversée ou dropée. `voicingTrombones()` puise dans
ses voicings à 5 notes et ôte la plus grave.
Variante (30 %) : la basse prend une **note pédale le plus grave possible** et les 4 sons restants
se réduisent à 3 en sacrifiant la note la moins importante (`moinsImportante()` : d'abord la
quinte juste, puis la fondamentale — la tierce et la septième portent l'accord).
⚠️ Pas de pédale quand la contrebasse joue : elles se retrouveraient à l'unisson.

**Trompettes** — essentiellement du **voicing serré renversé sur lui-même**. Et surtout, grand
usage des **triades majeures ou mineures sur la basse**, la trompette 4 reprenant le lead à
l'octave inférieure. Son exemple sur A-7 :
```
Trp lead  C5
Trp 2     G4
Trp 3     E4
Trp 4     C4
Contrebasse A2
```
`triadesInternes()` cherche les triades contenues dans l'accord.
⚠️ Cette forme n'est employée **que si la contrebasse énonce la fondamentale** : sans elle on
entendrait un do majeur et la réponse serait introuvable.

Les deux sections sortent de `fabriquerAccord` **avant** la mécanique commune, comme la guitare.
Un contrôle final écarte tout tirage contenant une note étrangère à l'accord.

⚠️ **Arbitrage assumé** : limites graves et tessitures de pupitre se contredisent parfois. On
alterne trois fois et on **finit par les limites graves** → ~1,6 % de notes légèrement hors
tessiture aux cordes et aux cuivres. Un grave boueux s'entend beaucoup plus qu'un cor qui monte
un peu haut.

## Mode guitare

**Décision** : une **basse artificielle d'un autre timbre** (contrebasse pincée), « comme dans la
vraie vie ». Sa raison, décisive : une forme de guitare omet souvent la fondamentale (triade de
Mi♭ pour un Cm7), donc sans basse l'accord est indécelable.
➡️ Les voicings sans fondamentale redeviennent utilisables, et les réglages prennent un sens
guitaristique : « renversements » = accord slash, « basse fixe » = pédale.

**Le générateur n'engendre que le vocabulaire réel** :
- drop 2 sur quatre cordes voisines : [0,1,2,3] / [1,2,3,4] / [2,3,4,5] ;
- drop 3 avec une corde étouffée : [0,2,3,4] / [1,3,4,5], écart de main 5 cases ;
- triades sur trois cordes voisines.

Rien d'autre. Avant, il acceptait n'importe quelle permutation jouable : **jouable ≠ idiomatique.**
⚠️ **Dédoublonnage indispensable** : deux jeux de cordes donnent parfois les mêmes hauteurs
(24,4 positions brutes → 14,5 distinctes), sans quoi le tirage est biaisé.
⚠️ Limite réelle de l'instrument, pas un bug : 4 voix seulement, donc des groupes restent
indistinguables (9♯11 = 13♯11 · Δ7♯11 = Δ9♯11 = Δ13♯11 · m7♭6 = m9♭6 = m11♭6…). Un avertissement
rouge les liste.
La guitare sort de `fabriquerAccord` par un retour anticipé (`estGuitare()`) **bien avant la
table** : ses positions viennent du manche, rien ne les touche.
La guitare force la contrebasse **en Boussole seulement**.
⚠️ Point de droit : on ne reproduit pas un dictionnaire d'accords publié ; le système drop 2 /
drop 3 est de la théorie publique, dérivable par programme.

## `VOICINGS_SUP` — le filet historique

Table énumérée hors ligne, antérieure à ses propres voicings : chaque note montée de 0, 1 ou
2 octaves **puis retriée** (c'est ce tri qui autorise le dépassement), filtrée par les règles
d'écriture, choisie pour **varier la note du dessus**. 441 voicings sur 74 accords.
Elle avait été bâtie parce que les sept styles mécaniques ne produisent que des **rotations** de
l'empilement canonique : une note ne pouvait jamais passer au-dessus d'une autre, donc la quarte
d'un sus4 restait toujours en bas.
🔴 Fuite trouvée : `VOICINGS_SUP` est bâtie depuis `q.int` et **saute `reduireVoix`** — des
accords à 5 voix sortaient sur des sections qui n'ont que 4 sièges. Filtre sur `voixMax` ajouté.
**Toute table de voicings qui court-circuite le pipeline doit filtrer elle-même.**

## Pièges de code à mémoriser

- 🔴 **Ne jamais récurser en espérant un tirage différent quand la contrainte est structurelle.**
  Quand aucun de ses voicings ne tenait dans les 5 sièges, `fabriquerAccord` s'appelait à
  l'infini → débordement de pile. Le filtre sur `voixMax` s'applique à la **construction** de la
  liste ; si elle est vide, on laisse le moteur commun réduire l'accord.
- 🔴 La contrebasse partait de **MIDI 28**, qui est un **mi** : la basse sonnait une quarte
  au-dessus de la fondamentale. Partir de **24** (un do) pour que `24 + pcFond` ait la bonne classe.
- `interrupteur`, `segment` et `brancherSon` avertissent en console et **sortent** quand l'élément
  manque, au lieu de faire tomber toute l'initialisation.
