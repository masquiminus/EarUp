# `sources\` — ce que Max a écrit à la main

⭐ **Le seul matériau du projet qui ne se reproduit pas.** La table `VOICINGS_MAX` de `index.html`
en est **dérivée**, jamais l'inverse : si elle est perdue, elle se régénère depuis ces fichiers par
`outils/table_max.py`. Si ces fichiers sont perdus, rien ne les remplace.

## `voicings\` — les inventaires par nature

| Fichier | Contenu |
|---|---|
| `triades_7_natures_COMPLETES_TESSITURE.txt` | les triades, renversements inclus |
| `etape_2_tetrades_TESSITURE_CORRIGEE_V2.txt` | les tétrades |
| `VOICINGS_VALIDES_TESSITURE_EXHAUSTIVE_2026-08-28.txt` | **le fichier exhaustif** — 2 605 voicings, 73 natures. Remplace tous les précédents. |
| `VOICINGS_5_SONS_28_NATURES_VALIDES_MANUELLEMENT_2026-08-28.txt` | 202 voicings à 5 sons validés un par un, fusionnés avec l'exhaustif |

### `voicings\perimes\`
`voicings_5_sons_34_natures_DROPS_TESSITURE_CORRECT.txt` — **jugé faux par Max et remplacé** par
le fichier « 28 natures validés manuellement ». Gardé pour l'historique, **à ne jamais relire dans
la table**.

## `reductions-sax\`
`SECTION_DE_SAXS_REDUCTIONS_5_VOIX_2026-08-30-1.txt` — 353 voicings, 24 natures : les accords de
6 et 7 sons ramenés à ce que les cinq sièges de la section peuvent tenir.
Deux jeux par nature, séparés par une barre verticale : **option 1** section autonome, fondamentale
incluse ; **option 2** contrebasse + cinq saxes.
Relu par `outils/integrer_sax.py` et `outils/lire_sax.py` → table `VOICINGS_SAX`, clé `id` ou `id|cb`.

## Conventions de lecture

Elles sont détaillées dans `docs/02-voicings.md`, § « Pièges de lecture de ses fichiers » — chacun
a coûté un bug. L'essentiel :

- **C3 = MIDI 48** (do du milieu).
- **Octaves implicites** : le premier do est toujours un C3 ; quand l'octave manque ensuite, on
  prend la plus proche note **supérieure** à la précédente. `C G D A E` → C3 G3 D4 A4 E5.
- Écriture ASCII : `#` → ♯, `b` → ♭ devant un chiffre.
- Titres : retirer le numéro d'ordre (`### 01 — 9`) et les suffixes (« — 6 sons », « sans 5te »).
  ⚠️ **Couper le suffixe AVANT le numéro**, sinon « 13 — 6 sons » perd son 13.
- **`6/9` ne se coupe pas au slash** ; seul « A / B » avec espaces sépare deux écritures.
- Un titre peut contenir des espaces (« Δ9#11 / Maj9#11 ») : sans les accepter, les notes glissent
  sur la nature précédente et **tout le reste du fichier se décale**.

⚠️ Les blocs nommés « sans 5te » **ne sont pas des natures distinctes** : retirer la quinte ne
change pas le nom de l'accord. C'est un libellé de bloc, à retirer à la lecture.

## Ce qui manque encore ici

Rien pour les voicings : les **75 natures sont couvertes** (2 861 voicings en table).
Les deux dernières, `sus4add10` et `7sus4add10`, ont été validées sur des formes proposées plutôt
qu'écrites par lui — il n'en a écarté qu'une, `C3 G3 E4 F4`.
