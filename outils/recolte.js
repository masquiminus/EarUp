/* ============================================================
   LA RÉCOLTE — on JOUE à l'app et on note ce qui sonne.

   🔴 La leçon qui commande tout ce fichier : une sonde avait mesuré le vivier de
   natures au lieu d'écouter ce qui sortait, et quinze ajouts n'avaient eu aucun
   effet audible. Ici on appuie sur Démarrer, on relève les notes arrivées à la
   sortie audio, puis on cherche la bonne réponse sur les boutons à l'écran.
   Rien n'est lu dans une table de l'app pour dire ce qui a sonné.
   ============================================================ */
'use strict';
const {ouvrir} = require('./banc.js');
const pc = m => ((m % 12) + 12) % 12;

/* Cherche la bonne réponse comme un joueur : par les boutons. Rend null si elle
   a été acceptée, sinon ce qui a manqué. */
function repondreJuste(page, v, q, boussole){
  const {S, cfg, ctx2, FAMILLES, NOMS_DEGRE} = v;
  const rep = page.$('reponses');
  const famille = FAMILLES.find(f => f.ids.includes(q.q.id));
  const trouver = cle => rep.querySelectorAll('button').find(b => b.dataset.id === cle);
  const appuyer = texte => {
    const b = rep.querySelectorAll('button').find(x =>
      x.textContent === texte || (x.classList.contains('fam') && x.textContent.startsWith(texte)
        && /^\d/.test(x.textContent.slice(texte.length))));
    if(b) page.appuyer(b);
    return !!b;
  };
  let cle = q.q.id;
  if(boussole){
    /* Le degré se déduit de LA BASSE ENTENDUE, pas de ce que l'app sait. */
    const d = pc(page.graveEntendu - q.tonalite.pc);
    cle = d + '|' + q.q.id;
    if(v.deuxGestes() && !appuyer(NOMS_DEGRE[d])) return 'degré absent de la grille';
  }
  if(!trouver(cle)){
    if(!famille) return 'nature sans famille';
    if(!appuyer(famille.nom)) return `famille ${famille.nom} absente`;
  }
  const b = trouver(cle);
  if(!b) return `pas de bouton pour ${q.q.sym}`;
  const avant = v.lire('S').justes;
  page.appuyer(b);
  return v.lire('S').justes === avant + 1 ? null : 'bonne réponse refusée';
}

function relever(page, v, infos){
  const {notes} = page.sonne();
  const q = v.lire('S').question;
  page.graveEntendu = notes.length ? notes[0].midi : NaN;
  const boussole = infos.mode === 'boussole';
  const r = {...infos, id: q.q.id, sym: q.q.sym, int: q.q.int, notes, annonce: q.notes.slice(),
             fondPc: boussole ? pc(q.tonalite.pc + q.entree[0]) : null};
  r.refus = repondreJuste(page, v, q, boussole);
  // sans réponse possible, on donne sa langue au chat pour que la session avance
  if(!q.repondu) page.appuyer('btnPasser');
  return r;
}

const poignees = page => {
  const lire = page.lire;
  return {lire, cfg: lire('cfg'), ctx2: lire('ctx2'), FAMILLES: lire('FAMILLES'),
          NOMS_DEGRE: lire('NOMS_DEGRE'), deuxGestes: lire('deuxGestes'),
          timbres: lire('TIMBRES').filter(t => !t.basse)};
};

/* BOUSSOLE : une session entière par timbre × niveau × mode tonal × contrebasse. */
async function boussole({graine = 1} = {}){
  const page = await ouvrir({servie: true, graine}).charger();
  const v = poignees(page), out = [];
  page.appuyer('allerCtx');
  let ton = 0;
  for(const t of v.timbres)
    for(const {id: niveau} of v.lire('NIVEAUX_CTX'))
      for(const modeTonal of ['majeur', 'mineur'])
        for(const contrebasse of [false, true]){
          v.cfg.timbre = t.id; v.cfg.basseContrebasse = contrebasse;
          Object.assign(v.ctx2, {niveau, mode: modeTonal, tonique: (ton += 5) % 12});
          const infos = {mode:'boussole', timbre: t.id, niveau, modeTonal, contrebasse};
          page.oublier();
          page.appuyer('btnDemarrer');
          page.oublier();                       // la tonalité sonne seule d'abord
          page.avancer(3);                      // puis l'accord, 2,9 s plus tard
          for(;;){
            out.push(relever(page, v, infos));
            if(v.lire('S').reste <= 0) break;
            page.oublier();
            page.avancer(1);
            page.appuyer('btnSuite');
          }
          page.appuyer('btnSuite');             // ferme la session, ouvre le bilan
        }
  return {accords: out, journal: page.journal};
}

/* RECON OP : les 75 natures, tous les timbres, tous les réglages qui déplacent
   les notes. `parCas` accords pour chaque combinaison. */
async function recon({graine = 1, parCas = 25} = {}){
  const page = await ouvrir({servie: true, graine}).charger();
  const v = poignees(page), out = [];
  page.appuyer('allerRecon');
  page.appuyer('btnTout');
  v.cfg.mode = 'adlib';
  let note = 0;
  for(const t of v.timbres)
    for(const renversements of [false, true])
      for(const contrebasse of [false, true])
        for(const fixe of [false, true]){
          Object.assign(v.cfg, {timbre: t.id, renversements, basseContrebasse: contrebasse,
                                basse: fixe ? (note += 7) % 12 : 'libre'});
          const infos = {mode:'recon', timbre: t.id, renversements, contrebasse, fixe};
          page.oublier();
          page.appuyer('btnDemarrer');
          for(let k = 0; k < parCas; k++){
            if(k){ page.oublier(); page.avancer(1); page.appuyer('btnSuite'); }
            out.push(relever(page, v, infos));
          }
          page.$('tiroir').classList.add('ouvert');
        }
  return {accords: out, journal: page.journal};
}

async function recolter(options){
  const b = await boussole(options), r = await recon(options);
  return {boussole: b.accords, recon: r.accords, tous: b.accords.concat(r.accords),
          journaux: [b.journal, r.journal]};
}

/* Comment écrire un accord fautif pour que Max puisse le retrouver. */
const NOMS = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const nomMidi = m => NOMS[pc(m)] + (Math.floor(m / 12) - 1);   // C3 = 48
const decrire = a => `${a.mode} · ${a.timbre} · `
  + (a.mode === 'boussole' ? `${a.niveau} ${a.modeTonal}` : `${a.renversements ? 'renversements' : 'sans renv.'}, basse ${a.fixe ? 'fixe' : 'libre'}`)
  + `${a.contrebasse ? ' · contrebasse' : ''} · ${a.fondPc === null ? '' : NOMS[a.fondPc]}${a.sym} : ${a.notes.map(n => nomMidi(n.midi)).join(' ')}`;

module.exports = {recolter, boussole, recon, pc, nomMidi, decrire};
