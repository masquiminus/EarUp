# Grammaire de cadences — niveaux Pro et Pro +

Tout ce qui fabrique les **suites** d'accords. En dessous de Professionnel il n'y a pas de
grammaire : on tire dans le pool du niveau.

## 🔴🔴 La leçon la plus importante de ce chantier

> **En Professionnel, les accords viennent de la GRAMMAIRE, pas du vivier.**

Ajouter une nature à `AJOUTS[mode].pro` n'a **aucun effet** : vérifié, 15 ajouts sans la moindre
conséquence sur ce qui sonne. **Le seul levier est `TENSIONS_PRO`.**

Il avait affirmé que 9, 13 et m11 étaient déjà disponibles en Pro ; ma sonde disait le contraire
parce qu'elle **mesurait le pool** au lieu d'écouter ce qui sort. **Il avait raison.**
➡️ Toujours mesurer ce qui **sonne**, jamais ce que le vivier déclare.

## Rôles d'accord

**T → SD → D → T**, cadences complètes privilégiées.
- Majeur : T = I III VI · SD = II IV ♭VII et les emprunts · D = V VII° et tout dominant secondaire.
- Mineur : T = i ♭III ♭VI · SD = II IV ♭VII · D = V et VII°.

`roleDe()` lit la **famille fonctionnelle**, pas une liste de natures. Ce qui tranche : **la
septième**. Tierce majeure + septième mineure = dominante, quelles que soient les tensions.
Un Δ7sus2 n'en est pas une → les sus à septième majeure sont dans la famille **majeure**.

**Quatrième rôle `'P'` (passage) pour les diminués** : « en harmonie ils sont traités de deux
manières, soit en accords de passage soit en dominants ». Un °7 aux écarts `[11,8,5,2]` de la
cible est une **dominante** ; ailleurs c'est un **passage**, qui n'occupe pas de case et s'insère
avant l'accord qu'il annonce.

### Sa règle des quatre diminués
G7♭9 contient B D F A♭, soit un °7 entier — la 3, la 5, la ♭7 et la ♭9. **Les quatre °7 bâtis
dessus sont le même accord** et substituent la dominante, **y compris les dominantes secondaires**.
`substitutsDiminues()` les engendre pour chaque dominante du pool.
🔴 Sur les quatre substituts de G7 en Do, **un seul** figurait dans sa nomenclature manuelle :
la règle générale rattrape ce que l'énumération laisse passer.

## La grammaire — un système de réécriture, pas une liste

**8 squelettes majeurs + 9 mineurs**, plus ses **cadences emblématiques** données telles quelles.
La plus longue en mineur : `Fm7 B♭7 E♭Δ7 A♭Δ7 Dø G7alt Cm6`, retour en C7alt.

### Transformations
- substituer une SD
- substituer une D
- enrichir une D
- la précéder d'un **7sus4 de même basse** (le sus compte comme SD)
- la préparer par **son II** (m7 une quinte au-dessus)
- la remplacer par un de ses **quatre diminués**
- **diminué de passage** rejoignant sa cible par un demi-ton, montant **ou** descendant
- précéder une SD de **son propre V**, et parfois du II de ce V
- **retarder la tonique par son °7**

**Deux sortes, et c'est ce qui règle la longueur** : les **substitutions** (ne rallongent pas) et
les **ajouts d'étape** (`ajoute: true`). 1 à 4 substitutions, très peu d'ajouts.
Mesuré : médiane **4 accords**, 71 % des cadences en font 3 ou 4.

🔴 **Chaque transformation a un poids.** Tirées uniformément, les règles rares sortaient partout —
le retard C°7 apparaissait dans presque toutes les cadences.
```
enrichir la D        12
substituer SD/D      10
II devant la D        8
V devant la SD        7
sus4                  6
diminué de passage    5
diminué substitué     3
retard                2
```

### Étapes doublées
Deux accords de **même basse** vont du moins tendu au plus tendu, et **strictement** —
`F7♯9♭13` suivi de `F7♭9` n'a pas de sens, le ♯9♭13 est déjà la version tendue.
`ordonnerTensions()` s'applique **après coup** sur la suite entière ; à rang égal on ne garde que
le second. Rangs : susDom 1 · 7/9/13 2 · dominante altérée 3 · diminué 4. Plus `sansRepetition()`.

### Architecture
`GRAMMAIRE = {majeur, mineur}` porte squelettes, emblématiques, subsSD, subsD, tensionsD et
toniques ; `modeGrammaire` est fixé par `construireParcours`, `G()` y donne accès.
**C'est le seul point de divergence entre les modes.**

La différence majeur/mineur est la **consonance** : en majeur les 13 et ♯11 sonnent consonants,
en mineur ce sont les 7♭9, 7♯5 et ♯9♭13. D'où `TENSIONS_D_MIN`.

## Modulations

> ⭐⭐⭐ **Elle se fait sur une dominante, AU MILIEU de la cadence.**

J'avais d'abord modulé **entre** deux cadences, ce qui ne s'entend pas. Son exemple : un B7alt qui
mènerait au iii de Do résout à la place sur EΔ7.
`construireParcours` tronque la cadence après une dominante non finale et pousse la tonique du
nouveau ton. ✅ 1 564 modulations sur 1 564 surviennent après une dominante.

- **On module dans sa catégorie** : une session majeure ne va que vers des tons majeurs, une
  mineure vers des mineurs. Le mode ne change jamais en cours de session.
- **Dominantes qui résolvent vers la tonique**, sa hiérarchie pondérée (majeur) :
  V 12 · ♭II 6 · ♭VII 4 · VII 3 · III 3 · ♭III 1 · ♭VI 1. Ordre inversé en mineur.
  Les **autres** dominantes sont étrangères et seules candidates à la modulation.
  ⭐ C'est ce qui rend possible **Fm7 → B♭7 → CΔ7** : la backdoor est une vraie dominante de Do,
  pas un départ vers Mi♭.
- La résolution sort le **premier degré 3 fois sur 4** — sans quoi la plupart des cadences
  tombaient sur vi ou iii, résolutions trompeuses et non cadences.
  Mesuré : 0 % de cadences résolvant hors d'un degré de tonique.

### Faux départ
`PROBA_FEINTE = .35` des pivots : la dominante promet un ailleurs, puis on rentre sur la tonique
du ton **courant**. C'est son `Fm7 B♭7 C` — « emprunt d'un morceau de cadence à une autre
tonalité » — et c'est ce qui rend le bouton « Ça module ? » risqué : on peut se faire prendre.
✅ Mesuré : ~520 vraies modulations contre ~450 faux départs par lot de 400 sessions.

### Retard par °7
**Vaut pour les trois degrés de tonique**, plus seulement le I : un A°Δ7 devant un AΔ7 est le
même procédé posé sur le ♭VI. Il peut être °7 ou °Δ7.
Mesuré : I 236 · VI 95 · III 84.

### Garde contre les cadences avortées
Une cadence doit faire **au moins 3 accords ET contenir une sous-dominante**, sinon
`fabriquerCadence()` renvoie null et on retire (12 essais, puis le squelette nu).
Des substitutions successives produisaient des « C13 CΔ7 » — deux accords, le premier étant la
dominante de son propre degré. Et la troncature de modulation ne coupe **qu'après le deuxième
accord**, sinon elle laissait une bribe.
Résidu mesuré : ~1,5 % de cadences courtes, aux deux tiers dues aux modulations — **c'est voulu**,
une modulation interrompt la cadence par définition.

## Enrichissement des natures

🔴 La grammaire travaille sur des natures **simples** ; l'enrichissement est une passe **après
coup** (`enrichirNatures`) qui échange la nature contre une autre de sa **famille**, donc sans
changer de rôle. Sans elle, le pool enrichi ne servait qu'à peupler la grille de réponses et
Pro + sonnait comme Pro.

### Niveau Pro
Enrichissement **restreint à `TENSIONS_PRO`**, taux .60.
Sa liste d'origine : Δ9 · m11 · mΔ7 · 13 · 13sus4 · Δ7♯5 · maj♭5 · m6/9 · ø9 · 7sus4♭9 ·
13sus4♭9 · Δ7♯11 · m6 · Δ7♭5.
(Il remplace m9 par m11, le 6/9 couvrant déjà la neuvième.)
Ajouts du 03/09 : triades nues **maj · min · ° · +** · **6 · 6/9 · add9 · Δ13♯11** · **m9** ·
**13♯11 · 7♯9**.

### Niveau Pro +
**La tétrade de base ne sort qu'à 12 %**, le reste se partage dans la famille.
La **triade nue est la bienvenue** — « pas un enrichissement, mais une bonne surprise ».
Poids : 1 par défaut, ×0,6 si le symbole contient ♯11 ou ♭6, ×0,5 pour les triades nues.
⚠️ Familles **pauvres** (demi-diminué, diminué : 3 natures) → `PART_BASE_PAUVRE = .40`, sinon la
base était écrasée. Résultat : ø 40 / ø9 30 / ø11 30.

### mΔ7, m♭13, m6
Autorisés sur **n'importe quel degré**, à juger à l'oreille. Sa règle de repli si ça choque : ne
les autoriser que si l'accord précédent est un dominant secondaire qui mène vers eux.
Mesuré : ils tombent surtout sur le II 32 %, le VI 18 %, le III 16 % ; seuls 26 % sont précédés
d'une dominante.

## Couleur mineure

> ⭐⭐ **La tonique et le ♭III doivent être bâtis sur la même note caractéristique.**

En Do mélodique, Cm6 s'appuie sur le **la** ; son pendant sur Mi♭ est Mi♭ Sol **La** Ré, soit
**Δ7♭5** — et non Δ7♯5, qui s'appuie sur le si.
⚠️ Mon erreur venait de n'empiler que des tierces.

```
COULEURS_MIN :
  mélodique    m6   ↔ Δ7♭5
  harmonique   mΔ7  ↔ Δ7♯5
  naturel      m7   ↔ Δ7
```
`accorderCouleur()` passe **après** l'enrichissement — natures de base en Pro, variantes riches
de la même couleur en Pro +. ✅ 0 couple incohérent sur 517 cadences.

## Reste à faire

- Le rôle des accords très exotiques dans les cadences — « une réflexion à part » selon lui.
- Son idée qu'un **Δ7♯9 puisse être traité en dominante secondaire** : le rôle dépendrait de la
  **position** dans la séquence, pas seulement du couple degré × famille.
- Sa hiérarchie d'exotisme ne sert qu'à choisir la dominante, **pas encore la tonalité d'arrivée**.
