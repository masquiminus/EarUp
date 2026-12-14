# État du projet au 01/12/2026

## Version en place

```
index.html   VERSION_APP = '5.9'
sw.js        VERSION     = 'earup-v51'
```

Dépôt : `masquiminus/EarUp` → https://masquiminus.github.io/EarUp/

Contenu du dépôt :
```
index.html                  l'application entière
sw.js                       service worker
manifest.webmanifest
icone.svg
sons/
  instruments.json          liste des fichiers d'échantillons à charger
  saxes/                    312 fichiers (9 banques)
  claviers/                 214 fichiers
  basses/                   44 fichiers (contrebasse)
  index.json                sons de retour : {"juste":[…],"faux":[…],"passe":[…]}
```

## Chiffres clés

| | |
|---|---|
| Natures d'accords | **75**, réparties en 6 familles de réponse |
| Voicings en table | **2 861**, couvrant les 75 natures |
| Réductions à 5 voix pour la section de saxes | 353 voicings, 24 natures |
| Timbres | synthé · 3 pianos · 2 Rhodes · Wurlitzer · Elepian · 2 guitares · cordes · cuivres · bois · 3 nuances de saxes · trombones · trompettes · contrebasse |
| Échantillons | 570 fichiers (saxes, claviers, contrebasse) |
| Difficulté par niveau de Boussole | Débutant 13,4 · Débutant + 15,6 · Confirmé 23,9 · Confirmé + 28,1 · Pro 48,3 · Pro + 55,3 |

## Dernière livraison (5.9) — l'égrené

Sur les claviers, l'accord n'est de temps en temps pas plaqué mais **roulé de bas en haut, très
vite** — pas un arpège, une manière de poser la main.

```js
const CLAVIERS_EGRENES = ['piano','pianoV','piano-doux','piano-feutre',
                          'rhodes','rhodes-chorus','wurlitzer','elepian'];
const PART_EGRENE = .28;
function ecartEgrene(timbreId){
  if(!CLAVIERS_EGRENES.includes(timbreId)) return 0;
  if(Math.random() >= PART_EGRENE) return 0;
  return .012 + Math.random() * .018;   // 12 à 30 ms entre voix
}
```

Mesuré : piano dynamique 24 % · Rhodes 34 % · saxes et trombones 0 %. Étalement maximal 89 ms
sur 5 notes. Les sections en sont exclues : une section attaque ensemble par définition.
**Deux chiffres à ajuster si ça ne lui plaît pas à l'oreille : `PART_EGRENE` et les bornes de
`ecartEgrene`.**

Il n'avait pas encore réagi à cette version au moment où le chantier s'est arrêté.
Il avait annoncé : « Je remonterai les bugs au prochain banc. »

---

## Chantiers ouverts

### Attendent des fichiers de sa part
- **Kits de batterie** (kick, snare, HH, ride, shaker). Tout est encore en **synthèse** —
  bruit filtré, sinus descendant. Il compte proposer des kits.
- **Sons de trombones et de trompettes.** Tant qu'ils n'existent pas, deux décisions restent en
  suspens : forcer la contrebasse sur les accords à 5 sons et plus pour les cuivres, et/ou
  grouper trombones + trompettes en une seule section.
- **Autres vélocités de piano.** Les trois en place (p, mf, ff) viennent de `PianoMultiVel.zip`.
  Quand il en fournira d'autres, le réglage d'ensemble des seuils sera à refaire.
- Il annonce aussi des **samples au sustain plus long** pour le Rhodes.

### À faire, décisions prises
- **Barème de Recon OP jamais recalibré.** Celui de Boussole l'a été (le 28/08) ; Recon OP garde
  l'ancien calcul. Sa clé de podium est restée `recon|…`, celle de Boussole est passée à `ctx2|…`.
- **Sauvegarde de préréglages nommés** pour le Terrain. Les claves se gardent déjà
  (`CLAVES_GARDEES`), le reste des réglages non.
- **Importateur de groove** : charger un fichier rythmique. Demandera d'analyser le tempo ou
  d'étirer le temps pour que les accords tombent juste.
- En Terrain : le **tempo ne s'applique qu'au relancement**, et il n'y a **pas de moyen de
  reculer ou d'avancer dans la grille**.

### Questions ouvertes
- **Rhodes chorus** : il entend « du souffle ». Mesuré, ce n'est pas du bruit — c'est la
  modulation du chorus lui-même, à 2,1 Hz, qui s'entend comme un souffle quand 5 ou 6 voix la
  superposent en phases différentes. **Inhérent à l'échantillon** : soit on garde, soit on retire
  le timbre. Décision non prise.
- Le **trou entre Confirmé + et Pro +** a été partiellement comblé (Pro passe de 29 à 39 natures
  entendues) ; il reste à juger à l'écoute.
- Son idée qu'un **Δ7♯9 puisse être traité en dominante secondaire** : le rôle dépendrait de la
  position dans la séquence, pas seulement du couple degré × famille. « Une réflexion à part. »
- Le **maj♭5** [0,4,6] est provisoire — « je ne pense pas qu'il y sera au final ».
- Empaquetage : l'**APK Tauri** reste possible pour la distribution hors ligne. iOS demande un
  compte Apple à 99 $/an. Il avait demandé ce qu'est le SDK Android ; expliqué, décision non prise.
