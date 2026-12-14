/* Un accord, UNE attaque : jamais deux nuances mélangées entre ses voix. On lit
   les fichiers réellement envoyés à la sortie, pas `COUCHE_ACCORD`. */
'use strict';
const {strict, info} = require('./_commun.js');

// saxalto-forte et saxbary-forte sont la même nuance : seul l'instrument change
const nuance = b => b.startsWith('sax') ? b.split('-')[1] : b;
const nuances = a => new Set(a.notes.filter(n => n.banque && n.banque !== 'contrebasse').map(n => nuance(n.banque)));

module.exports = {
  titre: 'Nuances non mélangées',
  mesurer({tous}){
    const ech = tous.filter(a => nuances(a).size);
    const dyn = ech.filter(a => a.timbre === 'pianoV');
    const parts = {};
    dyn.forEach(a => nuances(a).forEach(b => { parts[b] = (parts[b] || 0) + 1; }));
    return [
      strict('accords mêlant deux nuances', ech.filter(a => nuances(a).size > 1), ech.length),
      info('piano dynamique', Object.entries(parts).sort((a, b) => b[1] - a[1])
        .map(([b, n]) => `${b.split('-')[1]} ${Math.round(100 * n / dyn.length)} %`).join(' · ')),
    ];
  },
};
