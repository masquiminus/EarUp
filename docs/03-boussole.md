# Mode 2 « Boussole » — reconnaissance dans une tonalité

`cfg.app` vaut `'recon'` ou `'ctx'` et bascule `#reglagesRecon` / `#reglagesCtx`.
L'écran d'accueil présente les modes en cartes.

## Échelle de difficulté

| Niveau | Contenu |
|---|---|
| Débutant | triades de la gamme |
| Débutant + | tétrades |
| Confirmé | + substitutions sur les dominants |
| Confirmé + | + dominants secondaires, subs, emprunts |
| Professionnel | **chaîne continue et modulations** |
| Professionnel + | natures enrichies |

- **Mineur** : harmonique au Débutant, + mélodique au Confirmé, + naturel au Professionnel —
  le mineur fonctionnel d'abord, le modal en dernier. (Ordre corrigé après ma remarque : le
  mineur naturel n'a pas de V7.)
- Accords **isolés repartant de la tonique** jusqu'à Confirmé + ; **chaîne continue à partir de Pro**.
- Longueur : Débutant 15 · Confirmé 20 · **Pro = 10 cadences**. Le sélecteur
  Blitz/Officiel/Retraité/Ad lib est **masqué en Boussole**, il reste propre à Recon OP.
- Podiums entièrement séparés : `recon|<session>|<palier>` d'un côté, **`ctx2|<niveau>|<mode
  tonal>`** de l'autre.

### Barème — refait le 28/08
🔴 Il était faux depuis la mise en place de la grammaire : la difficulté se calculait sur
`poolCourant().length`, or **ce pool n'alimente plus les accords en Pro**. Pro et Pro +
rapportaient donc la même chose.

➡️ Elle se mesure désormais sur l'**espace de réponse** : `log2(12 notes × natures jouables)`,
plus 0,7 quand la chaîne est active (la tonalité voyage, il faut la suivre) et 0,3 en notation
par degrés.

✅ Progression obtenue : Débutant 13,4 · Débutant + 15,6 · Confirmé 23,9 · Confirmé + 28,1 ·
**Pro 48,3 · Pro + 55,3**. À Pro +, une réponse juste à 2 s vaut 8 843 points, une modulation
repérée 5 527, une annonce à tort −2 763.
⚠️ L'échelle ayant quadruplé, la clé de podium est passée de `ctx|` à **`ctx2|`** : les anciens
scores sont laissés de côté au lieu d'être mélangés. Ceux de Recon OP ne bougent pas.
⏳ **Le barème de Recon OP n'a jamais été recalibré.**

## Nomenclatures par degré — ses listes, implémentées telles quelles

**MAJEUR Confirmé** (16) : 1Δ7 · ♭2·7 · 2m7 · 3m7 · 4Δ7 · 5·7 · 5·7♭9 · 5·7♯9♭13 · 5·7♯11 ·
♭6·7 · 6m7 · ♭7·7 · 7ø · 7sus4 au IV, au V et au ♭VII.

**MAJEUR Confirmé +** : 1·7 · ♭2Δ7 ♭2·7♯11 ♭2°7 · 2·7 2ø · ♭3Δ7 ♭3°7 · 3·7 · 4m7 4Δ7♯11 4·7 ·
♯4°7 ♯4ø · 5·13♭9 5·7♯5 · ♭6Δ7 ♭6°7 · 6m6 6·7 · ♭7·13♭9 · 7·7.

**MINEUR Confirmé** (18) : 1mΔ7 · ♭2·7 · 2ø · 2m7 · ♭3Δ7♯5 · 4m7 · 4·7 · 5·7 · 5·7♭9 ·
5·7♯9♭13 · 5·7♯5 · 5·7sus4♭9 · ♭6Δ7 · ♭6·7 · 6ø · ♭7·7 · 7°7 · 7ø.

**MINEUR Confirmé +** : 1m6 1m6/9 1·7 · ♭2Δ7 ♭2·7♯11 ♭2°7 · 2·7♭9 2·7 2ø9 · ♭3Δ7♭5 · 3°7 ·
4m6 4m6/9 · ♯4°7 · 5·13♭9 · ♭6°Δ7 · 6·7 · ♭7·13♭9 · 7Δ7♯5.

Notes :
- Son « b6dim^7 » est bien un **°Δ7**.
- **Pas de 7sus4 simple en mineur**, c'est un choix : au V c'est le 7sus4♭9 phrygien.
- Le **♭III (♭IIIΔ7♯5)** figure en mineur Débutant + malgré sa rareté. Validé : « ce n'est qu'une
  triade augmentée, enrichie en maj7♯5 en Débutant + c'est typé donc facile à entendre. »
  **Question close.**
- **Sus** : Confirmé + = 7sus4, 7sus4♭9, 13sus4 ; **Pro ajoute 13sus4♭9**.
- **Cohérence à vérifier** : aucune nature de Confirmé + ne doit disparaître en Pro.
  Majeur 15 → 28 → 75 ; mineur 19 → 29 → 75.

### Combler le trou Confirmé + → Pro
Constat mesuré : Confirmé + a 21 natures, Pro + en a 75, et **Professionnel n'ajoutait aucun
accord** — il ne faisait qu'enchaîner en cadences.

Sa règle pour étoffer un niveau, à retenir :
> « Ce n'est pas la "difficulté" de l'accord qui est à prendre en compte mais son caractère
> exceptionnel ou suffisamment différent de ce qu'on connaît. On ajoute d'abord de nouveaux mots
> avant ce qui ressemble à un synonyme. »

D'où **Δ13♯11 sans Δ9♯11** : le second ressemblerait trop au Δ7♯11 déjà là.

Sa sélection ajoutée à Pro : triades nues **maj · min · ° · +** · majeurs enrichis
**6 · 6/9 · add9 · Δ13♯11** · **m9** · dominantes **13♯11 · 7♯9** · **13sus4♭9**.
(Il a confirmé que 9, 13 et m11 **y étaient déjà** — voir la leçon dans `docs/04-cadences.md`.)
✅ Pro passe de 29 à **39 natures entendues**, difficulté 44,1 → 48,3.

## Orthographe — trois règles durement acquises

1. **Aucune enharmonie savante** : ni C♭, F♭, B♯, E♯, ni double altération. Les douze toniques
   sont **C D♭ D E♭ E F F♯ G A♭ A B♭ B**, mineures comprises. ♭2 ♭3 ♭6 ♭7 en bémols, ♯4 en dièse,
   degrés naturels par la lettre de la gamme.
2. L'altération se lit sur le **préfixe du degré**, jamais sur ses tensions : `IVΔ7♯11` a une
   fondamentale naturelle.
3. Un degré naturel **ne peut pas venir d'une table fixe** (le 7 de D donnerait D♭) : lettre de
   la gamme, avec repli sur le nom usuel si elle produit un C♭ ou un double.

⚠️ `rangDegre()` doit reconnaître les chiffres **romains et arabes** — sinon les étiquettes du
premier geste tombent toutes dans le repli et masquent les deux erreurs précédentes.
✅ 3 576 fondamentales vérifiées, zéro nom savant.

## Règles anti-fuite — nommer, c'est donner la réponse

- La tonalité sonne **seule d'abord** (consigne « Écoute la tonalité… »), l'accord 2,9 s plus
  tard ; un `jetonQuestion` empêche un accord retardé d'arriver après un passage. Elle ne se joue
  qu'au **premier** accord de la session ; ensuite on la réentend par le bouton.
- Le bouton de repère fait entendre la tonalité **courante** — après une modulation, c'est la
  nouvelle. Il accepte que ce bouton révèle le changement : c'est le moyen légitime de vérifier.
- **Le bandeau reste muet pendant une session.** Il n'affiche la tonalité qu'à la prévisualisation
  depuis les réglages.
- **Grille du premier geste figée** aux douze notes chromatiques depuis Do (3 rangées de 4,
  enharmonie en petit) : rangée par pool, elle changeait après une modulation et la divulguait.
- **En Pro, le feuillet ne donne que le chiffrage absolu** (« Dm6 ») — annoncer le degré ou la
  tonalité vendrait la mèche. Aux niveaux inférieurs il reste complet.

## Interface

- **Réponse en deux gestes à partir de Confirmé** (note puis nature) ; au-delà de 12 natures, le
  second geste passe par les **familles**. Au retour, la bonne note et la bonne famille se rouvrent.
- Bouton **« Langue au chat »** : donne la réponse quand on ne sait pas. Verdict « Passé », compte
  dans les posées mais pas dans les justes, **aucune confusion enregistrée**, compteur à part dans
  le bilan. Il a sa propre banque de sons.
- Bouton **« Ça module ? »**, présent à **chaque** question en Pro — s'il n'apparaissait qu'aux
  vraies modulations, sa présence donnerait la réponse. Il ouvre les 12 toniques.
  ⭐⭐ **Une modulation ne s'entend pas à son arrivée** : « un Fm après un Cm peut n'être que le
  iv ». La déclaration se juge donc sur la **tonalité courante**, pas sur l'accord pivot. Est
  juste toute annonce qui nomme le ton courant **et** diffère de la dernière annonce validée
  (`etatPro.tonAnnoncee`). Réannoncer le même ton ne rapporte ni ne coûte rien.
  Barème : bonus `100 × difficulté`, malus `50 × difficulté` si on annonce à tort — sans quoi il
  suffirait d'annoncer à chaque question. Le jugement est **indépendant** de la réponse sur l'accord.

## Mécanique

- `imposeAccord = {id, fondPc}` force nature et fondamentale dans `fabriquerAccord` : tout le
  moteur de voicings, timbres et contrebasse de Recon OP est réutilisé tel quel.
  **En Boussole la position reste fondamentale** — c'est la basse qui donne le degré.
- `etatPro` porte la tonalité **courante** ; celle des réglages (`ctx2`) n'est jamais modifiée,
  donc ni les réglages ni les podiums ne bougent sous ses pieds.
  ⚠️ `jouerTonalite()` prend une tonalité en paramètre optionnel : sans lui, la prévisualisation
  jouait toujours celle du jeu.
- ⚠️ **Le pool des réponses et la source des accords sont deux chemins distincts.** Toute
  évolution de l'un doit être vérifiée contre l'autre.

## 🔴🔴 La grande vérification des basses (03/09) — à ne jamais régresser

Point de départ, signalé par lui : un **G7sus4♭9 posé sur un fa**, où l'oreille entend un
**Fm6/9** (mêmes cinq notes : F A♭ C D G). Sa consigne : « vérifie bien que jamais une basse
n'est pas la note la plus grave, sinon la reconnaissance sera impossible ».

Mesuré sur **5 280 accords** (14 timbres × 6 niveaux × avec et sans contrebasse) : jusqu'à
**45 % de basses fautives** selon le timbre. **Cinq causes distinctes**, toutes corrigées :

1. Mon bloc puisant dans ses voicings filtrait les renversements sur `cfg.renversements`, le
   réglage de **Recon OP**, sans voir qu'on est en Boussole → `(imposeAccord || !cfg.renversements)`.
   ⚠️ 203 de ses voicings ont une basse autre que la fondamentale (ses renversements de triades) :
   légitimes en Recon OP, à écarter en Boussole.
2. 🔴 **`accordGuitare` ignorait totalement la fondamentale imposée** : il tirait un accord de la
   bonne nature sur une note au hasard. La question n'avait alors aucune réponse juste —
   **95 % de fautes**.
3. Les cuivres de big band employaient la triade-sur-basse et des renversements → écartés en
   Boussole.
4. `respecterPupitres` fait remonter la voix la plus grave → `garderBasse(notes, fondPc)` la
   redescend, appliqué sur les **trois** chemins qui répartissent les voix.
5. 🔴 **Un `if` sans accolades** dans le bloc de big band : les quatre lignes de repli
   s'exécutaient à **chaque** tirage, l'accord était systématiquement reconstruit et la
   contrebasse perdue.

Plus : la contrebasse est redescendue si une voix passe sous elle, et le comping de trombones
garde sa fondamentale en Boussole sans contrebasse.

⭐ **Garde-fou final dans `questionContexte`** : si la note la plus grave n'est pas la
fondamentale, le tirage est retiré (12 essais). Il couvre tous les chemins, **y compris ceux
qu'on ajoutera**.

✅ **0 basse fautive sur 5 280 accords**, tous timbres et tous niveaux.

## Autres pièges rencontrés

- `S.stat` construit depuis la palette de Recon OP (absent pour les natures du pool).
- `let motMod` déclaré **après** les branches qui l'affichent (zone morte temporelle).
