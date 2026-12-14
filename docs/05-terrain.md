# Modes 3 « Terrain » et 4 « Practice »

## Ce qu'il veut

**Terrain** : jouer par-dessus des accords qui défilent sur une rythmique.
> « On oublie les points pour cette section, il n'y a pas de mauvaises réponses, c'est juste fait
> pour jouer. »

- ⭐⭐ **On ne voit jamais l'accord entier** : rien · la basse seule · la nature seule.
- Grille en **boucle de 16 mesures** (on l'apprend en la répétant) ou en **flux sans fin**.
- Un accord tenu plusieurs mesures **sonne à nouveau sur chaque premier temps**.

**Practice** : même métronome, mais **on écrit sa propre grille** et elle tourne avec les timbres
choisis. Ce n'est plus de la reconnaissance mais de l'entraînement à jouer sur une grille connue.
➡️ L'afficheur montre donc **l'accord entier** — c'est tout l'écart avec le Terrain, où le voir
ruinerait l'exercice.

Le **banc d'écoute, les scores, l'import/export, les sons de retour et « ce que ça vaut »** sont
masqués en Terrain (`#blocOutils`) : il n'y a pas de réponse à juger.

---

## Les trois régimes de rythme

| Régime | Métrique |
|---|---|
| **rythmique classique** | suit le sélecteur de métrique, clave **figée** (affichée, non modifiable) |
| **euclidien** | le sélecteur devient « Longueur de la mesure comptée » |
| **clave perso** | **la métrique est une conséquence de la clave** : sa durée fait la mesure |

En clave perso tout se change : la durée de chaque valeur, son attaque, et le marqueur de
changement d'accord. Métrique et durée d'accord restent réglables dans les trois régimes.

⚠️ La métrique n'apparaît en tête de ligne de grille **qu'en rythmique classique**, où elle se
règle ligne par ligne — encadrée, pour montrer qu'on peut la toucher. En euclidien et en clave
perso, la mesure vient des réglages : la répéter à chaque ligne n'apprend rien.

---

## Clave

⚠️ La grille compte en **doubles-croches** (une noire vaut 4) : sans cette résolution une croche
pointée — trois doubles — ne s'écrit pas.
Valeurs : ♪ 2 · ♪. 3 · ♩ 4 · ♩. 6 · 𝅗𝅥 8 · 𝅗𝅥. 12.

**Marqueur à trois états** sur chaque valeur, avec son sens écrit sous le signe :
```
◇   rien
●   l'accord se rejoue (autre disposition, même harmonie)
◆   accord SUIVANT de la grille
```
`changementsJam()` ne retient que les ◆, `rappelsJam()` les ●.
Plus une notice d'une ligne sous la rangée, visible en clave perso seulement. (Mon avis, suivi :
une légende à part se lit une fois puis s'oublie, un mot sous le signe se relit à chaque coup d'œil.)

**Un seul bouton « + une valeur »** dans l'éditeur : la durée se règle ensuite dans sa propre case.
**Les claves se gardent** : bibliothèque nommée (`CLAVES_GARDEES`), bouton « garder celle-ci » avec
un petit formulaire maison — pas `prompt()`. Un appui long sur une clave gardée l'efface. Elle
mémorise sa métrique et se rappelle avec.

**Clave au hasard** (`claveAuHasard`), à la place des styles tout faits qu'il a fait retirer.
⚠️ Ne jamais laisser un reste de **1 double-croche** : aucune valeur ne vaut ça.
⚠️ Elle doit **garder le réglage actuel de la clave** et n'en changer que les appuis — pas en
refaire une sur la métrique du mode classique.

Le **balancement** décale la seconde **croche** de chaque temps, pas les doubles.

---

## Son inventaire de rythmiques — 16 entrées, durées en doubles-croches

2/4 · 3/4 · 4/4 · **5/4 3+2** (6+6+4+4) · **5/4 2+3** · **7/4 4+3** (8+8+6+6) · **7/4 3+4** ·
3/8 · **5/8 2+3** · **5/8 3+2** · 6/8 · **7/8 2+2+3** · **7/8 3+2+2** · **9/8 2+2+2+3** · 12/8.

Chaque temps porte son attaque, **kick · snare · les deux**, qu'il peut changer.

### Chaabi 12/8 — rythme spécial qu'il a dicté
Court sur **deux mesures** (24 croches, 48 doubles). Table `CHAABI`, qui court-circuite la clave.
```
charleston  croches 1 2 4 5 7 8 10 11  (+ homologues de la 2e mesure)
shaker      les 12 croches
kicks       croches 1 5 11 17 23
snares      croches 3 8 15 20
```
**L'accord change deux fois par cycle** — aux croches 1 et 13, soit une fois par mesure de 12/8.
**Replaquages tirés au sort**, qui redisent l'accord sans en changer :
**22 % aux croches 8, 13 et 20** · **7 % aux croches 2, 5, 11, 14, 17 et 23**.
⚠️ La croche 13 ne reçoit jamais de replaquage puisque l'accord y change.

🔴 Corrigé après écoute (« les accords sonnent trop souvent ») : **deux sources se cumulaient** —
les taux de replaquage étaient à 45 % et 15 %, et surtout **l'accompagnement « sur la clave »
ajoutait ses propres réarticulations par-dessus**, huit de plus par cycle. Il est désormais écarté
sur toute métrique `special`, qui porte ses propres appuis.
✅ Résultat : **3 attaques d'accord par cycle** de 24 croches, contre 11 auparavant.

### Séquences de mesures
Jusqu'à **quatre métriques qui s'enchaînent** : 4/4 + 7/8 + 3/8 + 2/4, ou trois 7/4 dont le
dernier renverse sa découpe. `jam.suite` les porte, `jam.rangSuite` dit où l'on en est.

🔴🔴 **Bug trouvé à l'usage** (grille alternant 4/4 et 3/4 : la 1ʳᵉ mesure sonnait en 3/4 et tout
décalait). **Deux causes cumulées** dans `pasJam` :
1. La mesure suivante était engagée **sur le premier temps** de la mesure en cours —
   `jam.rangSuite` s'incrémentait dans le bloc `changes.includes(i)`. Le séquenceur lisait donc
   déjà la métrique de la mesure 2 pendant la mesure 1. ➡️ On n'avance qu'une fois la mesure
   **finie** (`jam.index >= n`).
2. Longueur, motif et changements étaient **figés avant la boucle**, donc calculés une fois pour
   toutes alors que chaque mesure a sa propre métrique. ➡️ Tout se recalcule à chaque pas.

⚠️ Le décompte n'y était pour rien — c'est la première piste qu'il avait envisagée.
⚠️ Chaque mesure ayant sa propre longueur, **l'index de pas doit repartir de zéro** à chaque
changement.

### Mesure libre
En euclidien et clave perso : nombre de **temps de 2 à 32** et **division 2, 4, 8 ou 16**
(la double-croche est l'unité). La rythmique classique garde ses métriques écrites.

---

## Euclidien — à la manière des Elektron

🔴🔴 **Sa description est la bonne, et l'app ne la respectait pas.** Ce qu'il veut, et qui est
maintenant vrai :

> Chaque piste a sa **propre longueur en doubles-croches, totalement indépendante des autres ET
> DE LA MESURE**. On y répartit n coups euclidiens. Un décalage les fait partir ailleurs qu'au 1.
> Une probabilité décide si le coup sonne. **La mesure ne sert qu'à la fréquence de déclenchement
> des accords.** Une séquence de 16 pas sur une mesure de 5 doit **glisser**, et c'est voulu.

Quatre pistes — **kick, snare, charley, ride** — chacune avec ses **frappes**, sa **longueur**,
son **décalage** et sa **probabilité**. C'est la longueur par piste qui fait tout : 16 contre 12
ne se rejoignent qu'au bout de 48.

🔴 **Cause du défaut** : `pisteSonne` était indexée sur `jam.index`, remis à zéro à chaque fin de
mesure — les pistes se refermaient donc sur elle.
➡️ Compteur **`jam.pasAbsolu`, jamais remis à zéro**.
✅ Vérifié : une piste de 4 coups sur 16 pas, sur une mesure de 5, tombe successivement aux
positions 0 4 3 2 1 de la mesure.

`euclidien()` est le **vrai Bjorklund** : E(3,8) donne le tresillo `x..x..x.`, E(5,8) le cinquillo.
⚠️ Une répartition « au plus proche » donnait `x..x.x..`, ce qui n'est pas le tresillo.

**Générateur euclidien au hasard** (bouton dans le Terrain **et** dans Practice) : longueurs
tirées dans 8-18 en veillant à ce qu'elles **diffèrent** — c'est de leur écart que naît la
polyrythmie —, kick clairsemé, charleston dense, ride souvent muet, décalages et chances variés.
⚠️ Ma première version liait les longueurs à la mesure 3 fois sur 4 : exactement le contraire.
⚠️ Pour éprouver une polyrythmie, prendre des densités **non réductibles** : 4/16 et 3/12 sont le
même rythme.

Réglettes **une par ligne**, − et + de part et d'autre ; « rot » devient **« décalage »**, et s'y
ajoutent « frappes », « longueur », « chance ».

---

## Débits, mixer, sons de batterie

- Deux débits **cumulables** : **charleston sur les croches** et **shaker sur les doubles**, plus
  léger. Le charleston de clave est masqué en euclidien (il a sa piste) ; le shaker sonne dans les
  deux régimes.
- **Mixer à six faders verticaux** : Kick · Snare · HH · Ride · Shaker · Chords, en gain relatif
  (0 à 150 %), sauvegardé. Plus une **7ᵉ voie « Bass »** : la basse ne suivait pas le fader des
  accords, où elle n'avait rien à faire.
- **Mixer de chances** : un second jeu de faders donnant la probabilité qu'un coup soit joué, par
  pièce. ⭐ **La basse est liée au kick** — même tirage : une grosse caisse qui saute sans sa basse
  sonne comme un trou.
- **Accords débrayables** (« métronome seul »).
- ⏳ Toute la batterie est en **synthèse** — bruit filtré, sinus descendant, aucun échantillon.
  Il compte proposer des **kits** (kick, snare, HH, ride, shaker).
- **Son du shaker**, revu deux fois : il faisait « tic » au lieu de « chic ». Devenu un bruit en
  bande passante à **6,5 kHz (Q 0,7), 75 ms**, enveloppe qui **monte puis retombe** — les grains de
  la coque se mettent en mouvement — et deux fois plus fort. Puis élargi encore (Q 0,35 à 5,2 kHz,
  160 ms, montée plus lente).

### Équilibre accords / basse
La section n'était pas assez forte, la basse prenait le dessus. **Deux causes** : le niveau des
accords était bas (.11 par voix) et la contrebasse, **étant en synthèse**, recevait la
compensation du grave qui l'amplifie d'environ 60 %.
➡️ Accords portés à **.20** par voix (.13 en réarticulation), basse à **.14** de base avec un
mixage par défaut à 70 %.

---

## Harmonie du Terrain

Les **niveaux de Boussole** (Débutant → Pro +) plus un **mode personnalisé** où l'on choisit
parmi les 15 familles (voir `docs/01-harmonie.md`).
`grilleJam` sauvegarde et restaure `ctx2.niveau`, que `fabriquerCadence` lit.

Le **timbre se choisit** comme ailleurs, avec le même menu qu'en Recon OP
(`construireTimbres(pourJam)`). Guitare écartée.

⚠️ **Il n'aime pas la basse qui marche** : par défaut la contrebasse pose la fondamentale sur le
premier temps ; la marche est une **option**.

### Le voicing d'un accord répété — sa règle
> ⭐⭐ **Dans la mesure le voicing bouge peu** (réarticulations : parmi les 2 plus proches) ;
> **d'une mesure à l'autre il peut aller plus loin** (parmi les 6 plus proches).

Un changement d'accord tire librement.
✅ Mesuré : 0,9 demi-ton d'écart dans la mesure, 1,6 entre mesures.
⚠️ **On ne construit jamais de voicing** : on choisit parmi les siens et on transpose l'accord
**entier** par octaves.

### Quatre régimes d'accompagnement
| | |
|---|---|
| **tenu** | l'accord sonne jusqu'au suivant, l'échantillon va au bout |
| **dynamique** | coupé après 2,2 noires, ce qui aère la grille |
| **sur la clave** | réarticulé sur les appuis, donc court par nature |
| **aléatoire** | chaque attaque tire son régime : 40 % tenu, puis dynamique ou très court, avec des replaquages qui tombent d'eux-mêmes (18 % des attaques du motif) |

⚠️ Les replaquages au hasard n'ont lieu **que hors clave personnelle** : c'est elle qui permet de
les **placer précisément**, on ne va pas lui superposer du hasard.
⚠️ La basse **ne se répète pas** sur les réarticulations « sur la clave », sinon elle empâte tout.
✅ Vérifié : tenu → une seule durée (2,00 s) · dynamique → 1,10 s · aléatoire → cinq durées de
0,42 à 2,00 s.

---

## Confort de jeu

- **Décompte** de 4 temps au charleston avant le départ (réglable).
- **Compteur de mesures** (« mesure 3 / 16 »), **repère de mesure** montrant la position ▮, les
  changements ◆ et les frappes ▪, **battement de l'afficheur** à chaque accord.
- **Bouton Arrêter**, et arrêt du son aussi au retour à l'accueil.
- **Boucle d'étude** : pendant le jeu, le gros bouton boucle la mesure en cours avec son accord,
  pour la travailler. Il devient « Reprendre la grille », l'afficheur montre ↻.
  Le gros bouton s'appelle **« Écouter » hors du Terrain**, « Boucler cet accord » dedans.
- **Le tempo passe en tête de la section Rythme.**

🔴 **L'affichage devançait le son** : il se mettait à jour au moment du **calcul**, jusqu'à 200 ms
avant. `auMoment(t, quoi)` retarde décompte, compteur et pouls jusqu'à l'instant où la note sonne.
🔴 **Bug introduit par cette synchronisation** : en retardant l'affichage j'avais aussi retardé
`jam.courant`, dont le **séquenceur** a besoin tout de suite puisqu'il calcule en avance — les
réarticulations portaient donc sur l'accord précédent, et il l'a entendu (« les accords rejoués le
sont à l'identique »). `jam.courant` est posé **immédiatement**, seul `majAfficheJam` attend.

---

## Un seul panneau de réglages, rangé dynamiquement

`ordonnerReglages()` range les blocs selon le **mode** et le **régime**. Chaque réglage est un
bloc nommé ; `appendChild` **réinsère** un nœud existant, donc l'ordre d'appel devient l'ordre à
l'écran — pas de balisage dupliqué. Les blocs sans emploi sont masqués et relégués en fin de panneau.

**Ses ordres, à respecter** :

- **Practice / classique** : tempo · régime · **GRILLE** · balancement · débit croches ·
  débit doubles · mixage · chances · jeu.
  **Ni séquence, ni métrique globale, ni changement d'accord.**
- **Practice / euclidien** : tempo · régime · mesure libre · pistes euclidiennes · **GRILLE** ·
  balancement · débit doubles · … (**pas de débit croches** : le charleston a sa piste).
- **Practice / clave perso** : tempo · régime · claves gardées · clave · **GRILLE** ·
  balancement · débit croches · débit doubles · …
- **Terrain** : idem, précédé de la section Harmonie, et avec la métrique/séquence en classique.

⚠️ Le réglage « changement d'accord » apparaissait **deux fois** et n'a aucun sens en Practice —
la grille le dit. Retiré.
Sa remarque qui a déclenché ce rangement : « là c'est très fouilli ».

---

## L'éditeur de grille (Practice)

- Une **ligne par mesure**, sa métrique se change d'un toucher, nombre de mesures ajustable.
- Saisie de l'accord **en deux gestes comme dans les questions** : la note, puis la nature.
- **13ᵉ pastille « % »** : même accord que le précédent (`note: -1`), résolue par `grillePratique()`.
- Chaque mesure doit être **un des choix classiques**, pas un choix de composition.
- La partie rythmique est **au-dessus** de l'écriture de la grille.
- ⚠️ **En clave perso, un accord par pastille ◆ et par mesure** : `nbAccordsVoulu()` compte les
  changements de la clave et ajuste la mesure.
- La grille est sauvegardée avec le reste des réglages et **revalidée** à la relecture.

🔴 Bug : en Practice, la clave personnelle **s'effaçait dès qu'on touchait la grille**.
Cause : `nbAccordsVoulu()` échangeait temporairement `jam.metrique` pour compter les pastilles ◆,
or **la clave personnelle se reconstruit dès que la métrique change**.
➡️ Plus d'échange : en clave perso la clave est **une**, commune à toutes les mesures.
⚠️ **Ne jamais modifier `jam.metrique`, même une fraction de seconde.**

---

## Sauvegarde

**Tous les réglages du Terrain** rejoignent `sauverCfg` / `chargerCfg` : tempo, métrique, régime,
clave, pistes euclidiennes, familles, niveau, timbre, débits, accompagnement, décompte, boucle,
affichage. Chaque valeur est **revalidée à la relecture**.
⏳ Reste à faire : **des préréglages nommés** pour tout l'ensemble (seules les claves se gardent).

---

## Reste à faire

- Le **tempo ne s'applique qu'au relancement**.
- **Pas de moyen de reculer ou d'avancer** dans la grille.
- L'**importateur de groove**, et un éventuel retour sur ce qui est joué (demanderait le micro).
