/* Ce qui sonne doit pouvoir être RÉPONDU. La récolte a cherché la bonne réponse
   sur les boutons à l'écran, comme un joueur : note, famille, nature. Le pool et
   la source des accords sont deux chemins distincts — c'est ici qu'ils se croisent. */
'use strict';
const {strict, info, fondamentales} = require('./_commun.js');

module.exports = {
  titre: 'Natures jouées et réponses',
  mesurer({tous, boussole, recon, app}){
    const entendues = l => new Set(l.map(a => a.id)).size;
    const niveaux = [...new Set(boussole.map(a => a.niveau))];
    const total = app.lire('QUALITES').length;
    const jamais = app.lire('QUALITES').filter(q => !recon.some(a => a.id === q.id));
    return [
      strict('bonne réponse absente des boutons, ou refusée', tous.filter(a => a.refus), tous.length),
      strict('notes étrangères à l\'accord annoncé', tous.filter(a => !fondamentales(a).length), tous.length),
      strict('feuillet différent de ce qui a sonné', tous.filter(a =>
        a.annonce.slice().sort((x, y) => x - y).join() !== a.notes.map(n => n.midi).join()), tous.length),
      {nom: 'natures cochées jamais entendues en Recon OP', n: jamais.length, sur: total, fautes: [],
       attendu: '0', etat: jamais.length ? 'faute' : 'ok', texte: jamais.map(q => q.sym).join(' ')},
      ...['majeur', 'mineur'].map(m => info(`natures entendues en Boussole ${m}`,
        niveaux.map(n => `${n} ${entendues(boussole.filter(a => a.niveau === n && a.modeTonal === m))}`).join(' · '))),
    ];
  },
};
