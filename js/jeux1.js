'use strict';
/* ——— 1. Réflexes ——— */
JEUX.push({
  id: 'duel', nom: 'Duel au poulailler', type: 'Réflexes', but: 'Quand « FEU ! » apparaît, tire. Attention : « FEUILLE ! » n’est pas « FEU ! ».', tactile: 'Touche l’écran', clavier: 'Espace',
  jouer(c) {
    const limite = c.dif(680, 390), besoin = c.d > .5 ? 3 : 2, leurres = ['FEUILLE !', 'FEUTRE !', 'PNEU !', 'JEU !', 'CHEVEU !', 'BLEU !', 'PEU !', 'FEUJOA !'];
    const mot = h('div.mot'), pts = h('div.points', {}, ...[0, 1, 2].map(() => h('i'))), bete = h('div.bete', { html: dessin('poulet', '-200 -140 300 240') }); c.zone.append(pts, mot, bete); let n = 0, gagne = 0, temps = 0, etat = 'pause', t0, arret; c.info(`Moins de ${Math.round(limite)} ms par tir`);
    const manche = () => {
      if (n >= 3) return c.fin({ ok: gagne >= besoin, q: gagne ? 1 - (temps / gagne) / limite * .8 : 0, grav: (3 - gagne) / 3, msg: gagne ? `${gagne}/3, réflexe moyen ${Math.round(temps / gagne)} ms.` : 'Le poulet a gagné. Un poulet.' });
      etat = 'attente'; mot.textContent = '…'; mot.className = 'mot'; bete.classList.remove('tire'); let nb = Math.random() < .45 + c.d * .45 ? (c.d > .5 && Math.random() < .5 ? 2 : 1) : 0;
      const suite = () => { arret = c.apres(rnd(750, 2100), () => { if (nb-- > 0) { mot.textContent = pick(leurres); mot.className = 'mot leurre'; Son.jouer('tic'); arret = c.apres(rnd(480, 700), () => { mot.textContent = '…'; mot.className = 'mot'; suite(); }); } else { etat = 'feu'; mot.textContent = 'FEU !'; mot.className = 'mot feu'; Son.jouer('bip', 12); t0 = performance.now(); arret = c.apres(limite, () => verdict(false, 'Trop lent !')); } }); }; suite();
    };
    const verdict = (ok, txt) => { arret && arret(); etat = 'pause'; pts.children[n].className = ok ? 'ok' : 'ko'; n++; if (ok) { gagne++; Son.jouer('tir'); } else { Son.jouer('canard'); bete.classList.add('tire'); } c.eclat(ok); mot.textContent = txt; mot.className = 'mot petit'; c.apres(850, manche); };
    c.tape(() => { if (etat === 'attente') verdict(false, 'Trop tôt !'); else if (etat === 'feu') { const r = performance.now() - t0; if (r <= limite) temps += r; verdict(r <= limite, r <= limite ? `${Math.round(r)} ms` : 'Trop lent !'); } });
    c.dbg = { etat: () => etat }; c.apres(500, manche);
  },
});
/* ——— 2. Précision ——— */
JEUX.push({
  id: 'foudre', nom: 'Paratonnerre', type: 'Précision', but: 'Arrête l’éclair pile dans la zone jaune. Trois essais.', tactile: 'Touche l’écran', clavier: 'Espace',
  jouer(c) {
    const larg = c.dif(.22, .085), v = c.dif(.75, 1.35), besoin = 2; let x = 0, s = 1, z = .5, n = 0, g = 0, prec = 0, bouge = false;
    const pts = h('div.points', {}, ...[0, 1, 2].map(() => h('i'))), zone = h('i.cible'), ec = h('div.eclair', { html: dessin('<path d="M-8,-62 L20,-66 L6,-30 L22,-34 L-6,26 L-4,-14 L-20,-10Z" fill="#FFE34D"/>', '-32 -74 64 108') }), piste = h('div.piste', {}, zone, ec); c.zone.append(pts, piste); c.info('Il faut réussir 2 tirs sur 3');
    const manche = () => { if (n >= 3) return c.fin({ ok: g >= besoin, q: g ? prec / g : 0, grav: (3 - g) / 3, msg: `${g} éclair${g > 1 ? 's' : ''} sur 3 dans la zone.` }); z = rnd(larg / 2 + .04, 1 - larg / 2 - .04); zone.style.left = (z - larg / 2) * 100 + '%'; zone.style.width = larg * 100 + '%'; x = z > .5 ? 0 : 1; s = z > .5 ? 1 : -1; bouge = true; };
    c.tick(dt => { if (!bouge) return; x += s * v * dt / 1000; if (x > 1) { x = 2 - x; s = -1; } if (x < 0) { x = -x; s = 1; } ec.style.left = x * 100 + '%'; });
    c.tape(() => { if (!bouge) return; bouge = false; const e = Math.abs(x - z) / (larg / 2), ok = e <= 1; pts.children[n++].className = ok ? 'ok' : 'ko'; if (ok) { g++; prec += 1 - e * .6; Son.jouer('electrique'); } c.eclat(ok); c.apres(620, manche); });
    c.dbg = { get ecart() { return bouge ? Math.abs(x - z) / (larg / 2) : 9; } }; c.chrono(c.dif(18, 12), () => { while (n < 3) pts.children[n++].className = 'ko'; bouge = false; manche(); }); manche();
  },
});
/* ——— 3. Calcul mental ——— */
function genCalcul(d) {
  const f = Math.random(); let t, r;
  if (d < .25) { const a = ri(6, 30), b = ri(3, 19); if (f < .6) { t = `${a} + ${b}`; r = a + b; } else { t = `${a + b} − ${b}`; r = a; } }
  else if (d < .5) { if (f < .4) { const a = ri(3, 9), b = ri(3, 9); t = `${a} × ${b}`; r = a * b; } else if (f < .7) { const a = ri(25, 79), b = ri(14, 59); t = `${a} + ${b}`; r = a + b; } else { const a = ri(45, 99), b = ri(13, 39); t = `${a} − ${b}`; r = a - b; } }
  else if (d < .75) { if (f < .35) { const a = ri(3, 9), b = ri(4, 9), k = ri(4, 29); t = `${a} × ${b} + ${k}`; r = a * b + k; } else if (f < .65) { const a = ri(12, 19), b = ri(3, 8); t = `${a} × ${b}`; r = a * b; } else { const b = ri(4, 12), q = ri(6, 15); t = `${b * q} ÷ ${b}`; r = q; } }
  else { if (f < .3) { const p = pick([5, 10, 15, 20, 25, 30, 75]), k = ri(2, 12) * 20; t = `${p} % de ${k}`; r = p * k / 100; } else if (f < .6) { const a = ri(13, 24), b = ri(6, 9), k = ri(7, 38); t = `${a} × ${b} − ${k}`; r = a * b - k; } else if (f < .8) { const a = ri(13, 25); t = `${a}²`; r = a * a; } else { const a = ri(4, 9), b = ri(6, 12), k = ri(3, 9), m = ri(3, 8); t = `${a} × ${b} + ${k} × ${m}`; r = a * b + k * m; } }
  const S = new Set([r]); const ec = melange([1, -1, 10, -10, 2, -2, 9, -9, 11, 5, -5]); while (S.size < 4) { const x = r + (ec.length ? ec.pop() : ri(-20, 20)); if (x >= 0) S.add(x); } return { t, r, o: melange([...S]) };
}
JEUX.push({
  id: 'calcul', nom: 'Le péage de Charon', type: 'Calcul mental', but: 'Cinq calculs pour traverser le Styx. Une seule erreur tolérée.', tactile: 'Touche la bonne réponse', clavier: 'Touches 1 à 4',
  jouer(c) {
    let n = 0, err = 0; const N = 5, t = h('div.enonce'), boite = h('div.bloc'); c.zone.append(t, boite); const ch = c.chrono(c.dif(27, 22), () => c.fin({ ok: false, grav: .35 + (N - n) * .13, msg: `Charon est parti sans toi, au calcul n° ${n + 1}.` }));
    const suite = () => { if (err > 1) return c.fin({ ok: false, grav: .4 + (N - n) * .12, msg: 'Deux erreurs : tu nages.' }); if (n >= N) return c.fin({ ok: true, q: .35 + .65 * ch.reste / ch.total - err * .15, msg: err ? 'Traversée réussie, monnaie approximative.' : 'Compte juste. Charon est contrarié.' }); const q = genCalcul(borne(c.d + (n - 2) * .06)); t.textContent = q.t; boite.innerHTML = ''; c.info(`Calcul ${n + 1} sur ${N}`); c.dbg = { bon: q.o.indexOf(q.r) };
      const g = c.boutons(q.o.map(nombre), (i, b) => { g.gele = true; const ok = q.o[i] === q.r; if (!ok) { err++; g.bs[q.o.indexOf(q.r)].classList.add('juste'); } b.classList.add(ok ? 'juste' : 'faux'); c.eclat(ok); n++; ch.pause = true; c.apres(ok ? 220 : 800, () => { ch.pause = false; suite(); }); }, { parent: boite }); }; suite();
  },
});
/* ——— 4. Suites logiques ——— */
function genSuite(d) {
  const F = [
    () => { const a = ri(2, 12), k = ri(3, 9); return [i => a + k * i, `on ajoute ${k} à chaque fois`]; },
    () => { const a = ri(60, 95), k = ri(4, 9); return [i => a - k * i, `on retire ${k} à chaque fois`]; },
    () => { const a = ri(1, 4), k = ri(2, 3); return [i => a * k ** i, `on multiplie par ${k}`]; },
    () => { const a = ri(1, 9); return [i => a + i * (i + 1) / 2, 'on ajoute 1, puis 2, puis 3…']; },
    () => { const a = ri(1, 5); return [i => (a + i) ** 2, 'ce sont des carrés qui se suivent']; },
    () => { const a = ri(1, 5), b = ri(2, 6), s = [a, b]; while (s.length < 8) s.push(s.at(-1) + s.at(-2)); return [i => s[i], 'chaque nombre est la somme des deux précédents']; },
    () => { const a = ri(1, 4), s = [a]; while (s.length < 8) s.push(s.at(-1) * 2 + 1); return [i => s[i], 'on double et on ajoute 1']; },
    () => { const a = ri(3, 12), p = ri(4, 9), m = ri(1, p - 1), s = [a]; while (s.length < 8) s.push(s.at(-1) + (s.length % 2 ? p : -m)); return [i => s[i], `on ajoute ${p}, puis on retire ${m}`]; },
    () => { const a = ri(2, 9), b = ri(20, 40), k = ri(2, 5), l = ri(2, 5); return [i => i % 2 ? b - l * (i >> 1) : a + k * (i >> 1), 'deux suites sont entrelacées, une case sur deux']; },
    () => { const a = ri(0, 3); return [i => (i + 1) * (i + 2) + a, 'l’écart augmente de 2 à chaque fois']; },
    () => { const a = ri(0, 3), N1 = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]; return [i => N1[i + a], 'ce sont les nombres premiers']; },
    () => { const a = ri(3, 7), k = ri(1, a - 1), s = [a]; while (s.length < 8) s.push(s.length % 2 ? s.at(-1) * 2 : s.at(-1) - k + (s.at(-1) <= k ? k * 2 : 0)); return s.every((x, i) => !i || (i % 2 ? x === s[i - 1] * 2 : x === s[i - 1] - k)) ? [i => s[i], `on double, puis on retire ${k}`] : [i => a + i * i, 'on ajoute 1, puis 3, puis 5…']; },
  ];
  const [f, e] = pick(d < .22 ? F.slice(0, 4) : d < .5 ? F.slice(2, 8) : F.slice(5))(); const n = d > .6 ? 6 : 5, s = Array.from({ length: n }, (_, i) => f(i)), r = f(n), S = new Set([r]), dd = Math.abs(s[n - 1] - s[n - 2]) || 3;
  for (const x of melange([r + 1, r - 1, r + 2, r - 2, s[n - 1] + dd, r + dd, r - 3, r + 10])) if (S.size < 4 && x > 0) S.add(x); while (S.size < 4) S.add(r + ri(3, 20)); return { s, r, e, o: melange([...S]) };
}
JEUX.push({
  id: 'suite', nom: 'L’oracle détraqué', type: 'Logique', but: 'Trouve le nombre qui suit, à chaque suite. Aucune erreur permise.', tactile: 'Touche la bonne réponse', clavier: 'Touches 1 à 4',
  jouer(c) {
    let n = 0, bon = 0; const NS = c.d > .5 ? 3 : 2, b = h('div.bloc'); c.zone.append(b); const ch = c.chrono(NS * c.dif(14, 11), () => c.fin({ ok: false, grav: bon ? .5 : .75, msg: 'L’oracle s’est rendormi.' }));
    const suite = () => { if (n >= NS || bon < n) return c.fin({ ok: bon === NS, q: .4 + .6 * ch.reste / ch.total, grav: .85 - .4 * bon / NS, msg: bon === NS ? 'L’oracle valide.' : `Erreur à la suite n° ${n}.` }); const q = genSuite(c.d); b.innerHTML = ''; c.info(`Suite ${n + 1} sur ${NS}`); const e = h('p.explique'); b.append(h('div.suite', {}, ...q.s.map(x => h('b', nombre(x))), h('b.trou', '?')), e); c.dbg = { bon: q.o.indexOf(q.r) };
      const g = c.boutons(q.o.map(nombre), (i, x) => { g.gele = true; const ok = q.o[i] === q.r; if (ok) bon++; else g.bs[q.o.indexOf(q.r)].classList.add('juste'); x.classList.add(ok ? 'juste' : 'faux'); $('.trou', b).textContent = nombre(q.r); e.textContent = `Règle : ${q.e}.`; c.eclat(ok); n++; ch.pause = true; c.apres(ok ? 1000 : 2000, () => { ch.pause = false; suite(); }); }, { parent: b }); }; suite();
  },
});
/* ——— 5. Portes menteuses ——— */
function genPortes(n, k) {
  /* k inscriptions vraies exactement ; on ne garde que les énigmes à solution unique. */
  const L = 'ABCD'; for (let essai = 0; essai < 4000; essai++) {
    const S = Array.from({ length: n }, (_, i) => { const o = pick([...Array(n).keys()].filter(j => j !== i)), f = Math.random(); return f < .24 ? { t: 'Le trésor est ici.', v: q => q === i } : f < .46 ? { t: 'Le trésor n’est pas ici.', v: q => q !== i } : f < .73 ? { t: `Le trésor est en ${L[o]}.`, v: q => q === o } : { t: `Le trésor n’est pas en ${L[o]}.`, v: q => q !== o }; });
    if (new Set(S.map(s => s.t)).size < n) continue; const ok = [...Array(n).keys()].filter(q => S.filter(s => s.v(q)).length === k); if (ok.length === 1) return { S, r: ok[0] };
  }
}
JEUX.push({
  id: 'portes', nom: 'Les portes menteuses', type: 'Logique', but: 'Un trésor, plusieurs portes, des inscriptions pas toutes honnêtes. Lis bien la règle.', tactile: 'Touche la bonne porte', clavier: 'Touches 1 à 4',
  jouer(c) {
    const n = c.d > .35 ? 4 : 3, k = c.d < .15 ? 1 : pick([1, n - 1, ...(n === 4 ? [2] : [])]), q = genPortes(n, k), regle = k === 1 ? 'UNE SEULE inscription dit vrai.' : k === n - 1 ? 'UNE SEULE inscription ment.' : 'Exactement DEUX inscriptions disent vrai.'; c.zone.append(h('p.regle', regle)); const e = h('p.explique');
    const ch = c.chrono(c.dif(26, 30), () => { g.bs[q.r].classList.add('juste'); c.fin({ ok: false, grav: .7, msg: `Le trésor était en ${'ABCD'[q.r]}.`, pause: 1700 }); });
    const g = c.boutons(q.S.map((s, i) => ({ html: `<b>${'ABCD'[i]}</b><span>${s.t}</span>` })), (i, b) => { g.gele = true; ch.pause = true; const ok = i === q.r; b.classList.add(ok ? 'juste' : 'faux'); g.bs[q.r].classList.add('juste'); q.S.forEach((s, j) => g.bs[j].append(h('em' + (s.v(q.r) ? '.vrai' : ''), s.v(q.r) ? 'VRAI' : 'MENT'))); c.eclat(ok); e.textContent = `Le trésor est en ${'ABCD'[q.r]} : c’est la seule place où la règle tient.`; c.fin({ ok, q: .4 + .6 * ch.reste / ch.total, grav: .65, msg: ok ? 'Le trésor est à toi. Il est vide, mais il est à toi.' : 'Derrière cette porte : un minotaure en peignoir.', pause: ok ? 1500 : 2800 }); }, { cols: 2, cls: 'portes' }); c.zone.append(e); c.dbg = { bon: q.r };
  },
});
/* ——— 6. Mémoire des sons et couleurs ——— */
JEUX.push({
  id: 'lyre', nom: 'La lyre rancunière', type: 'Mémoire', but: 'Regarde et écoute la séquence, puis rejoue-la dans l’ordre.', tactile: 'Touche les cordes', clavier: 'Touches 1 à 6',
  jouer(c) {
    const n = c.d > .4 ? 6 : 4, L0 = c.difi(5, 8), v = c.dif(480, 300), seq = []; for (let i = 0; i < L0; i++) { let x; do x = ri(0, n - 1); while (i > 1 && x === seq[i - 1] && x === seq[i - 2]); seq.push(x); } let pos = -1;
    const g = c.boutons(Array(n).fill(''), i => { if (pos < 0) return; allume(i); if (i !== seq[pos]) { pos = -1; c.eclat(false); g.bs[seq[c.dbg.i]].classList.add('juste'); return c.fin({ ok: false, grav: 1 - c.dbg.i / L0 * .7, msg: `Fausse note : ${c.dbg.i} sur ${L0}.`, pause: 1000 }); } pos++; c.dbg.i = pos; c.info(`${pos} sur ${L0}`); if (pos === L0) { c.eclat(true); c.fin({ ok: true, q: .5 + .5 * c.ch.reste / c.ch.total, msg: `${L0} notes sans fausse note.` }); } }, { cols: n === 6 ? 3 : 2, cls: 'lyre' });
    const allume = i => { Son.jouer('bip', [0, 3, 7, 12, 15, 19][i]); const b = g.bs[i]; b.classList.remove('allume'); void b.offsetWidth; b.classList.add('allume'); }; c.info(`Observe : ${L0} notes`); c.dbg = { seq, i: 0, pret: () => pos >= 0 };
    (async () => { await c.attendre(700); for (const s of seq) { allume(s); await c.attendre(v); } await c.attendre(160); pos = 0; c.info('À toi !'); c.chrono(L0 * 1.05 + 2.5, () => c.fin({ ok: false, grav: .7, msg: 'La lyre s’est vexée.' })); })();
  },
});
/* ——— 7. Mémoire visuelle ——— */
JEUX.push({
  id: 'mosaique', nom: 'Mosaïque éphémère', type: 'Mémoire visuelle', but: 'Mémorise les carreaux dorés avant qu’ils disparaissent, puis retrouve-les.', tactile: 'Touche les carreaux', clavier: 'Souris ou écran tactile',
  jouer(c) {
    const n = c.d < .2 ? 3 : c.d < .55 ? 4 : 5, k = c.d < .2 ? 4 : c.difi(5, 10), S = new Set(melange([...Array(n * n).keys()]).slice(0, k)), tol = c.d > .4 ? 1 : 1; let pret = false, trouve = 0, err = 0; const g = h('div.mosaique', { style: `--n:${n}` }); c.zone.append(g);
    const T = [...Array(n * n).keys()].map(i => { const b = h('button', { type: 'button', 'aria-label': `Carreau ${i + 1}`, onclick: () => { if (!pret || c.termine || b.classList.length) return; if (S.has(i)) { b.classList.add('or'); trouve++; Son.jouer('bip', trouve * 2); if (trouve === k) { c.eclat(true); c.fin({ ok: true, q: .5 + .5 * c.ch.reste / c.ch.total - err * .2, msg: 'Mosaïque restaurée.' }); } } else { b.classList.add('non'); err++; c.eclat(false); if (err > tol) { S.forEach(j => T[j].classList.add('or')); c.fin({ ok: false, grav: .35 + .65 * (1 - trouve / k), msg: `${trouve} carreaux sur ${k}.`, pause: 1100 }); } } c.info(`${trouve} sur ${k} · ${err}/${tol} erreur`); } }); g.append(b); return b; });
    c.info(`Mémorise ${k} carreaux`); c.dbg = { S: [...S], pret: () => pret }; (async () => { await c.attendre(500); S.forEach(i => T[i].classList.add('or')); Son.jouer('bip', 12); await c.attendre(c.dif(1600, 1450)); T.forEach(t => t.className = ''); pret = true; c.info(`Retrouve les ${k} carreaux`); c.chrono(c.dif(11, 10), () => c.fin({ ok: false, grav: .8 * (1 - trouve / k) + .2, msg: 'Trop tard, la mosaïque a séché.' })); })();
  },
});
/* ——— 8. Illusions d'optique ——— */
JEUX.push({
  id: 'illusion', nom: 'Vos yeux vous mentent', type: 'Illusion d’optique', but: 'Trois illusions. Parfois ton œil a raison, parfois pas. Deux bonnes réponses suffisent.', tactile: 'Touche une réponse', clavier: 'Touches 1 à 3',
  jouer(c) {
    const { g, W, H } = c.toile(Math.max(180, c.H - 150)), p = h('p.regle'), bl = h('div.bloc'); c.zone.append(p, bl); let n = 0, bon = 0; const ch = c.chrono(c.dif(22, 17), () => c.fin({ ok: bon >= 2, q: .3, grav: (3 - bon) / 3, msg: 'Le temps, lui, n’était pas une illusion.' })), types = melange(['muller', 'ebbin', 'ponzo', 'gris', 'equerre', 'para']);
    const trait = (x1, y1, x2, y2, l = 6, f = ENCRE) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineWidth = l; g.strokeStyle = f; g.stroke(); }, rond = (x, y, r, f, l = 3) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); if (l) { g.lineWidth = l; g.strokeStyle = ENCRE; g.stroke(); } };
    const un = () => {
      if (n >= 3) return c.fin({ ok: bon >= 2, q: .3 * (bon - 2) + .3 + .4 * ch.reste / ch.total, grav: (3 - bon) / 3, msg: `${bon} illusion${bon > 1 ? 's' : ''} déjouée${bon > 1 ? 's' : ''} sur 3.` });
      const type = types[n], egal = Math.random() < .45, r = type === 'ebbin' ? c.dif(1.2, 1.13) : c.dif(1.17, 1.09), g1 = Math.random() < .5, a = egal ? 1 : g1 ? r : 1, b = egal ? 1 : g1 ? 1 : r; let rep = egal ? 2 : g1 ? 0 : 1, opts = ['A', 'B', 'Identiques'], q = 'Quel trait est le plus long ?', flip = Math.random() < .5; const tilt = egal ? 0 : c.dif(.065, .04) * (flip ? 1 : -1);
      const dessine = nu => {
        g.clearRect(0, 0, W, H); boite(g, 2, 2, W - 4, H - 4, 14, '#FFFDF6'); const m = Math.min(W, H * 1.35), X = W / 2;
        if (type === 'muller') { const l = m * .5; [[a, H * .32, flip], [b, H * .7, !flip]].forEach(([k, y, o], i) => { const L2 = l * k / 2; trait(X - L2, y, X + L2, y); if (!nu) for (const s of [-1, 1]) for (const v of [-1, 1]) trait(X + s * L2, y, X + s * (L2 + (o ? 1 : -1) * 24), y + v * 20); ecrire(g, 'AB'[i], 26, y, 26, '#E0352F'); }); }
        else if (type === 'ebbin') { q = 'Quel disque orange est le plus grand ?'; const R0 = m * .062; [[a, W * .27, flip], [b, W * .73, !flip]].forEach(([k, x, o], i) => { if (!nu) for (let j = 0; j < (o ? 6 : 8); j++) { const an = j * TAU / (o ? 6 : 8), D = o ? R0 * 3 : R0 * 1.85; rond(x + Math.cos(an) * D, H * .46 + Math.sin(an) * D, o ? R0 * 1.25 : R0 * .42, '#7C98B3', 0); } rond(x, H * .46, R0 * k, '#FF7A1A'); ecrire(g, 'AB'[i], x, H - 20, 24, '#E0352F'); }); }
        else if (type === 'ponzo') { if (!nu) { trait(X - W * .4, H - 14, X - 26, 16, 7, '#8D8791'); trait(X + W * .4, H - 14, X + 26, 16, 7, '#8D8791'); for (let i = 0; i < 7; i++) { const u = i / 6, y = mix(H - 24, 26, u), l = mix(W * .37, 30, u); trait(X - l, y, X + l, y, 3, '#C9BFCF'); } } const l = m * .2; [[a, H * .3], [b, H * .74]].forEach(([k, y], i) => { trait(X - l * k / 2 * 1.4, y, X + l * k / 2 * 1.4, y, 11, '#E0352F'); ecrire(g, 'AB'[i], X + l * 1.25 + 12, y, 24); }); }
        else if (type === 'gris') { q = 'Quel carré est le plus clair ?'; const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, nu ? '#FFFDF6' : flip ? '#1c1c1c' : '#f4f4f4'); gr.addColorStop(1, nu ? '#FFFDF6' : flip ? '#f4f4f4' : '#1c1c1c'); g.fillStyle = gr; g.fillRect(8, 8, W - 16, H - 16); const s = m * .2, dl = Math.round(c.dif(32, 21)), ga = 126 + (egal ? 0 : g1 ? dl : 0), gb = 126 + (egal ? 0 : g1 ? 0 : dl); [[ga, W * .25], [gb, W * .75]].forEach(([v, x], i) => { g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x - s / 2, H * .45 - s / 2, s, s); boite(g, x - 17, H * .45 + s / 2 + 10, 34, 30, 8, '#FFD21F', 3); ecrire(g, 'AB'[i], x, H * .45 + s / 2 + 26, 20); }); if (nu) { g.fillStyle = `rgb(${ga},${ga},${ga})`; g.fillRect(W * .25, H * .45 - 9, W * .25, 18); g.fillStyle = `rgb(${gb},${gb},${gb})`; g.fillRect(W * .5, H * .45 - 9, W * .25, 18); } }
        else if (type === 'equerre') { const l = Math.min(H * .6, W * .5), yb = H * .84; trait(X, yb, X, yb - l * a, 7, nu ? '#E0352F' : ENCRE); trait(X - l * b / 2, yb, X + l * b / 2, yb, 7, nu ? '#1E8C7F' : ENCRE); ecrire(g, 'A', X + 24, yb - l * .5, 24, '#E0352F'); ecrire(g, 'B', X - l * .3, yb + 20 > H - 12 ? yb - 20 : yb + 20, 24, '#E0352F'); if (nu) trait(X + 50, yb, X + 50, yb - l * b, 7, '#1E8C7F'); }
        else { q = 'Les deux traits rouges sont-ils parallèles ?'; opts = ['Oui', 'Non']; rep = egal ? 0 : 1; const y1 = H * .36, y2 = H * .62, l = W * .42; if (!nu) for (let i = 0; i < 18; i++) { const an = i * TAU / 36; trait(X - Math.cos(an) * W, H * .49 - Math.sin(an) * W, X + Math.cos(an) * W, H * .49 + Math.sin(an) * W, 1.6, '#8D8791'); } g.fillStyle = '#FFD7B0'; [[y1, tilt], [y2, -tilt]].forEach(([y, t]) => trait(X - l, y - t * l * .5, X + l, y + t * l * .5, 6, '#E0352F')); g.save(); g.globalCompositeOperation = 'destination-in'; boite(g, 2, 2, W - 4, H - 4, 14, '#000', 0); g.restore(); }
      };
      dessine(false); p.textContent = q; bl.innerHTML = ''; c.info(`Illusion ${n + 1} sur 3`); c.dbg = { bon: rep };
      const bt = c.boutons(opts, (i, x) => { bt.gele = true; ch.pause = true; const ok = i === rep; if (ok) bon++; x.classList.add(ok ? 'juste' : 'faux'); bt.bs[rep].classList.add('juste'); c.eclat(ok); dessine(true); n++; c.apres(ok ? 1000 : 1700, () => { ch.pause = false; un(); }); }, { cols: opts.length, parent: bl });
    }; un();
  },
});
/* ——— 9. Observation : l'imposteur ——— */
function masque(m) {
  const b = [L('M-13,12 Q0,24 13,12', 5), L('M-13,20 Q0,8 13,20', 5), P('M-13,10 Q0,14 13,10 Q10,26 0,26 Q-10,26 -13,10Z', '#7A1230', 'stroke-width="4"'), L('M-12,16 L12,16', 5)][m.bouche];
  return `<svg viewBox="-42 -46 84 92" aria-hidden="true"><g ${TRAIT}>${m.cornes ? P('M-24,-26 Q-38,-34 -34,-44 Q-24,-38 -12,-32Z', '#FFF4DF', 'stroke-width="4"') + P('M24,-26 Q38,-34 34,-44 Q24,-38 12,-32Z', '#FFF4DF', 'stroke-width="4"') : ''}<path d="M-31,-22 Q0,-42 31,-22 Q36,14 0,40 Q-36,14 -31,-22Z" fill="${m.c}"/>${E(-13, -6, 8, 8, '#fff', 'stroke-width="4"')}${E(13, -6, 8, 8, '#fff', 'stroke-width="4"')}${C(-13 + m.reg * 4, -6, 3.6, ENCRE, NS)}${C(13 + m.reg * 4, -6, 3.6, ENCRE, NS)}<g>${m.sourc !== 2 ? L(m.sourc ? 'M-22,-16 L-6,-20' : 'M-22,-21 L-6,-16', 4.5) : ''}${L(m.sourc === 1 ? 'M22,-16 L6,-20' : 'M22,-21 L6,-16', 4.5)}</g>${b}${m.mouche ? C(17, 9, 2.6, ENCRE, NS) : ''}</g></svg>`;
}
JEUX.push({
  id: 'imposteur', nom: 'L’imposteur du chœur', type: 'Observation', but: 'Tous ces masques sont identiques, sauf un. Trouve-le, trois fois de suite.', tactile: 'Touche l’intrus', clavier: 'Souris ou écran tactile',
  jouer(c) {
    let n = 0, err = 0; const g = h('div.masques'); c.zone.append(g); const ch = c.chrono(c.dif(21, 20), () => { const b = g.children[c.dbg.bon]; b && b.classList.add('juste'); c.fin({ ok: false, grav: .4 + (3 - n) * .2, msg: 'L’imposteur chante encore.', pause: 1200 }); });
    const un = () => {
      if (n >= 3) return c.fin({ ok: true, q: .35 + .65 * ch.reste / ch.total - err * .1, msg: 'Le chœur est épuré.' }); const N = c.d < .2 ? 4 : c.d < .5 ? 4 + (n > 0) : 5 + (n > 0 && c.W > 300), base = { c: pick(['#FFD21F', '#2FD0C4', '#FF9FB8', '#FF7A1A', '#B9F27C']), bouche: ri(0, 3), reg: pick([-1, 0, 1]), sourc: ri(0, 1), cornes: Math.random() < .5, mouche: Math.random() < .5 }, x = { ...base };
      const facile = ['bouche', 'cornes'], dur = ['reg', 'mouche', 'sourc'], k = pick(c.d < .2 ? [...facile, 'reg'] : c.d < .45 ? [...dur, 'bouche'] : dur); if (k === 'bouche') x.bouche = (base.bouche + ri(1, 3)) % 4; else if (k === 'reg') x.reg = base.reg ? -base.reg : pick([-1, 1]); else if (k === 'sourc') x.sourc = pick([2, 1 - base.sourc]); else x[k] = !base[k];
      const p = ri(0, N * N - 1); g.innerHTML = ''; g.style.setProperty('--n', N); const A = masque(base), B = masque(x); for (let i = 0; i < N * N; i++) g.append(h('button', { type: 'button', 'aria-label': `Masque ${i + 1}`, html: i === p ? B : A, onclick: e => { if (c.termine || ch.pause) return; const b = e.currentTarget; if (i === p) { b.classList.add('juste'); c.eclat(true); n++; ch.pause = true; c.apres(450, () => { ch.pause = false; un(); }); } else { if (b.classList.contains('faux')) return; b.classList.add('faux'); err++; ch.reste -= 3; c.eclat(false); c.info('−3 s'); if (err > 3) c.fin({ ok: false, grav: .85, msg: 'Tu as accusé tout le monde.' }); } } })); c.info(`Masque ${n + 1} sur 3`); c.dbg = { bon: p };
    }; un();
  },
});
/* ——— 10. Comptage ——— */
JEUX.push({
  id: 'moutons', nom: 'Les moutons de Polyphème', type: 'Concentration', but: 'Le cyclope a perdu ses lunettes : compte les moutons à sa place.', tactile: 'Compte, puis touche ta réponse', clavier: 'Touches 1 à 4',
  jouer(c) {
    const double = c.d > .4, nN = c.difi(6, 12) + ri(-1, 1), nD = double ? ri(5, 9) : ri(2, 5), nB = c.difi(4, 9), v = c.dif(2300, 1500), type = [...Array(nN).fill('n'), ...Array(nD).fill('d'), ...Array(nB).fill('b')], coul = { n: ['#3A2F45', '#6F6480'], d: ['#FFC21F', '#7A4A26'], b: ['#FFFFFF', '#4A3B52'] };
    const pre = h('div.pre'); c.zone.append(pre); const consigne = double ? 'Compte les NOIRS et les DORÉS, séparément' : 'Compte seulement les moutons NOIRS'; c.info('Ouvre l’œil'); c.zone.append(h('p.regle', consigne)); const dure = c.dif(8200, 8600), rangs = Math.max(3, Math.min(5, Math.floor(c.H / 90))), file = melange(type), pas = (dure - v) / file.length;
    const M = file.map((t, i) => { const e = h('div.mouton', { html: dessin(ACC.mouton.replace('fill="#fff"', `fill="${coul[t][0]}"`).replace('#4A3B52', coul[t][1]), '-92 -56 156 106') }); e.style.top = 8 + (i % rangs) * (76 / rangs) + '%'; pre.append(e); return { e, t0: 500 + i * pas + rnd(pas * .4), v: v * rnd(.9, 1.1), f: rnd(9) }; });
    let t = 0; c.tick(dt => { t += dt; if (t > dure + 900) return; for (const m of M) { const u = (t - m.t0) / m.v; m.e.style.transform = `translate(${mix(c.W + 20, -120, u)}px,${-Math.abs(Math.sin(t / 95 + m.f)) * 11}px)`; m.e.style.visibility = u > 0 && u < 1 ? 'visible' : 'hidden'; } });
    c.apres(dure + 700, () => { pre.remove(); $('.regle', c.zone).remove(); const quoi = double && Math.random() < .5 ? 'd' : 'n', r = quoi === 'd' ? nD : nN, S = new Set([r]); for (const x of melange([r + 1, r - 1, r + 2, r - 2])) if (S.size < 4 && x > 0) S.add(x); while (S.size < 4) S.add(r + S.size); const o = [...S].sort((a, b) => a - b); c.zone.append(h('div.enonce.court', `Combien de moutons ${quoi === 'd' ? 'DORÉS' : 'NOIRS'} ?`)); const bon = o.indexOf(r); c.dbg = { bon }; c.info('');
      const ch = c.chrono(5, () => c.fin({ ok: false, grav: .7, msg: `Il y en avait ${r}.` })); const g = c.boutons(o, (i, b) => { g.gele = true; ch.pause = true; const ok = i === bon; b.classList.add(ok ? 'juste' : 'faux'); g.bs[bon].classList.add('juste'); c.eclat(ok); c.fin({ ok, q: .6 + .4 * ch.reste / ch.total, grav: Math.abs(o[i] - r) > 1 ? .75 : .45, msg: ok ? 'Compte exact. Le cyclope pleure, d’un œil.' : `Raté : il y en avait ${r}.`, pause: 1000 }); }); });
  },
});
