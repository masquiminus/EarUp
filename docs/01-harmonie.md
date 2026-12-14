# Harmonie — natures, familles, ambiguïtés

## La table des natures

**75 natures** dans `QUALITES`, réparties en **6 familles de réponse** (`FAMILLES`) :
Maj · min · 7 · Sus · Autre · Dim.

La table `FAMILLES` contient des **lignes explicites** (`lignes: [[...],[...]]`) : c'est le seul
endroit où se règle la disposition, et cet ordre sert partout — grille plate, sous-liste,
pastilles de réglages — via `ORDRE` / `parOrdre`.

Décisions à ne pas réinterroger :
- Le **+ (triade augmentée) est dans la famille 7**, pas dans Maj : « souci de rôle classique en
  harmonie ». C'est un point de vue de fonction, pas de construction.
- La 6ᵉ famille **« Autre »** a été créée sur sa demande, malgré mon objection (un Δ7♯9 sonne
  majeur, et les familles sont un chemin de réponse). Objection posée une fois, décision respectée.

**Réponse par catégories seulement quand l'écran est saturé** (`SEUIL_FAMILLES = 12`) : les
niveaux composent la session, les familles servent à répondre.

## Convention des tensions implicites

À respecter pour toute nature future. `conv.py` auditait toute la table contre cette règle.

- « 6 » n'inclut rien au-dessus.
- **Majeur et dominante** : 9 inclut 7 ; 13 inclut 9 et 7 (pas la 11, note à éviter).
- **Mineur** : 9 inclut 7 ; 11 inclut 9 et 7 ; 13 inclut 11, 9 et 7.
- **Exception** : une tension **altérée** ne tire rien avec elle.
- Pour une tension naturelle seule : la préfixer de « add », ou la ramener à la première
  octave (13 → 6).

## Ambiguïtés — le contrôle le plus important

🔴 Comparer les accords « mêmes notes sur la même fondamentale » **ne suffit pas**. Il faut la
**signature invariante par transposition ET par renversement** : le cycle des écarts entre notes
consécutives, ramené à sa plus petite rotation. C'est ainsi qu'on voit que maj6 = m7,
sus4 = sus2, ø = m6, Δ7 = m♭6…

**15 à 16 groupes** indiscernables sous renversement, et leur composition **change à chaque
correction d'intervalles** : toujours relancer le contrôle complet après avoir touché la table.
Trois accords sont symétriques (tous leurs renversements sonnent pareil) : **+ · °7 · 7♯11**.

### La réponse retenue — ni retrait, ni simple avertissement
1. `protegeAmbigus` : les natures imitées par **une autre de la liste en cours** restent en
   position fondamentale ; les autres se renversent normalement. La protection est donc
   **contextuelle**.
2. La **contrebasse énonçant la fondamentale** lève l'ambiguïté sans sacrifier les renversements.
3. Un avertissement liste les groupes concernés.

✅ Mesuré : avec une liste entièrement ambiguë, **15 113 questions sans réponse possible sans
protection, 0 avec**.

## Quelle quinte garde-t-on — ses trois familles

- **Majeur 7** → la quinte reste, même sous un ♯11 (« ça leur donne une couleur différente »).
- **Dominante** → quinte dehors dès qu'il y a des tensions (« ce sont les tensions qui comptent,
  pas les consonances »).
- **Sus** → la quinte est l'un des deux piliers de l'accord, qui n'a pas de tierce.
  ⚠️ Mais il **n'a jamais dit** qu'un sus ne s'en séparait jamais : « notamment 13sus4 qui n'a
  pas besoin de la quinte ». Ne pas remettre ce drapeau.

**Sa règle généralisée** : dès qu'une tension peut se lire comme une **quinte altérée**
(♯11 → ♭5, ♭13 → ♯5), la quinte juste **n'est pas sacrifiable** — sinon Cm7♭6 sans sol devient
un La♭ majeur renversé, et m7♯11 devient un ø.

**Sa règle de réduction** : en général on sacrifie la **quinte** ; sur les accords chargés où une
tension se lit comme une quinte altérée, c'est la **septième** qu'on sacrifie, pour garder la
couleur annoncée. Son exemple : m9♯11 → 1 ♭3 5 9 ♯11.

⚠️ `7♭13` est impossible à ajouter : mêmes notes que 7♯5. L'orthographe distingue, l'oreille non.

## Sa décision sur la quinte (28/08) — tranchée

> « Les voicings sans la quinte ne changent pas le nom du voicing. Ici la quinte a pu être enlevée
> pour créer de la diversité. Il n'est pas nécessaire de créer une nature "sans quinte". »

Conséquences :
- **Aucune scission de nature.** Ses blocs nommés « sans 5te » dans ses fichiers sont un simple
  libellé, à retirer à la lecture.
- Le garde-fou de l'app exige seulement que les notes **appartiennent** à l'accord, la quinte
  juste étant admise même quand la table ne l'énumère pas — **sauf quinte altérée**, décidée sur
  le **symbole** (`/[♯♭]5/`) et non sur une classe de hauteur : un ♯11 n'est pas une quinte altérée.
- ✅ Après alignement : 0 note étrangère sur les 2 607 voicings de l'époque.

## Les 15 familles du mode personnalisé (Terrain)

Plus larges que les familles de réponse, elles couvrent les 75 natures sans orpheline ni doublon :

Maj (12) · Maj ♭6 (3) · Maj ♯5 (4) · Maj sus (5) · min (5) · **min ♯11 (4)** · min 6 (3, dont le
**m13**) · min Δ7 (3) · min ♭6 (4) · 7 naturels (6) · 7 altérés (9) · Sus (8) ·
Sus phrygiens (3) · Dim (3) · Demi-dim (3).

- Les **min ♯11 ont leur catégorie à eux** : « leur spécificité est la tension en plus, donc ils
  restent chez eux. »
- Le **m13 est rangé dans min 6**, sur sa correction explicite.
- ⚠️ Maj ♭6, min ♭6 et le rangement du Δ7♯9 avec les Maj ♯5 sont **mon** ajout, à lui confirmer.

Sa définition des regroupements : « Maj voudra dire n'importe quel maj/maj7/maj7♯11/etc., sauf
les très particuliers comme maj7♯5, ♯5♯9 et les maj7sus. »

## Sessions, score, réglages

- **Ses quatre formats de session**, ses noms à garder : **Blitz** 10 ·
  **Officiel de l'équipe de France** 30 · **Mode retraité** 100 · **Ad lib** sans fin.
  Top 10 par format **et** par palier de natures (≤6 / 7-15 / 16-30 / >30).
- Saisie du nom par **formulaire maison**, pas `prompt()` — qui passe mal sur mobile.
- **Difficulté = (log2 N)² / 2.** Le score était en `log2(N)` : c'était la **cause** du problème,
  pas le remède — avec log2, la liste la plus payante était 16 natures, et 63 rapportait moins
  que 8. Un plafond n'y changeait rien.
  ⚠️ Aucune formule ne rend comparables 4 et 63 natures : le **palier** tranche au lieu de maquiller.
- **Franchise de 1,2 s** en mode deux gestes (la réponse en deux temps coûte du temps, or la
  vitesse compte). L'app mesure le temps du second geste et affiche sa médiane dans le bilan,
  pour recalibrer la constante sur ses vrais chiffres.
- Réglages et scores passent par **un seul point d'accès** (`lireScores` / `ecrireScores`) :
  localStorage sous try/catch + repli mémoire, plus export/import JSON.
  ➡️ Si on passe un jour à Tauri, remplacer ces deux fonctions par un appel Rust, rien d'autre.
  ⚠️ En `file://` l'enregistrement échoue, et l'app **le dit** au lieu de faire semblant.
- **Basse = palette de 13 choix** (Libre, ou l'une des 12 notes), plus les interrupteurs
  « basse renforcée » (×1,35) et « basse à la contrebasse ».
- Cliquer un accord dans les réglages le fait **entendre**. **Banc d'écoute** : le même accord
  enchaîné sur tous les timbres, ou toutes les positions d'un timbre.
- Bouton **« Réécouter »** à côté de « Suivant » une fois le résultat affiché.
- **L'humour viendra de lui**, surtout par les sons juste/faux. Ne pas en rajouter textuellement
  sans qu'il le demande.
