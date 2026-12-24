'use strict';
/* Tous les sons sont fabriqués par le navigateur : aucun fichier à charger. */
const Son = (() => {
  let ac, maitre, musG, bruitBuf, coupe = Memoire.lire('muet', false), voixOn = Memoire.lire('voix', true);
  const midi = n => 440 * 2 ** ((n - 69) / 12);
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => { }); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C();
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    maitre = ac.createGain(); maitre.gain.value = coupe ? 0 : .8; maitre.connect(comp);
    musG = ac.createGain(); musG.gain.value = .34; musG.connect(maitre);
    bruitBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = bruitBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ac.resume().catch(() => { });
    setInterval(planifier, 60);
  }
  /* Un appel ou un verrouillage coupe le son du téléphone : on le relance au toucher suivant. */
  addEventListener('pointerup', () => { if (ac && ac.state !== 'running') ac.resume().catch(() => { }); });
  function ton(f, dur, { type = 'sine', vol = .3, vers, delai = 0, vib = 0, att = .005, sortie } = {}) {
    if (!ac || coupe) return;
    const t = ac.currentTime + delai, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (vers) o.frequency.exponentialRampToValueAtTime(Math.max(20, vers), t + dur);
    if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib; lg.gain.value = f * .06; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(sortie || maitre); o.start(t); o.stop(t + dur + .02);
  }
  function bruit(dur, { f = 1000, vers, q = 1, vol = .3, delai = 0, type = 'lowpass', sortie, att = .003 } = {}) {
    if (!ac || coupe) return;
    const t = ac.currentTime + delai, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = bruitBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (vers) b.frequency.exponentialRampToValueAtTime(vers, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(b).connect(g).connect(sortie || maitre); s.start(t, Math.random()); s.stop(t + dur + .02);
  }
  const S = {
    clic: () => ton(620, .06, { type: 'triangle', vol: .2, vers: 900 }),
    tic: () => ton(1200, .03, { type: 'square', vol: .05 }),
    ok: () => { ton(660, .1, { type: 'triangle' }); ton(990, .18, { type: 'triangle', delai: .08 }); },
    rate: () => { ton(200, .25, { type: 'sawtooth', vol: .16, vers: 110 }); },
    bip: (n = 0) => ton(midi(64 + n), .25, { type: 'triangle', vol: .32 }),
    boing: () => ton(140, .55, { type: 'triangle', vol: .4, vers: 420, vib: 16 }),
    poing: () => { bruit(.16, { f: 900, vers: 120, vol: .8 }); ton(130, .2, { vol: .7, vers: 45 }); },
    gifle: () => bruit(.09, { f: 2600, q: .7, type: 'bandpass', vol: .9 }),
    sifflet: () => ton(1500, .9, { vol: .16, vers: 220, vib: 7 }),
    monte: () => ton(240, .6, { vol: .16, vers: 1500, vib: 7 }),
    explosion: () => { bruit(1.5, { f: 1800, vers: 50, vol: 1.1 }); ton(95, 1, { vol: .8, vers: 26 }); },
    canard: () => { [0, .16].forEach(d => ton(420, .13, { type: 'sawtooth', vol: .2, vers: 260, delai: d, vib: 28 })); },
    splat: () => { bruit(.25, { f: 700, vers: 180, vol: .7, q: 5 }); ton(300, .14, { vol: .3, vers: 80 }); },
    swoosh: () => bruit(.3, { f: 500, vers: 3200, q: 1.5, type: 'bandpass', vol: .35 }),
    tir: () => { bruit(.07, { f: 3200, vers: 500, vol: .5 }); ton(340, .07, { type: 'square', vol: .13, vers: 90 }); },
    metal: () => [523, 787, 1240, 1870].forEach((f, i) => ton(f, .9 - i * .15, { type: 'square', vol: .06 })),
    verre: () => { for (let i = 0; i < 7; i++) ton(rnd(1800, 4200), .15, { vol: .07, delai: i * .035 }); },
    gong: () => [98, 147, 233, 311].forEach((f, i) => ton(f, 2.2, { vol: .22 / (i + 1), type: i ? 'triangle' : 'sine' })),
    electrique: () => { for (let i = 0; i < 9; i++) ton(rnd(70, 900), .05, { type: 'sawtooth', vol: .16, delai: i * .05 }); },
    meuh: () => ton(150, .9, { type: 'sawtooth', vol: .16, vers: 98, vib: 5, att: .12 }),
    foule: () => { bruit(1.6, { f: 1300, q: .8, type: 'bandpass', vol: .22, att: .3 }); for (let i = 0; i < 16; i++) bruit(.03, { f: 1900, type: 'bandpass', vol: .25, delai: rnd(1.3) }); },
    huee: () => { for (let i = 0; i < 5; i++) ton(rnd(140, 210), 1.1, { type: 'sawtooth', vol: .035, vers: rnd(95, 130), att: .2 }); },
    trombone: () => [311, 293, 277, 262].forEach((f, i) => ton(f, i === 3 ? .8 : .26, { type: 'sawtooth', vol: .14, delai: i * .28, vib: i === 3 ? 6 : 0, vers: i === 3 ? 235 : undefined })),
    fanfare: () => [60, 64, 67, 72, 67, 72].forEach((n, i) => { ton(midi(n), i > 3 ? .3 : .13, { type: 'sawtooth', vol: .13, delai: i * .12 }); ton(midi(n - 5), .16, { type: 'square', vol: .05, delai: i * .12 }); }),
    tambour: () => { for (let i = 0; i < 18; i++) bruit(.05, { f: 420, vol: .16 + i * .018, delai: i * .055 }); },
    lourd: () => { ton(58, .5, { vol: .9, vers: 28 }); bruit(.3, { f: 260, vol: .7 }); },
    plouf: () => { bruit(.5, { f: 500, vers: 1600, q: 3, type: 'bandpass', vol: .5 }); ton(240, .3, { vol: .25, vers: 520 }); },
    laser: () => ton(1700, .5, { type: 'sawtooth', vol: .13, vers: 110 }),
    choeur: () => [48, 55, 60, 64, 67].forEach(n => { ton(midi(n), 2.4, { type: 'triangle', vol: .09, att: .5, vib: 5 }); }),
    train: () => { [370, 466, 554].forEach(f => ton(f, .9, { type: 'square', vol: .06 })); },
  };
  function jouer(n, a) { init(); try { S[n] && S[n](a); } catch { } }
  /* Baragouin d'un personnage : quelques syllabes à sa hauteur de voix. */
  function parler(h = 200, n = 5) { init(); for (let i = 0; i < n; i++) ton(h * rnd(.8, 1.35), .09, { type: 'sawtooth', vol: .1, vers: h * rnd(.7, 1.2), delai: i * .095 }); }
  function crier(h = 200) { init(); ton(h * 2.2, .55, { type: 'sawtooth', vol: .2, vers: h * 1.1, vib: 11, att: .03 }); }

  /* ——— Musique : un petit séquenceur façon péplum-surf ——— */
  const GRILLES = {
    menu: { bpm: 104, b: [0, 0, 7, 0, 5, 5, 3, 2], l: [12, -1, 15, 14, 12, -1, 7, -1, 8, -1, 12, 11, 8, -1, 7, -1], k: 'x...x...x...x.x.', s: '....x.......x...' },
    acte1: { bpm: 122, b: [0, 0, 5, 7, 0, 0, 8, 7], l: [12, -1, 12, 15, -1, 12, 10, -1, 7, -1, 8, 10, -1, 7, -1, -1], k: 'x..x..x.x..x..x.', s: '....x.......x..x' },
    acte2: { bpm: 140, b: [0, 0, 1, 1, 0, 0, 10, 8], l: [12, 13, 12, -1, 16, -1, 13, 12, -1, 10, 8, -1, 7, 8, 7, -1], k: 'x.x...x.x.x...x.', s: '....x..x....x.xx' },
    acte3: { bpm: 160, b: [0, 1, 0, 6, 0, 1, 7, 6], l: [12, -1, 18, 12, 13, -1, 12, -1, 19, 18, 12, -1, 13, 12, 6, -1], k: 'x.x.x.x.x.x.x.xx', s: '....x..x..x.x.xx' },
  };
  let grille = null, pas = 0, quand = 0, mesure = 0;
  function planifier() {
    if (!grille || !ac || coupe || document.hidden) { if (ac) quand = ac.currentTime + .05; return; }
    const G = GRILLES[grille], d = 60 / G.bpm / 4;
    if (quand < ac.currentTime) quand = ac.currentTime + .04;
    while (quand < ac.currentTime + .18) {
      const del = quand - ac.currentTime, o = { delai: del, sortie: musG };
      if (G.k[pas] === 'x') ton(120, .12, { ...o, vol: .8, vers: 42 });
      if (G.s[pas] === 'x') bruit(.1, { ...o, f: 1900, type: 'bandpass', vol: .5 });
      if (pas % 2 === 0) bruit(.03, { ...o, f: 7000, type: 'highpass', vol: .16 });
      if (pas % 2 === 0) ton(midi(38 + G.b[(pas / 2) | 0]), .16, { ...o, type: 'sawtooth', vol: .26 });
      const n = G.l[(pas + (mesure % 4 === 3 ? 4 : 0)) % 16]; if (n >= 0 && mesure % 4 !== 0) ton(midi(62 + n), .13, { ...o, type: 'square', vol: .1 });
      quand += d; if (++pas === 16) { pas = 0; mesure++; }
    }
  }
  /* Voix du commentateur (synthèse vocale du téléphone ou de l'ordinateur). */
  let voixFr = null;
  function choisirVoix() { try { const v = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)); voixFr = v.find(x => /thomas|nicolas|jacques|daniel|paul/i.test(x.name)) || v.find(x => x.lang === 'fr-FR') || v[0] || null; } catch { } }
  if ('speechSynthesis' in window) { choisirVoix(); try { speechSynthesis.addEventListener('voiceschanged', choisirVoix); } catch { } }
  function dire(txt) {
    if (coupe || !voixOn || !voixFr || MODE_TEST) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt.replace(/[«»…]/g, ' ')); u.voice = voixFr; u.lang = 'fr-FR'; u.rate = 1.12; u.pitch = .75; u.volume = .9; speechSynthesis.speak(u); } catch { }
  }
  return {
    init, jouer, parler, crier, dire,
    musique(g) { if (grille !== g) { grille = g; pas = 0; mesure = 0; } },
    get muet() { return coupe; }, get voix() { return voixOn; }, get voixPossible() { return !!voixFr; },
    basculer() { coupe = !coupe; Memoire.ecrire('muet', coupe); if (maitre) maitre.gain.value = coupe ? 0 : .8; if (coupe) try { speechSynthesis.cancel(); } catch { } return coupe; },
    basculerVoix() { voixOn = !voixOn; Memoire.ecrire('voix', voixOn); if (!voixOn) try { speechSynthesis.cancel(); } catch { } return voixOn; },
  };
})();
