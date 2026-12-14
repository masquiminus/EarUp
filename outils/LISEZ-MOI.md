# `outils\` — le banc d'essai

Il ne touche jamais à `index.html` : il le fait tourner hors navigateur et note ce qui se passe.
Il demande Node, rien d'autre. Rien à installer.

## La commande

```
npm.cmd run verif
```

Une douzaine de secondes. À lancer **avant chaque livraison**.

| Signe | Sens |
|---|---|
| `✓` | tenu |
| `✗` | **cassé** — trois exemples d'accords sont donnés, à retrouver à l'oreille |
| `~` | la 5.9 ne tenait déjà pas cette règle ici, et ce n'est **pas pire** qu'avant |
| `·` | une mesure, pour information |

`npm.cmd run verif -- --detail` donne tous les accords signalés, y compris les `~`.
`npm.cmd run verif -- --graine 7` joue un autre tirage (la graine 1 sert de référence).

⚠️ **Si un chiffre ne tombe pas juste, soupçonner la sonde avant l'app.** Et si l'oreille de Max
contredit une sonde, c'est la sonde qu'on revoit.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `banc.js` | le DOM et l'audio simulés ; rejoue toute l'initialisation de la page |
| `recolte.js` | joue ~14 500 accords par les boutons, et relève les notes **arrivées à la sortie audio** |
| `controles.js` | 14 contrôles d'interface et de cohérence |
| `sondes/` | une sonde par règle musicale |
| `verif.js` | lance tout |

`banc.js` garde tous les pièges de `CLAUDE.md` § 5 : `appendChild` déplace, `localStorage` existe,
l'horloge audio avance (`page._t`, `page.avancer(secondes)`), `addEventListener` n'est pas émulé mais
**signalé**. Les minuteries suivent l'horloge simulée : un `setInterval` oublié ne retient plus le
banc, il est dénoncé par le contrôle du Terrain.

Pour fouiller à la main :
```js
const {ouvrir} = require('./outils/banc.js');
const p = await ouvrir({servie: true}).charger();   // servie : avec les échantillons
p.appuyer('allerRecon'); p.appuyer('btnDemarrer');
p.sonne().notes;                                    // ce qui sonne : midi, banque, instant, volume
p.lire('S.question');                               // n'importe quelle variable de l'app
```

## Ce que mesure chaque sonde, et le chiffre attendu

Relevé sur la **5.9**, graine 1 : 10 894 accords en Boussole, 3 600 en Recon OP.

| Sonde | Attendu |
|---|---|
| **basses-boussole** — la note la plus grave est la fondamentale | **0** faute |
| **natures-reponses** — la bonne réponse est sur les boutons et elle est acceptée | **0** |
| — aucune note étrangère à l'accord annoncé | **0** |
| — le feuillet montre ce qui a sonné | **0** écart |
| — les 75 natures s'entendent en Recon OP | **0** manquante |
| **nuances** — jamais deux nuances dans un accord | **0** |
| **neuviemes-mineures** — claviers et guitares | **0** |
| — sections : saxes 28 · cordes 31 · cuivres 17 · trombones 23 · trompettes 24 · bois 8 | `~` |
| **regle-du-grave** — claviers | **0** |
| — sections : saxes 1 · cordes 57 · cuivres 67 · trombones 271 · trompettes 1 · bois 5 | `~` |
| **suraigu** — claviers au-dessus du do6 | ≈ 4 %, 6 % au plus |
| — saxes au-dessus du sol5 | ≈ 15 %, 19 % au plus |

Pour les `~`, la sonde ne crie que si le chiffre dépasse sa référence de trois écarts-types : le
hasard seul ne suffit pas, une régression si. Le jour où l'app est corrigée, passer la ligne en
`strict` dans la sonde.

### D'où viennent les `~`
- **Neuvièmes mineures** : `respecterPupitres` déplace une voix d'octave *après* que l'accord a été
  choisi, et rien ne recontrôle ensuite.
- **Grave des trombones** (un accord sur trois) : leur écriture sort de `fabriquerAccord` avant la
  mécanique commune et ne passe jamais par la règle du grave. Ex. E° : `E2 G2 B♭2 B♭3`.
- **Grave des cordes, cuivres, bois, saxes** : la répartition par pupitres resserre après coup.

### Ce qui n'est pas compté comme une faute
- Les neuvièmes mineures **écrites par Max** : 28 de ses 2 861 voicings en contiennent une
  (`C3 G3 E4 A♭4` pour maj♭6). Ils font loi.
- Le grave des **guitares** : les positions viennent du manche.

### Ce que les sondes ne couvrent pas
- Les accords du **Terrain** et de **Practice** : `jouerAccordJam` a son propre chemin. Seuls le
  séquenceur, la grille et les réglages y sont contrôlés.
- Le **son** lui-même. Les fichiers ne sont pas décodés : on sait quel échantillon joue, à quelle
  hauteur et avec quel volume, pas ce qu'il donne à l'oreille.

## Deux chiffres des docs à relire

- **Difficulté de Boussole** : la table de `docs/00-ETAT.md` mélange deux réglages. Pro = 48,3 est
  relevé en réponses par **degrés**, les cinq autres par **notes**. En majeur :
  | | Débutant | Débutant + | Confirmé | Confirmé + | Pro | Pro + |
  |---|---|---|---|---|---|---|
  | notes | 13,4 | 15,6 | 23,9 | 28,1 | **45,4** | 55,3 |
  | degrés | 15,0 | 17,3 | 26,0 | 30,4 | **48,3** | 58,5 |
- **Suraigu des saxes** : `docs/02-voicings.md` annonce 11 % au-dessus du **fa5** ; on mesure environ
  25 %. Au-dessus du **sol5**, le plafond de l'app, on trouve les 15 % voulus.

## Ce que le banc a montré pour le chantier 1

Mesuré en Recon OP : presque tous les accords viennent maintenant des voicings de Max, et ce chemin
contourne l'ancien moteur. Conséquences audibles :
- **« Voicings en quartes »** ne change plus rien : 0 accord différent sur 7 200, coché ou décoché.
- **« Renversements »** ne renverse plus que les **triades** aux claviers : 47 % d'entre elles, mais
  0 sur 866 accords de quatre sons et plus. La guitare, elle, renverse toujours.
- Et pourtant `bits()` **paie déjà** les renversements et la basse libre, +0,5 chacun, contrairement à
  ce que dit `docs/08-bareme-recon-op.md`.

## Le banc a été éprouvé

24 pannes ont été réintroduites une à une dans une copie — classe `actif` au lieu de `on`,
identifiant manquant, guitare ignorant la fondamentale, couche tirée voix par voix, clé de stockage
renommée, mesure avancée sur le premier temps… — et **les 24 sont attrapées**. Un contrôle ajouté
doit passer la même épreuve : casser l'app exprès dans une copie, et vérifier qu'il crie.
