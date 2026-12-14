/* ============================================================
   BANC D'ESSAI D'EARUP — un DOM et un contexte audio SIMULÉS sous Node.

   Il rejoue l'initialisation complète de index.html hors navigateur, sans rien
   modifier dans le fichier. C'est le seul contrôle qui attrape les pannes où la
   syntaxe est valide.

   Ce module n'affirme rien : il fait tourner la page et enregistre ce qui se
   passe. Les verdicts sont dans controles.js et dans sondes/.

   Les points marqués 🔴 ont chacun coûté un bug. Ne pas les simplifier.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RACINE = path.join(__dirname, '..');

/* Un hasard reproductible : même graine, mêmes accords, mêmes chiffres. Sans ça
   un écart d'une version à l'autre pourrait n'être que de la chance. */
function hasard(graine){
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ============================================================
   1. LE DOM
   ============================================================ */
const VIDES = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','wbr']);
const ENTITES = {amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:' '};
const decoder = t => t.replace(/&(#\d+|[a-z]+);/gi, (tout, e) =>
  e[0] === '#' ? String.fromCodePoint(+e.slice(1)) : (ENTITES[e] ?? tout));
const encoder = t => t.replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[c]));

class Texte {
  constructor(t){ this.texte = t; this.parentNode = null; }
  get textContent(){ return this.texte; }
}

class ListeClasses {
  constructor(el){ this.el = el; this.s = new Set(); }
  _poser(txt){ this.s = new Set(String(txt).split(/\s+/).filter(Boolean)); this._noter(); }
  _noter(){ this.s.forEach(c => this.el.doc.classesVues.add(c)); }
  add(...c){ c.forEach(x => this.s.add(x)); this._noter(); }
  remove(...c){ c.forEach(x => this.s.delete(x)); }
  contains(c){ return this.s.has(c); }
  toggle(c, force){
    const mettre = force === undefined ? !this.s.has(c) : !!force;
    mettre ? this.add(c) : this.s.delete(c);
    return mettre;
  }
  toString(){ return [...this.s].join(' '); }
}

class Element {
  constructor(doc, balise){
    this.doc = doc;
    this.tagName = balise.toUpperCase();
    this.childNodes = [];
    this.parentNode = null;
    this.attributs = {};
    this.dataset = {};
    this.style = {};
    this.classList = new ListeClasses(this);
    this.hidden = false;
    this.disabled = false;
    this.scrollTop = 0;
    this.offsetWidth = 0;
    this._valeur = undefined;
  }

  /* --- attributs --- */
  setAttribute(nom, v){
    v = String(v);
    this.attributs[nom] = v;
    if(nom === 'class') this.classList._poser(v);
    else if(nom === 'hidden') this.hidden = true;
    else if(nom === 'disabled') this.disabled = true;
    else if(nom.startsWith('data-'))
      this.dataset[nom.slice(5).replace(/-(.)/g, (_, c) => c.toUpperCase())] = v;
  }
  getAttribute(nom){ return nom in this.attributs ? this.attributs[nom] : null; }
  get id(){ return this.attributs.id || ''; }
  set id(v){ this.attributs.id = String(v); }
  get className(){ return this.classList.toString(); }
  set className(v){ this.classList._poser(v); }

  /* --- valeur des champs : toujours une chaîne, et une liste déroulante ne
         peut prendre que la valeur d'une de ses options --- */
  get value(){
    if(this.tagName === 'SELECT'){
      const o = this.querySelectorAll('option');
      if(this._valeur === undefined) return o.length ? o[0].getAttribute('value') : '';
      return this._valeur;
    }
    return this._valeur !== undefined ? this._valeur : (this.attributs.value || '');
  }
  set value(v){
    v = String(v);
    if(this.tagName === 'SELECT'
       && !this.querySelectorAll('option').some(o => o.getAttribute('value') === v)) v = '';
    this._valeur = v;
  }

  /* --- arbre --- */
  get children(){ return this.childNodes.filter(n => n instanceof Element); }
  get firstChild(){ return this.childNodes[0] || null; }
  /* 🔴 DÉPLACE un nœud déjà en place au lieu de l'empiler une seconde fois :
     l'ordre des réglages du Terrain repose entièrement là-dessus. */
  appendChild(n){
    if(n.parentNode) n.parentNode._detacher(n);
    n.parentNode = this;
    this.childNodes.push(n);
    return n;
  }
  insertBefore(n, ref){
    if(n.parentNode) n.parentNode._detacher(n);
    const i = ref ? this.childNodes.indexOf(ref) : -1;
    n.parentNode = this;
    i < 0 ? this.childNodes.push(n) : this.childNodes.splice(i, 0, n);
    return n;
  }
  removeChild(n){ this._detacher(n); return n; }
  remove(){ if(this.parentNode) this.parentNode._detacher(this); }
  _detacher(n){
    const i = this.childNodes.indexOf(n);
    if(i >= 0) this.childNodes.splice(i, 1);
    n.parentNode = null;
  }
  _vider(){ this.childNodes.forEach(n => { n.parentNode = null; }); this.childNodes = []; }

  get textContent(){ return this.childNodes.map(n => n.textContent).join(''); }
  set textContent(t){
    this._vider();
    if(t !== null && t !== undefined && t !== '') this.appendChild(new Texte(String(t)));
  }
  get innerHTML(){
    return this.childNodes.map(n => n instanceof Texte ? encoder(n.texte) : n.outerHTML).join('');
  }
  set innerHTML(h){ this._vider(); analyser(this.doc, String(h), this); }
  get outerHTML(){
    const b = this.tagName.toLowerCase();
    const a = Object.entries({...this.attributs, ...(this.className ? {class:this.className} : {})})
      .map(([k, v]) => ` ${k}="${v}"`).join('');
    return VIDES.has(b) ? `<${b}${a}>` : `<${b}${a}>${this.innerHTML}</${b}>`;
  }

  *descendants(){
    for(const n of this.childNodes) if(n instanceof Element){ yield n; yield* n.descendants(); }
  }
  /* Sélecteurs simples : balise, .classe, #id, leurs combinaisons, et l'espace. */
  correspond(sel){
    const m = sel.match(/^([a-z0-9]+)?((?:[.#][\w-]+)*)$/i);
    if(!m) throw new Error(`banc : sélecteur non émulé « ${sel} »`);
    if(m[1] && this.tagName !== m[1].toUpperCase()) return false;
    return (m[2].match(/[.#][\w-]+/g) || []).every(x =>
      x[0] === '.' ? this.classList.contains(x.slice(1)) : this.id === x.slice(1));
  }
  querySelectorAll(sel){
    const etapes = sel.trim().split(/\s+/);
    const dernier = etapes.pop();
    return [...this.descendants()].filter(e => {
      if(!e.correspond(dernier)) return false;
      let p = e.parentNode;
      for(let i = etapes.length - 1; i >= 0; i--){
        while(p && !p.correspond(etapes[i])) p = p.parentNode;
        if(!p) return false;
        p = p.parentNode;
      }
      return true;
    });
  }
  querySelector(sel){ return this.querySelectorAll(sel)[0] || null; }

  /* --- événements --- */
  /* 🔴 `addEventListener` n'est volontairement PAS émulé : l'app s'en tient à
     `onclick`. S'il apparaît sur un élément, on le note et le contrôle le dit,
     plutôt que de laisser croire que le bouton a été éprouvé. */
  addEventListener(type){ this.doc.ecouteursNonEmules.push(`${this.id || this.tagName}:${type}`); }
  _emettre(type, ev = {}){
    let stop = false;
    const e = {type, target:this, preventDefault(){}, stopPropagation(){ stop = true; }, ...ev};
    for(let n = this; n && !stop; n = n.parentNode)
      if(typeof n['on' + type] === 'function') n['on' + type].call(n, e);
  }
  click(){ if(!this.disabled) this._emettre('click'); }
  focus(){} blur(){} select(){}
}

/* Un analyseur HTML suffisant pour cette page et pour ses innerHTML. Une balise
   mal fermée est une erreur : le navigateur la rattraperait en silence. */
function analyser(doc, html, racine){
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([a-z][a-z0-9]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/gi;
  let courant = racine, pos = 0, m;
  const texte = t => { if(t) courant.appendChild(new Texte(decoder(t))); };
  while((m = re.exec(html))){
    texte(html.slice(pos, m.index));
    pos = re.lastIndex;
    if(!m[2]) continue;
    const b = m[2].toLowerCase();
    if(m[1]){
      if(courant === racine || courant.tagName !== b.toUpperCase())
        doc.balisesFautives.push(`</${b}> ferme <${courant.tagName.toLowerCase()}>`
          + (courant.id ? ` #${courant.id}` : ''));
      let p = courant;
      while(p && p !== racine && p.tagName !== b.toUpperCase()) p = p.parentNode;
      if(p && p !== racine) courant = p.parentNode;
      continue;
    }
    const e = new Element(doc, b);
    for(const a of (m[3] || '').matchAll(/([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))
      e.setAttribute(a[1], decoder(a[2] ?? a[3] ?? a[4] ?? ''));
    courant.appendChild(e);
    if(VIDES.has(b) || m[4]) continue;
    if(b === 'script' || b === 'style'){          // contenu brut, jamais du HTML
      const fin = html.indexOf(`</${b}>`, pos);
      e.appendChild(new Texte(html.slice(pos, fin)));
      pos = re.lastIndex = fin + b.length + 3;
      continue;
    }
    courant = e;
  }
  texte(html.slice(pos));
  if(courant !== racine) doc.balisesFautives.push(`<${courant.tagName.toLowerCase()}> jamais fermée`);
}

class Document {
  constructor(){
    this.classesVues = new Set();       // toute classe posée, d'où qu'elle vienne
    this.idsManquants = new Map();      // identifiant demandé et introuvable → nombre de fois
    this.ecouteursNonEmules = [];
    this.balisesFautives = [];
    this._ids = new Map();
    this.documentElement = new Element(this, 'html');
    this.body = null;
  }
  createElement(b){ return new Element(this, b); }
  /* Un élément détaché de la page ne se trouve PAS par son identifiant. */
  getElementById(id){
    const attache = e => { while(e.parentNode) e = e.parentNode; return e === this.documentElement; };
    const c = this._ids.get(id);
    if(c && c.id === id && attache(c)) return c;
    for(const e of this.documentElement.descendants())
      if(e.id === id){ this._ids.set(id, e); return e; }
    this.idsManquants.set(id, (this.idsManquants.get(id) || 0) + 1);
    return null;
  }
  querySelector(s){ return this.documentElement.querySelector(s); }
  querySelectorAll(s){ return this.documentElement.querySelectorAll(s); }
}

/* ============================================================
   2. L'AUDIO — rien ne sonne, mais tout est noté, et les fautes que Chrome
   refuse (temps négatif, rampe exponentielle vers zéro, double départ…) sont
   refusées ici aussi.
   ============================================================ */
const fini = (v, quoi) => {
  if(typeof v !== 'number' || !Number.isFinite(v)) throw new TypeError(`audio : ${quoi} vaut ${v}`);
  return v;
};
const temps = (t, quoi) => {
  if(fini(t, quoi) < 0) throw new RangeError(`audio : ${quoi} négatif (${t})`);
  return t;
};

class Parametre {
  constructor(v){ this._v = v; this.points = []; }
  get value(){ return this._v; }
  set value(v){ this._v = fini(v, 'value'); this.points.push([0, v]); }
  setValueAtTime(v, t){ this.points.push([temps(t, 'setValueAtTime'), fini(v, 'valeur')]); }
  linearRampToValueAtTime(v, t){ this.points.push([temps(t, 'linearRamp'), fini(v, 'valeur')]); }
  exponentialRampToValueAtTime(v, t){
    if(fini(v, 'valeur') === 0) throw new RangeError('audio : rampe exponentielle vers 0');
    this.points.push([temps(t, 'exponentialRamp'), v]);
  }
  cancelScheduledValues(t){ temps(t, 'cancelScheduledValues'); this.points = this.points.filter(p => p[0] < t); }
  get crete(){ return this.points.length ? Math.max(...this.points.map(p => p[1])) : this._v; }
}

class Noeud {
  constructor(c, type){ this.contexte = c; this.type_ = type; this.vers = []; }
  connect(n){ this.vers.push(n); return n; }
  disconnect(){ this.vers = []; }
}
class Source extends Noeud {
  start(quand = 0, decalage = 0){
    if(this.depart !== undefined) throw new Error('audio : start() appelé deux fois');
    temps(quand, 'start'); temps(decalage, 'décalage');
    this.depart = Math.max(quand, this.contexte.currentTime);
    this.decalage = decalage;
    this.contexte.joues.push(this);
  }
  stop(quand = 0){
    if(this.depart === undefined) throw new Error('audio : stop() avant start()');
    this.arret = temps(quand, 'stop');
  }
}

class Tampon {
  constructor(voies, longueur, frequence){
    if(!(longueur > 0)) throw new RangeError('audio : tampon vide');
    this.numberOfChannels = voies; this.length = longueur; this.sampleRate = frequence;
    this.duration = longueur / frequence;
    this._x = null;
  }
  getChannelData(){ return this._x || (this._x = new Float32Array(this.length)); }
}

function fabriquerAudio(horloge){
  return class AudioContext {
    constructor(){
      this.sampleRate = 48000;
      this.state = 'running';
      this.joues = [];                             // toute source démarrée
      this.destination = new Noeud(this, 'sortie');
      horloge.contextes.push(this);
    }
    /* 🔴 L'horloge AVANCE : figée, les mesures n'avancent jamais et les contrôles
       du séquenceur ne mesurent rien. */
    get currentTime(){ return horloge._t; }
    resume(){ this.state = 'running'; return Promise.resolve(); }
    createGain(){ const n = new Noeud(this, 'gain'); n.gain = new Parametre(1); return n; }
    createBiquadFilter(){
      const n = new Noeud(this, 'filtre');
      n.frequency = new Parametre(350); n.Q = new Parametre(1); n.gain = new Parametre(0);
      return n;
    }
    createDynamicsCompressor(){
      const n = new Noeud(this, 'limiteur');
      ['threshold','knee','ratio','attack','release'].forEach(k => { n[k] = new Parametre(0); });
      return n;
    }
    createOscillator(){
      const n = new Source(this, 'oscillateur');
      n.frequency = new Parametre(440); n.detune = new Parametre(0);
      return n;
    }
    createBufferSource(){
      const n = new Source(this, 'tampon');
      n.playbackRate = new Parametre(1); n.buffer = null;
      return n;
    }
    createBuffer(v, l, f){ return new Tampon(v, l, f); }
    /* Les fichiers ne sont pas décodés — on n'écoute pas, on note QUI joue QUOI.
       Le tampon garde donc son nom de fichier, et une attaque à 80 ms pour que
       `corpsSon` ait un vrai calage à calculer. */
    async decodeAudioData(donnees){
      if(!donnees || !donnees._fichier || !donnees._octets) throw new Error('audio : fichier illisible');
      const b = new Tampon(1, this.sampleRate * 3, this.sampleRate);
      b.fichier = donnees._fichier;
      b.getChannelData = () => {
        const x = new Float32Array(this.sampleRate / 2);
        x.fill(.5, Math.round(this.sampleRate * .08));
        return x;
      };
      return b;
    }
  };
}

/* ⭐⭐ CE QUI SONNE — relu sur le graphe audio, et non sur ce que l'app annonce.
   On part de chaque source démarrée, on suit ses branchements, et on ne la
   compte que si elle atteint réellement la sortie avec un gain audible.
   Rend une note par voix : {midi, banque, quand, vol}. La batterie et les sons
   de retour, qui ne passent ni par un fichier nommé ni par un filtre, sont
   rendus à part par `bruits`. */
function cequiSonne(sources){
  const notes = [], bruits = [], parVoix = new Map();
  const suivre = n => {                            // le chemin jusqu'à la sortie
    const chemin = [];
    while(n && n.type_ !== 'sortie'){ chemin.push(n); n = n.vers[0]; }
    return n ? chemin : null;
  };
  sources.forEach(s => {
    const chemin = suivre(s);
    if(!chemin) return;
    // les deux derniers nœuds sont la sortie commune (gain + limiteur)
    const propre = chemin.slice(1).filter(n => !n.vers.some(v => v.type_ === 'limiteur') && n.type_ !== 'limiteur');
    const g = propre[propre.length - 1];           // l'enveloppe de la voix
    const vol = g && g.type_ === 'gain' ? g.gain.crete : 1;
    if(!(vol > .0005)) return;
    if(s.type_ === 'tampon' && s.buffer && s.buffer.fichier){
      const m = path.basename(s.buffer.fichier).match(/^(.+?)[-_](\d{1,3})\.[^.]+$/);
      if(!m) return;
      notes.push({midi: Math.round(+m[2] + 12 * Math.log2(s.playbackRate.value)),
                  banque: m[1], quand: s.depart, vol});
    }else if(s.type_ === 'oscillateur' && propre.some(n => n.type_ === 'filtre')){
      // une voix de synthèse : plusieurs harmoniques sous une même enveloppe
      const f = s.frequency.value, v = parVoix.get(g);
      if(!v) parVoix.set(g, {f, quand:s.depart, vol});
      else if(f < v.f) v.f = f;
    }else bruits.push({type:s.type_, quand:s.depart, vol});
  });
  parVoix.forEach(v => notes.push({midi: Math.round(69 + 12 * Math.log2(v.f / 440)),
                                   banque: null, quand: v.quand, vol: v.vol}));
  notes.sort((a, b) => a.midi - b.midi);
  return {notes, bruits};
}

/* ============================================================
   3. LA PAGE
   ============================================================ */
/* Options :
     source     le texte de index.html (par défaut, celui du dépôt)
     stockage   un Map partagé entre deux démarrages, pour éprouver la persistance
     refuse     true : le navigateur refuse d'enregistrer
     servie     true : http, les fichiers de sons/ se chargent · false : file://
     graine     le hasard  */
function ouvrir({source, stockage = new Map(), refuse = false, servie = false, graine = 1} = {}){
  const html = source ?? fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8');
  const doc = new Document();
  analyser(doc, html, doc.documentElement);
  doc.body = doc.querySelector('body');

  const horloge = {_t: 0, contextes: []};
  const journal = {avertissements: [], erreurs: [], fichiersAbsents: [], serviceWorker: null};
  let attente = 0;                                  // chargements en cours

  /* Les minuteries suivent l'horloge simulée : dix secondes de Terrain passent
     en quelques millisecondes, et dans l'ordre exact où elles tomberaient. */
  const minuteries = new Map();
  let numero = 0;
  const poser = (f, ms, repete) => {
    minuteries.set(++numero, {f, a: horloge._t + Math.max(0, ms || 0) / 1000, repete: repete ? Math.max(1, ms) / 1000 : 0});
    return numero;
  };
  const avancer = secondes => {
    const fin = horloge._t + secondes;
    for(;;){
      let id = null, m = null;
      minuteries.forEach((x, k) => { if(x.a <= fin && (!m || x.a < m.a)){ m = x; id = k; } });
      if(!m) break;
      horloge._t = Math.max(horloge._t, m.a);
      if(m.repete) m.a += m.repete; else minuteries.delete(id);
      m.f();
    }
    horloge._t = fin;
  };

  /* 🔴 Sans `localStorage`, la persistance n'était jamais éprouvée et paraissait
     cassée. Comme un vrai : il ne garde que des chaînes. */
  const garde = f => (...a) => { if(refuse) throw new Error('stockage refusé'); return f(...a); };
  const localStorage = {
    getItem: garde(k => stockage.has(k) ? stockage.get(k) : null),
    setItem: garde((k, v) => { stockage.set(k, String(v)); }),
    removeItem: garde(k => { stockage.delete(k); }),
  };

  const fetch = async url => {
    if(!servie) throw new TypeError('Failed to fetch');
    attente++;
    try{
      await null;
      const f = path.join(RACINE, decodeURIComponent(url));
      // comme GitHub Pages : la casse compte, même si Windows n'y regarde pas
      const ok = fs.existsSync(f) && fs.readdirSync(path.dirname(f)).includes(path.basename(f));
      if(!ok) journal.fichiersAbsents.push(url);
      return {ok, status: ok ? 200 : 404,
              json: async () => JSON.parse(fs.readFileSync(f, 'utf8')),
              arrayBuffer: async () => ({_fichier: url, _octets: fs.statSync(f).size})};
    }finally{ attente--; }
  };

  const ecouteursFenetre = {};
  const M = Object.create(Math);
  M.random = hasard(graine);
  const navigator = {serviceWorker: {controller: null,
    register: async f => { journal.serviceWorker = f; return {addEventListener(){}, installing: null}; }}};
  const window = {AudioContext: fabriquerAudio(horloge),
                  addEventListener: (t, f) => { (ecouteursFenetre[t] = ecouteursFenetre[t] || []).push(f); }};
  const global_ = {
    window, document: doc, localStorage, navigator, fetch, Math: M,
    location: {protocol: servie ? 'https:' : 'file:'},
    performance: {now: () => horloge._t * 1000},
    setTimeout: (f, ms) => poser(f, ms, false), setInterval: (f, ms) => poser(f, ms, true),
    clearTimeout: id => { minuteries.delete(id); }, clearInterval: id => { minuteries.delete(id); },
    console: {log(){}, info(){}, warn: (...a) => journal.avertissements.push(a.map(String).join(' ')),
              error: (...a) => journal.erreurs.push(a.map(String).join(' '))},
    URL: {createObjectURL: () => 'blob:banc', revokeObjectURL(){}},
    Blob: class { constructor(p){ this.parties = p; } },
  };

  /* Le script tourne dans une fonction à lui, numéroté comme dans index.html :
     une erreur donne la vraie ligne du fichier. `lire` permet ensuite de
     consulter n'importe quelle variable de l'app sans rien y ajouter. */
  const debut = html.indexOf('<script>') + '<script>'.length;
  const code = html.slice(debut, html.lastIndexOf('</script>'));
  const script = new vm.Script(
    `(function(${Object.keys(global_).join(',')}){${code}\n;return $$banc => eval($$banc);})`,
    {filename: 'index.html', lineOffset: html.slice(0, debut).split('\n').length - 1});
  const lire = script.runInThisContext()(...Object.values(global_));
  (ecouteursFenetre.load || []).forEach(f => f());

  const page = {
    doc, journal, stockage, lire, avancer,
    get _t(){ return horloge._t; },
    set _t(v){ horloge._t = v; },
    get minuteries(){ return minuteries.size; },
    $: id => doc.getElementById(id),
    /* Appuyer comme lui : le bouton doit exister, être visible et actif. */
    appuyer(cible){
      const e = typeof cible === 'string' ? doc.getElementById(cible) : cible;
      const nom = typeof cible === 'string' ? '#' + cible : `« ${cible && cible.textContent.trim()} »`;
      if(!e) throw new Error(`bouton introuvable : ${nom}`);
      if(e.disabled) throw new Error(`bouton inactif : ${nom}`);
      for(let p = e; p; p = p.parentNode) if(p.hidden) throw new Error(`bouton caché : ${nom}`);
      e.click();
    },
    bouton: (zone, texte) => doc.getElementById(zone).querySelectorAll('button')
      .find(b => b.textContent.trim() === texte || b.textContent.trim().startsWith(texte)) || null,
    /* Les sources démarrées depuis le dernier `oublier`. */
    sources: () => horloge.contextes.flatMap(c => c.joues),
    sonne: () => cequiSonne(horloge.contextes.flatMap(c => c.joues)),
    oublier: () => { horloge.contextes.forEach(c => { c.joues = []; }); },
    /* Laisse finir les chargements (fetch, décodage). */
    async charger(){
      for(let calme = 0; calme < 5; ){
        await new Promise(setImmediate);
        calme = attente ? 0 : calme + 1;
      }
      return page;
    },
  };
  return page;
}

module.exports = {ouvrir, cequiSonne, hasard, RACINE};

/* `node outils/banc.js` : le strict nécessaire, la page démarre-t-elle ? */
if(require.main === module){
  ouvrir({servie: true}).charger().then(p => {
    console.log(`version ${p.lire('VERSION_APP')} initialisée · ${p.$('avertSons').textContent}`);
    [...p.journal.avertissements, ...p.journal.erreurs].forEach(x => console.log('  ⚠', x));
    if(p.journal.avertissements.length + p.journal.erreurs.length) process.exitCode = 1;
  });
}
