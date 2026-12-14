'use strict';
const {pc} = require('../recolte.js');

const FAMILLES_TIMBRES = [
  ['claviers',   /^(synthe|pianoV|piano-doux|piano-feutre|rhodes|rhodes-chorus|wurlitzer|elepian)$/],
  ['saxes',      /^saxes-/],
  ['guitares',   /^guitare/],
  ['cordes',     /^cordes$/],
  ['cuivres',    /^cuivres$/],
  ['trombones',  /^trombones$/],
  ['trompettes', /^trompettes$/],
  ['bois',       /^bois$/],
];
/* Un timbre nouveau doit être rangé ici : sans ça il échapperait aux sondes. */
function familleTimbre(id){
  const f = FAMILLES_TIMBRES.find(([, re]) => re.test(id));
  if(!f) throw new Error(`timbre « ${id} » inconnu des sondes : le ranger dans sondes/_commun.js`);
  return f[0];
}

/* Les classes de hauteur admises : celles de la nature, plus la quinte juste —
   l'omettre ou l'ajouter ne change pas le nom de l'accord — sauf si l'accord
   porte une quinte altérée ou diminuée, où elle serait une fausse note. */
function permises(a){
  const s = new Set(a.int.map(pc));
  if(!/[♯♭]5|°|ø|\+/.test(a.sym)) s.add(7);
  return s;
}
/* Les fondamentales possibles. En Boussole elle est imposée ; en Recon OP l'app
   ne la dit pas, on garde donc toutes celles qui expliquent les notes ENTENDUES. */
function fondamentales(a){
  const p = permises(a), sons = [...new Set(a.notes.map(n => pc(n.midi)))];
  const bonnes = f => sons.every(x => p.has(pc(x - f)));
  if(a.fondPc !== null) return bonnes(a.fondPc) ? [a.fondPc] : [];
  return [...Array(12).keys()].filter(bonnes);
}

/* Une ligne de résultat.
     strict  — la règle est tenue : 0 attendu, le premier cas est une faute ;
     connu   — la 5.9 ne tient pas la règle à cet endroit. On note son niveau et
               on ne crie que s'il MONTE. Plafond = référence + 3 écarts-types :
               le hasard seul ne le franchit pas, une régression si.
     info    — une mesure donnée pour mémoire. */
const strict = (nom, fautes, sur) =>
  ({nom, n: fautes.length, sur, fautes, attendu: '0', etat: fautes.length ? 'faute' : sur ? 'ok' : 'vide'});
const connu = (nom, fautes, sur, ref) => {
  const plafond = Math.ceil(ref + 3 * Math.sqrt(ref) + 2);
  return {nom, n: fautes.length, sur, fautes, attendu: `≈ ${ref} (≤ ${plafond})`,
          etat: !sur ? 'vide' : fautes.length > plafond ? 'faute' : fautes.length ? 'connu' : 'ok'};
};
const info = (nom, texte) => ({nom, texte, etat: 'info'});

module.exports = {familleTimbre, FAMILLES_TIMBRES, permises, fondamentales, strict, connu, info, pc};
