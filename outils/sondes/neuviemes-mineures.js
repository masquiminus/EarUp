/* Jamais 13 demi-tons entre deux voix, sauf la ♭9 au-dessus de la fondamentale
   d'un dominant ou d'un sus.

   ⚠️ Ses voicings écrits à la main FONT LOI : 28 des 2 861 contiennent une
   neuvième mineure (C3 G3 E4 A♭4 pour maj♭6, par exemple). Quand l'accord
   entendu est exactement l'un d'eux, ce n'est pas une faute : il est compté à part. */
'use strict';
const {strict, connu, info, fondamentales, familleTimbre, pc} = require('./_commun.js');

const b9Permise = a => a.int.includes(13) && (a.int.includes(4) || !a.int.includes(3));
function enFaute(a){
  const R = fondamentales(a);
  return R.length > 0 && R.every(f => a.notes.some(x => a.notes.some(y =>
    y.midi - x.midi === 13 && !(b9Permise(a) && pc(x.midi) === f))));
}
const forme = n => n.map(x => x - n[0]).join();

/* Niveau mesuré sur la 5.9, graine 1. Il vient de la répartition par pupitres,
   qui déplace une voix APRÈS le contrôle des neuvièmes. */
const REFERENCES = {saxes: 28, cordes: 31, cuivres: 17, trombones: 23, trompettes: 24, bois: 8};

module.exports = {
  titre: 'Neuvièmes mineures entre voix',
  mesurer({tous, app}){
    const siens = new Set();
    [app.lire('VOICINGS_MAX'), app.lire('VOICINGS_SAX')].forEach(t =>
      Object.entries(t).forEach(([cle, l]) => l.forEach(v => siens.add(cle.split('|')[0] + ':' + forme(v)))));
    const ecritParLui = a => {
      const n = a.notes.map(x => x.midi);
      return siens.has(a.id + ':' + forme(n)) || (a.contrebasse && siens.has(a.id + ':' + forme(n.slice(1))));
    };
    const fautes = tous.filter(enFaute), sur = f => tous.filter(a => familleTimbre(a.timbre) === f).length;
    const de = f => fautes.filter(a => familleTimbre(a.timbre) === f && !ecritParLui(a));
    return [
      strict('claviers', de('claviers'), sur('claviers')),
      strict('guitares', de('guitares'), sur('guitares')),
      ...Object.entries(REFERENCES).map(([f, ref]) => connu(f, de(f), sur(f), ref)),
      info('écrites par Max, donc voulues', `${fautes.filter(ecritParLui).length} accords`),
    ];
  },
};
