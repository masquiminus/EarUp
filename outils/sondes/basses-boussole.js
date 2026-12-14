/* En Boussole, C'EST LA BASSE QUI DIT LE DEGRÉ : la note la plus grave entendue
   doit être la fondamentale, sinon la question n'a pas de réponse juste. */
'use strict';
const {strict, pc} = require('./_commun.js');
module.exports = {
  titre: 'Basses en Boussole',
  mesurer: ({boussole}) => [
    strict('la note la plus grave n\'est pas la fondamentale',
           boussole.filter(a => !a.notes.length || pc(a.notes[0].midi) !== a.fondPc), boussole.length),
  ],
};
