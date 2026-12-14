/* Sa règle, dictée le 03/09 : dans l'octave 1 l'intervalle le plus petit est la
   quinte ; dans l'octave 2 la quarte, triton exclu ; au-dessus, jusqu'à F♯3, la
   tierce majeure. Elle est RÉÉCRITE ici exprès, au lieu d'appeler
   `graveAcceptable` : sinon, l'assouplir dans l'app assouplirait aussi la sonde. */
'use strict';
const {strict, connu, info, familleTimbre} = require('./_commun.js');

const minimum = bas => bas < 36 ? 7 : bas < 48 ? 5 : bas < 55 ? 4 : 0;
const serre = (bas, haut) => haut - bas < minimum(bas) || (haut - bas === 6 && bas < 48);
const enFaute = a => a.notes.some((n, i) => a.notes[i + 1] && serre(n.midi, a.notes[i + 1].midi));

/* Niveau mesuré sur la 5.9, graine 1. Trombones : leur écriture sort avant la
   mécanique commune et ne passe jamais par la règle du grave. Cordes, cuivres,
   bois, saxes : la répartition par pupitres resserre après coup. */
const REFERENCES = {saxes: 1, cordes: 57, cuivres: 67, trombones: 271, trompettes: 1, bois: 5};

module.exports = {
  titre: 'Règle du grave',
  mesurer({tous}){
    const lot = f => tous.filter(a => familleTimbre(a.timbre) === f);
    const g = lot('guitares');
    return [
      strict('claviers', lot('claviers').filter(enFaute), lot('claviers').length),
      ...Object.entries(REFERENCES).map(([f, ref]) => connu(f, lot(f).filter(enFaute), lot(f).length, ref)),
      info('guitares, hors règle (positions de manche)', `${g.filter(enFaute).length} accords sur ${g.length}`),
    ];
  },
};
