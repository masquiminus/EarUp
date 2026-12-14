# Les sons — échantillons, banques, chaîne audio

## 🔴🔴🔴 Règle absolue : aucun traitement des échantillons

Ni rognage, ni fondu, ni normalisation, ni réencodage, ni compression.
Ses fichiers sont lus **tels quels, du premier échantillon, entiers**.

> « Je ne veux aucun traitement ! À la limite essaie de les réaligner si tu le souhaites, mais si
> le son se détériore à nouveau, rien de plus. C'est moi qui referai l'alignement note à note dans
> mon DAW. »

Ce que j'avais fait et qu'il a entendu tout de suite :
- un **rognage d'attaque** au seuil −38 dB retirait jusqu'à **172 ms** au début de certaines
  notes — pas du silence, mais le **souffle d'attaque** qui fait le naturel d'un sax ;
- un **réencodage en AAC 64 kbps** : « je les trouve beaucoup moins bons ». Archive supprimée.

Le zip livré contient ses fichiers **octet pour octet** — vérifié par empreinte sur les 312 —,
seulement renommés. **Ne plus jamais proposer de réencoder.**
Le but de l'app est d'avoir un **super son** : « c'est précisément ce qui manque à toutes les autres ».

## Nommage et chargement

```
<identifiant du timbre>-<numéro MIDI>.<ext>
```
Insensible à la casse, `-` ou `_` avant le nombre.
⚠️ Les identifiants contiennent eux-mêmes des tirets : `saxes-peche-52.ogg`, `pianoV-ff-60.wav`.
Le nombre est ce qui suit le **dernier** séparateur.

🔴 Piège : `analyserNom` met le nom du fichier en minuscules mais comparait aux identifiants tels
quels — un id contenant une majuscule (`pianoV-ff`) n'était **jamais reconnu**.
Comparaison rendue insensible à la casse.

**Sous-dossiers** dans `sons/` : plus de 2 000 fichiers à plat seraient ingérables.
`instruments.json` accepte des **chemins** (`["saxes/saxbary-forte-36.mp3", …]`) et
`analyserNom()` ne lit que la fin du chemin. Le dossier ne sert qu'au rangement ; **c'est le nom
du fichier qui dit le timbre et la note.** Un sous-dossier par famille : `saxes/`, `claviers/`,
`basses/`, `cuivres/`…

Deux chemins de chargement :
1. bouton **« Charger des échantillons »** (multi-fichiers, accepte `webkitRelativePath`,
   **marche en fichier local**) ;
2. automatiquement via **`sons/instruments.json`** = une simple liste de noms de fichiers.

⚠️⚠️ **À lui redire** : en `file://` le chargement automatique **échoue** (fetch bloqué).
Soit le bouton, soit **servir le dossier** (`npx.cmd serve` puis localhost).

🔴 Chargement refait : il se faisait **un fichier à la fois**, en attendant chacun — sur un
téléphone, 312 échantillons prenaient plusieurs minutes sans rien afficher — et **toutes les
erreurs étaient avalées en silence**.
➡️ Chargement **par paquets de 8**, écran mis à jour au fur et à mesure, bandeau `#avertSons`
annonçant l'avancement puis le bilan, avec les trois premiers chemins fautifs et leur code d'erreur.

Les **sons de retour** (juste / faux / passe) viennent de `sons/index.json` :
`{"juste":[…],"faux":[…],"passe":[…]}`. Un manifeste est nécessaire : on ne peut pas lister un
dossier en fetch. Tirage sans répétition immédiate, ajout multi-fichiers, bouton Vider, repli sur
la synthèse tant que la banque est vide.
La banque `passe` sert au bouton **« Langue au chat »**.

---

## Les banques en place

### Section de saxes — ses propres enregistrements
312 mp3, 26 Mo. Nomenclature d'origine `A2 - BaryForte.mp3`, parfaitement régulière.
Converties en **neuf banques** : `sax<bary|tenor|alto>-<forte|piano|peche>-<midi>.mp3`.
- Tessitures **réelles des fichiers** : bary 36-69 · ténor 44-76 · **alto 49-86** (ses suraigus).
- **Deux trous voulus** : le C2 du baryton n'existe qu'en forte, le D6 de l'alto qu'en piano et
  staccato. Le lecteur prend l'échantillon le plus proche de la même banque, donc rien ne casse.
- **Tous les demi-tons sont gardés pour les saxes** (son choix) ; les claviers sont plus légers.
- **Aucune note de sax n'est transposée** : tout est échantillonné.

Mécanique : chaque siège de `pupitres` porte son instrument (`['baryton',36,69,'bary']`), chaque
timbre de sax porte sa `nuance`, et `banqueDeVoix()` en déduit la banque. `voix()` accepte un
6ᵉ paramètre `banqueId` distinct du profil. `analyserNom()` accepte les banques qui ne sont pas
des timbres (`idsBanques()`).
🔴 Corrigé au passage : `etatTimbre()` cherchait une banque au **nom du timbre**, or les saxes ont
leurs échantillons dans des banques par instrument → l'écran annonçait « synthèse » alors que les
sons étaient chargés. `banquesDuTimbre()` résout les banques d'un timbre à pupitres.

### Pianos
Le groupe Piano compte **trois entrées** : **Pas fort** · **Dynamique** · **Feutré**.

- **« Piano pas fort »** (`piano-doux`, gain 8,5) — la couche douce seule, qu'il aime. Le gain
  compense les 14 dB d'écart avec l'autre enregistrement.
- **« Piano dynamique »** (`pianoV`) — trois nuances de `PianoMultiVel.zip` (88 touches
  chromatiques en cinq vélocités, FLAC, nommées par numéro MIDI). Son choix : **trois nuances
  p, mf, ff et une note sur trois**. Le mordant monte de 653 à 1 028 passages par seconde entre p
  et ff : ce n'est pas qu'une affaire de volume, d'où des gains qui conservent l'écart.
  ⚠️ Le préfixe `mcr` de ses fichiers n'est **pas une prise de son** mais un plancher de résonance,
  cent fois plus faible : seul `mcg` sert.
  ⚠️ Les trois nuances **ne sont pas choisissables séparément** — il l'a corrigé explicitement :
  ce sont des **couches**, pas des timbres.
- **« Piano feutré »**.

⭐⭐ **Sa règle pour la nuance** :
> « Je ne veux pas forcément que l'attaque soit ff. Je veux surtout de la diversité. »

**La nuance n'est pas dictée par le contexte, c'est un choix d'interprète.**
➡️ Tirage au sort **pondéré** : une majorité de mf, des p et des ff pour donner de la vie.
```js
{id:'pianoV', nom:'Piano dynamique', groupe:'Piano', court:'Dynamique', gain:2.2,
 tirage:[['pianoV-mf', .56], ['pianoV-p', .22], ['pianoV-ff', .22]], …}
```
Le placage de départ peut être n'importe laquelle des trois, et un replaquage peut être plus doux
que lui **comme de même force**.
Champ `tirage` **à côté de `couches`**, qui reste pour la bascule par seuil. `coucheDe()` gère les deux.
✅ Vérifié : répartition tenue à 1 % près, et **0 accord mélangé**.

🔴🔴 **Le piano échantillonné était nommé une octave trop bas.** Ses fichiers suivent la convention
où **« do3 » est le do du milieu** ; mon calcul supposait do4. Toutes les notes sortaient une
octave au-dessus, et l'app choisissait le mauvais échantillon avant de le transposer.
Il l'a signalé : « ce n'est pas un Eb6 mais un Db6 que l'on entend ».
➡️ 54 fichiers renommés (+12) : l'étendue passe de 12-90 à **24-102**, soit do1 à fa♯7.

⚠️⚠️ **Méthode de vérification d'octave** : l'**autocorrélation est inutilisable** — elle double la
période sur un piano, dont les harmoniques paires sont fortes, et donne une fausse erreur d'octave.
Il faut mesurer l'**énergie aux fréquences exactes (Goertzel)** à f/2, f et 2f.
✅ Vérifié ensuite banque par banque : Rhodes, Wurlitzer, Elepian et contrebasse sont justes.

⚠️ **La coupe suit le registre** : ses graves sonnent 15 s, ses aigus moins d'une seconde. Une
durée unique aurait soit tronqué les basses, soit gonflé l'archive pour rien.
→ 9 s sous do3, 6 s jusqu'au do5, 3,5 s au-dessus. 90 Mo d'origine ramenés à 15 Mo.

### Rhodes Mark I (SF2)
Quatre variantes des mêmes 18 notes : Mark1-6dB (nu), Chorus, Sustain, BassBoost.
Il a choisi **les deux premières** : `rhodes` (« Nu ») et `rhodes-chorus` (« Chorus »).
BassBoost essayée puis **retirée** (il n'aimait pas son son), Sustain écartée.
Le **Rhodes Mark II est écarté** : « ne sert pas à grand-chose comparé au Mark I ».

⚠️ **Aucune couche de vélocité** dans cette banque : les deux plages déclarées partent toutes deux
de zéro, et les quatre variantes ont la même morsure une fois mesurée — ce sont des **traitements
du même enregistrement**, pas des attaques différentes. Donc **pas de drive** : jouer fort
n'augmente que le volume.
⚠️ Le pas d'échantillonnage n'est **pas régulier** (4 demi-tons dans le médium, 5 puis 4 dans
l'aigu), et elle n'échantillonne qu'une note sur quatre : jusqu'à 2 demi-tons de transposition,
ce qui s'entend sur un Rhodes.
⭐ **Correctif de qualité** : à distance égale, `voix()` prend l'échantillon du **dessus** —
descendre une note garde mieux son timbre que la monter. Plus que 12 notes sur 49 transposées vers
le haut, d'un demi-ton au maximum.

⚠️ **« Il y a du souffle sur le Rhodes chorus »** — mesuré, ce n'est **pas** du bruit. Le chorus a
même le plancher le plus **bas** de toutes les banques (−47 dB, contre −33 pour le Rhodes nu).
C'est la **modulation du chorus lui-même, à 2,1 Hz** (contre 0,3 Hz pour les autres banques, simple
décroissance). Elle s'entend comme un souffle quand 5 ou 6 voix la superposent en phases
différentes. **Inhérent à l'échantillon, rien à corriger** — sauf à retirer le timbre. ⏳ Décision
non prise.

### Wurlitzer 200 et Denon Elepian
Il garde le **Wurlitzer** (« top mais pas assez fort ») et l'**Elepian**.

⭐⭐ **L'Elepian est un timbre dynamique à couches** : la banque jouée change avec l'intensité
demandée. Le SF2 contient de vraies couches de vélocité (−32, −25, −15 et −6 dB, la dernière
doublant l'avant-dernière → 3 couches réelles) qui diffèrent en **morsure** et pas seulement en
volume.
```js
couches:[[.165,'elepian-fort'],[.105,'elepian-moyen'],[0,'elepian-doux']]
```
`voix()` choisit la couche **avant** d'appliquer le gain. Les trois gardent leur écart de niveau
d'origine (doux est 10 dB sous fort) : jouer plus fort ne fait donc pas que monter le volume, le
son **mord** davantage. **C'est le drive qui manquait au Rhodes.**

⚠️⚠️ **La couche vaut pour tout l'accord, jamais voix par voix** — un pianiste attaque ses touches
ensemble.
🔴 Défaut trouvé sur sa question : en Recon OP le renfort de basse et les ajustements de registre
faisaient basculer certaines voix, et un même accord mélangeait fort et moyen.
➡️ `sousUneCouche(timbre, vol, faire)` fixe la couche une fois puis la relâche ; appliqué aux
**trois** points de pose (accord de question, accompagnement Terrain/Practice, nappe de tonalité).
⚠️ **Piège de mesure** : une sonde qui **recalcule la règle** au lieu de lire `COUCHE_ACCORD`
continuait d'afficher le mélange après correction.
⚠️ Les couches ne sont **pas des timbres** (pas d'entrée dans `TIMBRES`) mais leurs fichiers
doivent être reconnus : `idsBanques()` les ajoute explicitement.

### Contrebasse — SF2 d'Iowa
**Pizzicato**, 44 notes chromatiques **do1 à sol4 (24-67)**, sans trou. Coupée à **3 secondes**
(son choix). Outil : `sf2_vers_wav.py`, réutilisable pour toute banque SF2.
⚠️ Ce sont des **pizzicato** : sous un accord tenu de 2 s en Recon OP ou Boussole, la note aura
beaucoup décru. Il faudrait un archet pour ces deux modes.
⚠️ **Licence** : échantillons de l'université d'Iowa, libres d'usage — important puisque le dépôt
GitHub est public.
🔴 La contrebasse partait de **MIDI 28**, qui est un **mi** : la basse sonnait une quarte au-dessus
de la fondamentale. Partir de **24** (un do).

---

## Chaîne audio

### 🔴🔴 Une sortie commune — `sortie()`
**Saturation générale** après avoir monté les gains : tout saturait, **y compris le Rhodes dont le
gain n'avait pas bougé**, ce qui l'a dérouté à juste titre.

**Cause** : chaque voix se branchait **directement sur la destination**, sans rien pour tenir le
niveau. La somme d'un accord de six voix, d'une basse et d'une batterie dépassait le maximum et le
navigateur écrêtait — ce qui salit **tous** les timbres, pas seulement celui qu'on a monté.

➡️ **Une sortie unique** : gain maître 0,72 → limiteur → destination. Tous les branchements
passent par là. Et les gains ont été **redescendus d'un tiers**, le limiteur ne devant servir que
de filet. Les rapports entre timbres sont conservés.

⚠️ **Leçon : régler un gain sans regarder la SOMME est une fausse bonne idée ; il faut un maître.**

### Le limiteur — régler pour qu'il dorme
Premier réglage : seuil −8, rapport 8, attaque 4 ms. Il travaillait **en permanence** et écrasait
les transitoires → « ça sonne synthétique ».
➡️ Réglé **haut et doux** : seuil **−2**, genou **14**, rapport **4**, attaque **12 ms**, retour
**300 ms**. Il ne rattrape plus que les vraies surcharges.
✅ Vérifié : un accord seul de 5 voix atteint au plus −9,8 dB sur tous les timbres, donc passe intact.

⚠️ **Leçon : tout traitement « de sécurité » qui agit en continu s'entend. Régler pour qu'il dorme.**

### Gains des timbres, réglés à son oreille
Le champ `gain` du timbre s'applique **au tirage**, jamais dans les fichiers — **rien n'est
normalisé** (sa règle). Il sert à toute banque gravée plus bas que les autres.
Ordres de grandeur après la mise en place de la sortie commune :
```
rhodes 0.95 · rhodes-chorus 1.3 · wurlitzer 1.95 · elepian 2.3
saxes-forte 1.3 · saxes-piano 1.9 · saxes-peche 1.55 · contrebasse 2.8
piano 1.9 · piano-doux 8.5 · pianoV 2.2
```
⚠️ Les gains se calculent sur l'**énergie (RMS)**, pas sur la crête.

### Enveloppe — ne pas remplacer la queue naturelle
🔴 « Les saxes sonnent synthétiques en fin de note » — il avait raison : l'enveloppe de la
**synthèse** était appliquée **aussi** aux échantillons, avec une descente exponentielle sur les
300 dernières ms. La queue naturelle du son était donc remplacée par une queue calculée.
➡️ Un échantillon a déjà sa propre extinction : on se contente d'ouvrir en 4 ms puis de relâcher
lentement (150 à 450 ms selon la durée), et la lecture n'est coupée que 600 ms après la fin.

### Durée de tenue — suivre le tampon
🔴 **Échantillons tronqués, deux fois.** Recon OP coupait à **1,9 s** des saxes de 2,7 s
(24 sur 24 tronqués), puis à **3,4 s** des claviers de 4 à 5 s (46 sur 49).
➡️ `voix()` étend la tenue à la **longueur réelle du tampon** (`buffer.duration`) chaque fois que
rien ne presse ; le 8ᵉ paramètre `tronquer` dit quand la coupe est voulue.

🔴 « Time stretch selon le tempo » : vérifié, **il n'y en a aucun** — `playbackRate` ne sert qu'à
transposer. Ce qu'il entendait venait de la **durée de tenue**, figée à 2,2 noires : sur une mesure
longue l'accord s'éteignait avant la suivante, sur une mesure courte il traînait.
➡️ La tenue suit désormais la mesure (× le nombre de mesures par accord).
✅ 120 bpm en 4/4 → 2,00 s · 7/4 → 3,50 s · 3/8 → 0,75 s.

### Étouffement des accords — `etoufferAccord`
Toute nouvelle attaque — changement d'accord **ou** replaquage — **coupe l'accord en cours**, avec
un fondu de **90 ms** pour éviter le clic. Sans quoi, avec des échantillons qui durent, on entend
une bouillie au bout de quelques mesures.
`VOIX_EN_COURS` suit les voix ; le 7ᵉ paramètre `tenir` de `voix()` dit lesquelles suivre.
⚠️ Cela ne concerne **que le Terrain et Practice** : dans Recon OP et Boussole l'accord est seul et
doit résonner tout son soûl (0 voix suivie, vérifié). Tout se tait aussi à l'arrêt.
Et sur sa demande, **« Suivant » coupe l'accord précédent** : `etoufferAccord` est appelé au début
de `jouer()` et de `jouerTonalite()`.

### Calage des attaques — sans aucun traitement
Le silence avant l'attaque variait de **39 à 181 ms** selon les fichiers (moyenne 102) : les voix
d'un accord ne sonnaient pas ensemble. Puis, mesuré autrement, le **corps** de ses notes commence
entre **57 et 185 ms** (dispersion 128 ms).

➡️ `corpsSon(buf)` repère le premier instant où le signal atteint **un dixième de sa propre
crête**, et la lecture **démarre plus tôt** : `start(quand − corps)`, pour que le corps tombe pile
sur le temps.
**Rien n'est coupé** : le souffle d'attaque sonne simplement **avant** le temps, ce que fait
exactement un souffleur. ✅ Dispersion ramenée à **0 ms**.
⚠️ Cela demande d'anticiper : la fenêtre du séquenceur est passée à **450 ms** et le départ de
`jouer` à **350 ms**.

⭐⭐ **Le calage ne vaut que pour le Terrain et Practice** — confirmé à l'écoute : dans Recon OP et
Boussole il produisait un **« pop » à l'attaque**, et l'exigence rythmique y est nulle. Ces deux
modes lisent le fichier à l'instant demandé, sans rien avancer (`avance = 0`, délai de départ
50 ms au lieu de 350).
✅ Vérifié par mode : avance 0 ms en Recon OP et Boussole, 100 ms en Terrain.

### Piège de mesure
`silencedetect` de ffmpeg renvoie **aussi** le silence **après** une note piquée : il faut vérifier
que `silence_start` vaut bien ~0 avant de lire `silence_end`, sinon on mesure la queue.

---

## Ce qu'il doit fournir pour un nouveau timbre

Une note **tous les 3 demi-tons** entre La2 et Sol♯5 (13 fichiers), tenues ~3 s, **attaque
comprise**, **sans reverb**, à volume comparable, une seule nuance pour commencer.
Le plus proche est transposé par `playbackRate`.
Wav pour le travail. (Les saxes gardent tous les demi-tons ; cordes, cuivres et bois seront
« aussi du léger, à voir ».)

**Stratégie convenue** : commencer par **un timbre seul**, valider la chaîne de bout en bout, puis
dérouler les autres sur le même moule. Un timbre sans banque retombe silencieusement sur la
synthèse, donc ils peuvent arriver un par un sans rien casser.

**Pour lui faire essayer des sons sans toucher au dépôt** : livrer un HTML d'essai (version marquée
« -essai ») plus un zip de fichiers à charger par le bouton « Charger des échantillons ». Il teste
sur son téléphone, on n'intègre qu'ensuite.
