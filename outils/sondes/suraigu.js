/* Le suraigu est une exception, pas un registre. Ce ne sont pas des zéros mais
   des PARTS, avec une marge : seule une dérive vers l'aigu déclenche. */
'use strict';
const {familleTimbre} = require('./_commun.js');

module.exports = {
  titre: 'Suraigu',
  mesurer({tous}){
    const part = (nom, famille, seuil, ref, marge) => {
      const l = tous.filter(a => familleTimbre(a.timbre) === famille);
      const f = l.filter(a => a.notes[a.notes.length - 1].midi > seuil);
      const p = 100 * f.length / l.length;
      return {nom, n: f.length, sur: l.length, fautes: f, mesure: p.toFixed(1) + ' %',
              attendu: `≈ ${ref} % (≤ ${ref + marge} %)`, etat: p > ref + marge ? 'faute' : 'ok'};
    };
    return [
      part('claviers au-dessus du do6 (84)', 'claviers', 84, 4, 2),
      part('saxes au-dessus du sol5 (79), leur plafond courant', 'saxes', 79, 15, 4),
    ];
  },
};
