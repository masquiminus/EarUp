# Livraison — PWA, service worker, GitHub Pages

## Pourquoi une PWA

Sa question de départ : « Je ne me vois pas charger les sons à chaque fois que j'allume l'app, et
idem si je veux la faire tester à des gens. »

Réponse retenue : **PWA sur GitHub Pages**. Un lien, installable sur l'écran d'accueil, sons mis
en cache une fois pour toutes, hors ligne ensuite, mises à jour automatiques, **ni compte
développeur ni signature**.

- **iOS** : la PWA s'installe aussi (Safari → « Sur l'écran d'accueil »), mais sans bannière
  d'invite, avec un cache plus limité et susceptible d'être purgé après quelques semaines
  d'inactivité.
- L'**APK Tauri** reste possible plus tard pour la distribution hors ligne. iOS demande un compte
  Apple à 99 $/an.

## Contenu du dépôt

```
index.html                  l'application entière (~350 Ko)
sw.js                       service worker
manifest.webmanifest
icone.svg
LISEZ-MOI.md
sons/
  instruments.json
  index.json                sons de retour
  saxes/  claviers/  basses/  …
```

## Les deux stratégies de cache du service worker

| | |
|---|---|
| **les SONS** | servis **depuis le cache sans interroger le réseau** — ils ne changent jamais et pèsent lourd |
| **le CODE** | cherché **en ligne**, le cache ne servant que de filet |

## 🔴 Le seul vrai piège

**Incrémenter `VERSION` dans `sw.js` à chaque livraison.**
Sinon les testeurs restent bloqués sur l'ancienne version.

État actuel :
```js
// index.html
VERSION_APP = '5.9'
// sw.js
const VERSION = 'earup-v51'
```
Les deux montent ensemble. `VERSION_APP` s'affiche en bas des réglages, pour savoir ce que
quelqu'un a sous les yeux.

Un **bandeau** prévient qu'une mise à jour s'appliquera à la prochaine ouverture — **jamais
pendant une session**.

## Procédure de livraison

1. Faire la modification dans `index.html`.
   **Asserter chaque substitution de texte avant de l'appliquer** (voir CLAUDE.md § 2).
   Une modification qui touche logique **et** interface s'écrit en **une seule opération**.
2. Faire tourner `banc.js` : contrôles d'initialisation, identifiants manquants, classes sans
   style, orphelins de familles, convention des tensions, natures jouées absentes des réponses.
3. Faire tourner les sondes de régression musicale : basses en Boussole, neuvièmes mineures,
   règle du grave, suraigu, nuances non mélangées.
4. **Vérifier la présence effective des marqueurs dans le fichier** (un `grep` sur ce qu'on
   vient d'écrire).
5. Incrémenter `VERSION_APP` et `VERSION`.
6. Livrer **`index.html` + `sw.js`** seulement. Les sons ne changent presque jamais.
7. Dire en une ligne ce qui change et ce qui a été mesuré. Il écoute, et il remonte.

## Note historique

L'app s'appelait **« Oreille »** jusqu'au 28/08/2026, et son fichier `oreille-accords.html`.
Le nom EarUp a été appliqué au bandeau, au titre de la page, au manifeste, au fichier d'export des
scores et à la clé du service worker.
⚠️⚠️ **Les clés de stockage sont restées `oreille.scores.v3` et `oreille.cfg.v1`.** Les renommer
effacerait ses scores et tous ses réglages.
