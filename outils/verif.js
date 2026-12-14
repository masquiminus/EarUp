/* TOUT LANCER :  npm.cmd run verif        (ou : node outils/verif.js)
   Options :      --graine 7               un autre tirage
                  --detail                 tous les accords signalés, pas trois  */
'use strict';
const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');
const {ouvrir, RACINE} = require('./banc.js');
const {controler} = require('./controles.js');
const {recolter, decrire} = require('./recolte.js');

const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const graine = +(arg('--graine') || 1);
const combien = process.argv.includes('--detail') ? Infinity : 3;
const SIGNES = {ok: '✓', connu: '~', faute: '✗', vide: '✗', info: '·'};
const milliers = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

/* Un index.html modifié depuis le dernier commit sans que les deux versions
   aient monté : les testeurs resteraient sur l'ancien cache. */
function rappelVersions(){
  try{
    const git = f => execFileSync('git', ['show', 'HEAD:' + f], {cwd: RACINE, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore']}).replace(/\r/g, '');
    const ici = f => fs.readFileSync(path.join(RACINE, f), 'utf8').replace(/\r/g, '');
    if(git('index.html') === ici('index.html')) return null;
    const v = (t, re) => (t.match(re) || [])[1];
    const A = /const VERSION_APP = '([^']+)'/, S = /const VERSION = '([^']+)'/, oubli = [];
    if(v(git('index.html'), A) === v(ici('index.html'), A)) oubli.push('VERSION_APP dans index.html');
    if(v(git('sw.js'), S) === v(ici('sw.js'), S)) oubli.push('VERSION dans sw.js');
    return oubli.length ? `index.html a changé : avant de livrer, incrémenter ${oubli.join(' et ')}.` : null;
  }catch(e){ return null; }                          // hors dépôt git : rien à comparer
}

(async () => {
  const t0 = Date.now();
  const app = ouvrir();
  console.log(`\nEarUp ${app.lire('VERSION_APP')} — vérification (graine ${graine})\n`);
  let fautes = 0, connus = 0;

  console.log('CONTRÔLES');
  for(const c of await controler()){
    console.log(`  ${c.problemes.length ? '✗' : '✓'} ${c.nom}`);
    c.problemes.forEach(x => console.log('      ' + x));
    if(c.problemes.length) fautes++;
  }

  const r = {...await recolter({graine}), app};
  console.log(`\nSONDES — ${milliers(r.boussole.length)} accords joués en Boussole, ${milliers(r.recon.length)} en Recon OP`);
  r.journaux.forEach(j => [...j.avertissements, ...j.erreurs].forEach(x => { fautes++; console.log('  ✗ ' + x); }));
  const dossier = path.join(__dirname, 'sondes');
  for(const f of fs.readdirSync(dossier).filter(f => f.endsWith('.js') && !f.startsWith('_')).sort()){
    const s = require(path.join(dossier, f));
    console.log('\n  ' + s.titre);
    for(const l of s.mesurer(r)){
      const chiffre = l.n === undefined ? '' : ` : ${l.mesure || l.n} sur ${milliers(l.sur)}`;
      console.log(`    ${SIGNES[l.etat]} ${l.nom}${chiffre}${l.texte ? ' : ' + l.texte : ''}`
        + (l.attendu && l.etat !== 'ok' ? `   attendu ${l.attendu}` : ''));
      if(l.etat === 'connu') connus++;
      if(l.etat === 'faute' || l.etat === 'vide'){
        fautes++;
        l.fautes.slice(0, combien).forEach(a => console.log('        ' + decrire(a) + (a.refus ? ` — ${a.refus}` : '')));
      }else if(l.etat === 'connu' && combien === Infinity)
        l.fautes.forEach(a => console.log('        ' + decrire(a)));
    }
  }

  const v = rappelVersions();
  if(v) console.log('\n⚠ ' + v);
  console.log(`\n${fautes ? `✗ ${fautes} point${fautes > 1 ? 's' : ''} à regarder` : '✓ rien de cassé'}`
    + (connus ? ` · ~ ${connus} écarts déjà présents dans la 5.9 (voir outils/LISEZ-MOI.md)` : '')
    + ` · ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
  process.exitCode = fautes ? 1 : 0;
})();
