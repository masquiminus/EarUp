/* ============================================================
   CONTRÔLES D'INTERFACE ET DE COHÉRENCE — tout ce qui casse l'app sans casser la
   syntaxe. Chaque contrôle rend une liste de problèmes ; liste vide = tenu.
   Ils passent par les vrais boutons chaque fois que c'est possible.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const {ouvrir, RACINE} = require('./banc.js');
const {pc} = require('./recolte.js');

const lireFichier = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const html = lireFichier('index.html');
const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
const style = html.slice(html.indexOf('<style>') + 7, html.indexOf('</style>'));
const uniques = l => [...new Set(l)];
const pause = page => page.lire('arreterJam()');

/* Les classes posées par la page au fil de tous les contrôles. */
const classesVues = new Set();
const idsManquants = new Set();
function suivre(page){
  page.doc.classesVues.forEach(c => classesVues.add(c));
  page.doc.idsManquants.forEach((n, id) => idsManquants.add(id));
}
const plaintes = p => [...p.journal.avertissements.map(x => 'avertissement : ' + x),
  ...p.journal.erreurs.map(x => 'erreur : ' + x),
  ...p.doc.ecouteursNonEmules.map(x => `addEventListener sur ${x} : non éprouvé par le banc, utiliser onclick`),
  ...p.doc.balisesFautives.map(x => 'HTML : ' + x)];

const CONTROLES = [

['initialisation en ligne, en fichier local, et stockage refusé', async () => {
  const out = [];
  for(const [nom, o] of [['en ligne', {servie:true}], ['fichier local', {}], ['stockage refusé', {refuse:true}]]){
    const p = await ouvrir(o).charger();
    plaintes(p).forEach(x => out.push(`${nom} — ${x}`));
    if(p.lire('persistant') !== !o.refuse) out.push(`${nom} — l'app se trompe sur la persistance`);
    if(o.servie){
      const n = JSON.parse(lireFichier('sons/instruments.json')).length;
      const dit = p.$('avertSons').textContent;
      if(dit !== `${n} sons chargés.`) out.push(`chargement des sons : « ${dit} » (${n} attendus)`);
      if(p.journal.serviceWorker !== 'sw.js') out.push('service worker non enregistré');
    }
    suivre(p);
  }
  return out;
}],

['identifiants manquants, arguments des fonctions compris', async () => {
  const connus = new Set([...html.matchAll(/\bid="([\w-]+)"/g)].map(m => m[1]));
  const demandes = [];
  const noter = (id, d) => demandes.push([id, d]);
  for(const m of script.matchAll(/(?:\$|getElementById)\('([\w-]+)'\)/g)) noter(m[1], '$');
  for(const m of script.matchAll(/\b(interrupteur|segment|segmentCtx|seg)\('([\w-]+)'/g)) noter(m[2], m[1]);
  for(const m of script.matchAll(/\bbrancherSon\('\w+','([\w-]+)','([\w-]+)','([\w-]+)'\)/g))
    m.slice(1).forEach(id => noter(id, 'brancherSon'));
  // les plans de réglages et les listes d'identifiants parcourues en boucle
  for(const m of script.matchAll(/'((?:bloc|int|zone|seg|btn|nom|lit)[A-Z]\w*)'/g)) noter(m[1], 'liste');
  const absents = uniques(demandes.filter(([id]) => !connus.has(id)).map(([id, d]) => `${id} (${d})`));
  if(demandes.length < 100) absents.push(`seulement ${demandes.length} identifiants relevés : le relevé est cassé`);
  const vus = {};
  for(const m of html.slice(0, html.indexOf('<script>')).matchAll(/\bid="([\w-]+)"/g)) vus[m[1]] = (vus[m[1]] || 0) + 1;
  return absents.concat(Object.keys(vus).filter(k => vus[k] > 1).map(k => `${k} en double dans le HTML`));
}],

['orphelins et doublons des tables de familles', async () => {
  const p = ouvrir(), toutes = p.lire('QUALITES').map(q => q.id), out = [];
  uniques(toutes.filter((id, i) => toutes.indexOf(id) !== i)).forEach(id => out.push(`nature ${id} définie deux fois`));
  const ff = p.lire('FAMILLES_FONCTION');
  for(const [nom, listes] of [['familles de réponse', p.lire('FAMILLES').map(f => f.lignes.flat())],
                              ['familles du Terrain', p.lire('FAMILLES_JAM').map(f => f.ids)],
                              ['familles fonctionnelles', Object.values(ff)]]){
    const l = listes.flat();
    toutes.filter(id => !l.includes(id)).forEach(id => out.push(`${nom} : ${id} orpheline`));
    uniques(l.filter((id, i) => l.indexOf(id) !== i)).forEach(id => out.push(`${nom} : ${id} en double`));
    l.filter(id => !toutes.includes(id)).forEach(id => out.push(`${nom} : ${id} n'existe pas`));
  }
  const V = p.lire('VOICINGS_MAX');
  toutes.filter(id => !(V[id] || []).length).forEach(id => out.push(`${id} sans voicing en table`));
  return out;
}],

['convention des tensions implicites', async () => {
  /* Majeur et dominante : 9 inclut 7 ; 13 inclut 9 et 7. Mineur : 9 inclut 7 ;
     11 inclut 9 et 7 ; 13 inclut 11, 9 et 7. « 6 » et « add » n'incluent rien.
     Une tension altérée ne tire rien avec elle. */
  const out = [];
  ouvrir().lire('QUALITES').forEach(q => {
    const s = q.sym, a = new Set(q.int.map(pc)), manque = [];
    const exige = (cond, quoi) => { if(!cond) manque.push(quoi); };
    const mineur = /^(m(?!aj)|ø)/.test(s);
    const nu = s.replace(/add\d+/g, '').replace(/[♯♭]\d+/g, '').replace(/sus\d/g, '');
    const t = /13/.test(nu) ? 13 : /11/.test(nu) ? 11 : /6\/9/.test(nu) ? 0 : /9/.test(nu) ? 9 : 0;
    if(t) exige(a.has(10) || a.has(11), 'la 7e');
    if(t >= 11) exige(a.has(2) || /♭9|♯9/.test(s), 'la 9e');
    if(t === 13){ exige(a.has(9), 'la 13e'); if(mineur) exige(a.has(5) || /♯11/.test(s), 'la 11e'); }
    if(t === 11) exige(a.has(5), 'la 11e');
    if(t === 9) exige(a.has(2), 'la 9e');
    for(const [alt, h] of [['♭9',1],['♯9',3],['♯11',6],['♭13',8],['♭6',8],['♯5',8],['♭5',6]])
      if(s.includes(alt)) exige(a.has(h), 'la ' + alt);
    if(/6/.test(s) && !/♭6/.test(s)) exige(a.has(9), 'la 6te');
    if(/Δ/.test(s)) exige(a.has(11), 'la 7e majeure');
    if(manque.length) out.push(`${s} annonce ${manque.join(', ')} sans l'avoir : [${q.int}]`);
  });
  return out;
}],

['clés de stockage et démarrage sur d\'anciens réglages', async () => {
  const out = [], stockage = new Map();
  let p = ouvrir({stockage});
  p.appuyer('allerRecon');
  p.appuyer('intRenv'); p.appuyer('intContrebasse');
  p.appuyer(p.bouton('zoneBasse', 'Mi♭'));
  p.appuyer(p.bouton('zoneTimbres', 'Wurlitzer'));
  p.appuyer(p.bouton('zoneModes', 'Mode retraité'));
  p.appuyer(p.bouton('segEcoute', 'Arpégé'));
  p.appuyer(p.bouton('zoneNiveaux', 'Δ9'));
  const cles = [...stockage.keys()].sort().join();
  if(cles !== 'oreille.cfg.v1') out.push(`clés écrites : ${cles}`);
  p = ouvrir({stockage});
  const c = p.lire('cfg');
  const lu = [c.renversements, c.basseContrebasse, c.basse, c.timbre, c.mode, c.ecoute, [...c.choisies].join()].join(' ');
  if(lu !== 'true true 3 wurlitzer retraite arpege maj,min,maj9') out.push(`réglages relus : ${lu}`);
  if(!p.$('intRenv').classList.contains('on')) out.push('réglage relu, mais le bouton ne le montre pas');
  suivre(p);
  return out;
}],

['session Recon OP entière, score signé et retrouvé', async () => {
  const out = [], stockage = new Map();
  const p = ouvrir({stockage});
  p.appuyer('allerRecon');
  p.appuyer('btnDemarrer');
  for(let k = 0; k < 10; k++){
    p.avancer(2);
    const q = p.lire('S.question');
    if(k === 3) p.appuyer('btnPasser');
    else p.appuyer(p.$('reponses').querySelectorAll('button')
      .find(b => (b.dataset.id === q.q.id) === (k !== 5)));       // une erreur à la 6e
    if(!p.$('retour').classList.contains('ouvert')) out.push(`question ${k+1} : pas de feuillet`);
    if(k === 8) p.appuyer('btnReecouter');
    p.appuyer('btnSuite');
  }
  const S = p.lire('S');
  if(S.posees !== 10 || S.justes !== 8 || S.passees !== 1) out.push(`bilan ${S.justes}/${S.posees}, ${S.passees} passée`);
  if(p.$('consigne').textContent !== 'Session terminée') out.push('la session ne se termine pas');
  p.$('champNom').value = 'Banc';
  p.appuyer('btnNom');
  const t = JSON.parse(stockage.get('oreille.scores.v3') || '{}');
  const e = (t['recon|blitz|p1'] || [])[0];
  if(!e || e.nom !== 'Banc' || e.score !== S.score) out.push(`score écrit : ${JSON.stringify(t)}`);
  const p2 = ouvrir({stockage});
  p2.appuyer('allerRecon');
  if(!p2.$('zoneTableau').textContent.includes('Banc')) out.push('score perdu au redémarrage');
  suivre(p); suivre(p2);
  return out.concat(plaintes(p), plaintes(p2));
}],

['Boussole : réponse, erreur, langue au chat, modulation annoncée', async () => {
  const out = [];
  for(const niveau of ['Débutant', 'Professionnel +']){
    const p = ouvrir();
    p.appuyer('allerCtx');
    p.appuyer(p.$('zoneNiveauCtx').querySelectorAll('button').find(b => b.textContent.startsWith(niveau)
      && /^\d/.test(b.textContent.slice(niveau.length))));
    p.appuyer(p.bouton('segNotation', 'Note'));
    p.appuyer('btnDemarrer');
    if(p.$('btnModule').hidden !== (niveau === 'Débutant')) out.push(`${niveau} : bouton de modulation mal placé`);
    p.avancer(3);
    if(niveau !== 'Débutant'){
      p.appuyer('btnModule');
      const b = p.$('reponses').querySelectorAll('button');
      if(b.length !== 13) out.push(`modulation : ${b.length} boutons au lieu de 13`);
      p.appuyer(b[7]);
      if(!p.lire('S.question.motMod')) out.push('annonce de modulation sans effet');
    }
    p.appuyer('btnPasser');
    if(p.$('verdict').textContent !== 'Passé') out.push(`${niveau} : langue au chat sans verdict`);
    p.appuyer('btnRepere');
    p.appuyer('btnSuite');
    suivre(p);
    plaintes(p).forEach(x => out.push(x));
  }
  return out;
}],

['difficulté de Boussole, niveau par niveau', async () => {
  /* En majeur, réponses en NOTES. ⚠️ docs/00-ETAT.md annonce 48,3 pour Pro : ce
     chiffre-là est relevé en DEGRÉS (+0,3 bit), les cinq autres en notes. */
  const p = ouvrir(), ctx2 = p.lire('ctx2');
  p.lire('cfg').app = 'ctx';
  ctx2.notation = 'note'; ctx2.mode = 'majeur';
  const lu = p.lire('NIVEAUX_CTX').map(n => { ctx2.niveau = n.id; return p.lire('difficulte()').toFixed(1); }).join(' ');
  return lu === '13.4 15.6 23.9 28.1 45.4 55.3' ? [] : [`difficultés relues : ${lu}`];
}],

['Terrain : les mesures avancent, tout se tait à l\'arrêt', async () => {
  const out = [], p = await ouvrir({servie:true}).charger();
  p.appuyer('allerJam');
  p.appuyer('btnDemarrer');
  p.avancer(2 + 8 * 2);                       // le décompte, puis huit mesures à 120
  const jam = p.lire('jam'), {notes, bruits} = p.sonne();
  if(jam.mesure < 8 || jam.mesure > 9) out.push(`${jam.mesure} mesures après 8 mesures de temps`);
  const attaques = uniques(notes.filter(n => n.banque === 'contrebasse').map(n => n.quand.toFixed(2)));
  if(attaques.length < 8) out.push(`${attaques.length} attaques de basse`);
  if(bruits.length < 60) out.push(`${bruits.length} coups de batterie`);
  if(!notes.some(n => n.banque === 'rhodes')) out.push('aucun accord au Rhodes');
  p.appuyer('btnStop');
  p.oublier(); p.avancer(10);
  if(p.sources().length) out.push(`${p.sources().length} sons après l'arrêt`);
  pause(p);
  if(p.minuteries) out.push(`${p.minuteries} minuterie encore active après l'arrêt`);
  suivre(p);
  return out.concat(plaintes(p));
}],

['Terrain et Practice : ordre des réglages dans chaque régime', async () => {
  const out = [], p = ouvrir(), PLANS = p.lire('PLANS');
  const etiquettes = {clave:'rythmique classique', euclidien:'euclidien', perso:'clave perso'};
  for(const [mode, entree] of [['jam','allerJam'], ['prat','allerPrat']]){
    p.appuyer(entree);
    for(const r of Object.keys(etiquettes)){
      p.appuyer(p.bouton('segRythme', etiquettes[r]));
      const enfants = p.$('reglagesJam').children;
      const montres = enfants.filter(e => !e.hidden).map(e => e.id).join();
      if(montres !== PLANS[mode][r].join()) out.push(`${mode}/${r} : ${montres}`);
      if(uniques(enfants).length !== enfants.length) out.push(`${mode}/${r} : un bloc est en double`);
    }
    if(mode === 'jam'){
      p.appuyer('btnClaveHasard'); p.appuyer('btnClaveGarder');
      p.$('champClave').value = 'essai'; p.appuyer('btnClaveOk');
      if(!p.bouton('zoneClavesGardees', 'essai')) out.push('clave gardée introuvable');
    }
    p.appuyer(p.bouton('segRythme', etiquettes.euclidien));
    p.appuyer('btnEuclidHasard');
    p.appuyer(p.bouton('segRythme', etiquettes.clave));
    p.$('tiroir').classList.add('ouvert');
    p.appuyer('btnAccueil');
  }
  suivre(p);
  return out.concat(plaintes(p));
}],

['Practice : la grille écrite est la grille jouée', async () => {
  const out = [], p = await ouvrir({servie:true}).charger();
  p.appuyer('allerPrat');
  p.appuyer('btnDemarrer');
  p.avancer(2 + 4 * 2 - .2);
  // la grille de départ : CΔ7 | % | Fm7 | G7. Le séquenceur programme 450 ms en
  // avance : on ne garde que ce qui a déjà sonné.
  const basses = p.sonne().notes.filter(n => n.banque === 'contrebasse' && n.quand <= p._t)
    .sort((a, b) => a.quand - b.quand).map(n => pc(n.midi)).join(' ');
  if(basses !== '0 0 5 7') out.push(`basses jouées : ${basses} au lieu de 0 0 5 7`);
  p.appuyer('btnStop');

  /* Des mesures de longueurs différentes : chacune se lit à SA métrique. Avancer
     la mesure sur le premier temps avait fait démarrer un 4/4 + 3/4 par le 3/4. */
  p.lire('prat').mesures = [{metrique:'4/4', accords:[{note:0, nature:'maj7'}]},
                            {metrique:'3/4', accords:[{note:5, nature:'m7'}]}];
  p.appuyer('btnAccueil'); p.appuyer('allerPrat');
  p.oublier();
  p.appuyer('btnDemarrer');
  p.avancer(2 + 8);
  const t = p.sonne().notes.filter(n => n.banque === 'contrebasse' && n.quand <= p._t)
    .sort((a, b) => a.quand - b.quand);
  const lu = t.slice(0, 4).map(n => `${pc(n.midi)}@${(n.quand - t[0].quand).toFixed(1)}`).join(' ');
  if(lu !== '0@0.0 5@2.0 0@3.5 5@5.5') out.push(`4/4 + 3/4 joué : ${lu}`);
  p.appuyer('btnStop');
  suivre(p);
  return out.concat(plaintes(p));
}],

['fichiers du service worker présents, versions lisibles', async () => {
  const sw = lireFichier('sw.js'), out = [];
  const coque = (sw.match(/const COQUE = \[([^\]]*)\]/) || ['', ''])[1].match(/'[^']+'/g) || [];
  if(!coque.length) out.push('COQUE illisible dans sw.js');
  coque.map(x => x.slice(1, -1)).filter(x => x !== './')
    .filter(f => !fs.existsSync(path.join(RACINE, f))).forEach(f => out.push(`${f} absent : l'installation échouerait`));
  if(!/const VERSION = 'earup-v\d+'/.test(sw)) out.push('VERSION illisible dans sw.js');
  if(!/const VERSION_APP = '[\d.]+'/.test(script)) out.push('VERSION_APP illisible dans index.html');
  return out;
}],

/* En dernier : ils jugent ce que tous les contrôles précédents ont affiché. */
['identifiants introuvables pendant tout le parcours', async () => [...idsManquants]],

['classes CSS posées sans règle', async () => {
  for(const m of script.matchAll(/classList\.(?:add|toggle|remove)\('([\w-]+)'/g)) classesVues.add(m[1]);
  const regles = new Set([...style.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]));
  return [...classesVues].filter(c => !regles.has(c) && !SANS_STYLE.has(c));
}],
];

/* Classes volontairement sans style. Rien n'y entre sans raison écrite ici. */
const SANS_STYLE = new Set([]);

/* Une exception dans un contrôle est un échec de CE contrôle, pas du banc. */
async function controler(){
  const out = [];
  for(const [nom, f] of CONTROLES){
    try{ out.push({nom, problemes: await f()}); }
    catch(e){ out.push({nom, problemes: [e.stack.split('\n').slice(0, 4).join('\n        ')]}); }
  }
  return out;
}
module.exports = {controler};

if(require.main === module) controler().then(l => l.forEach(c =>
  console.log(c.problemes.length ? '✗' : '✓', c.nom, c.problemes.map(x => '\n      ' + x).join(''))));
