'use strict';
/* Déroulé d'une partie : accueil, tirage du personnage, épreuves, sanctions, résultats. */
const NB = 18, ACTES = ['Acte I : l’échauffement', 'Acte II : ça se corse', 'Acte III : on ne rit plus'];
const TACTILE = matchMedia('(pointer: coarse)').matches;
const pause = ms => new Promise(ok => { let r = ms; const f = dt => { r -= dt; if (r <= 0) { Horloge.abonnes.delete(f); ok(); } }; Horloge.abonnes.add(f); });
const phase = p => document.body.dataset.phase = p;
const ecran = () => $('#ecran');
let RUN = null;

/* ——— Bouton d'attente : résout la promesse au clic, au doigt ou avec Entrée ——— */
const bouton = (txt, cls = 'principal') => { const b = h('button.' + cls, { type: 'button' }, txt); b.clic = new Promise(ok => b.onclick = () => { b.onclick = null; Son.init(); Son.jouer('clic'); ok(); }); return b; };
/* ——— Rideau de transition ——— */
async function rideau(f) { const r = $('#rideau'); r.className = 'ferme'; Son.jouer('swoosh'); await pause(REDUIT ? 60 : 330); await f(); await pause(40); r.className = 'ouvre'; pause(400).then(() => { if (r.className === 'ouvre') r.className = ''; }); }

/* ——— Bandeau du joueur ——— */
const HUD = {
  init() { $('#hud-pas').innerHTML = ''; for (let i = 0; i < NB; i++) $('#hud-pas').append(h('i')); this.tete('neutre'); $('#hud-nom').textContent = RUN.p.court; this.pv(); this.score(); },
  tete(e) { $('#hud-tete').innerHTML = portrait(RUN.p, niveauDegats(RUN.pv), e); $('#hud-tete').style.setProperty('--c', RUN.p.clair); },
  pv() { const v = Math.max(0, RUN.pv); $('#hud-pv').textContent = `${v} PV`; const b = $('#hud .vie'); b.style.setProperty('--v', v / 100); b.dataset.n = niveauDegats(v); },
  score() { $('#hud-score').textContent = nombre(RUN.score); const c = $('#hud-combo'); c.textContent = RUN.combo > 1 ? `Série × ${RUN.combo}` : 'points'; c.classList.toggle('chaud', RUN.combo > 2); },
  pas(i, cl) { const e = $('#hud-pas').children[i]; if (e) e.className = cl; },
};

/* ——— Programme d'une partie : jamais deux fois le même, jamais deux épreuves du même genre à la suite ——— */
const FAMILLE = { 'Pilotage': 'Coordination', 'Adaptation': 'Coordination', 'Timing': 'Précision', 'Dosage': 'Précision', 'Horloge interne': 'Précision', 'Coup d’œil': 'Précision', 'Dessin': 'Précision', 'Rotation mentale': 'Observation', 'Astuce': 'Observation', 'Mémoire visuelle': 'Mémoire', 'Attention visuelle': 'Observation', 'Illusion d’optique': 'Observation' };
const famille = j => FAMILLE[j.type] || j.type;
function programme() {
  const boss = JEUX.find(j => j.boss), autres = JEUX.filter(j => !j.boss); let l; for (let e = 0; e < 300; e++) { l = melange(autres).slice(0, NB - 1); if (l.every((j, i) => !i || famille(j) !== famille(l[i - 1]))) break; }
  const n = ri(6, 9), trous = melange([...Array(NB - 1).keys()]).slice(0, n).sort((a, b) => a - b), genres = melange([...Array(Math.ceil(n * .55)).fill(true), ...Array(n).fill(false)].slice(0, n)); const suite = [];
  l.push(boss); l.forEach((j, i) => { suite.push({ jeu: j, i }); const k = trous.indexOf(i); if (k >= 0) suite.push({ question: true, cit: genres[k], i }); }); return suite;
}
const difficulte = i => .08 + .92 * (i / (NB - 1)) ** .9;

/* ——— Accueil ——— */
async function accueil() {
  phase('menu'); document.body.dataset.acte = 1; Scene.setDecor('arene'); $('#panneau').hidden = true; RUN = null; const p = pick(PERSOS); Scene.entrer(p); Scene.perso.jouer(pick(['repos', 'danse', 'salut', 'nargue']), 'joie'); Scene.perso.placer(0, 0, 1);
  const e = ecran(); e.innerHTML = ''; e.className = 'accueil'; const nom = h('input', { id: 'nom', type: 'text', maxlength: 16, autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'go', placeholder: 'Ton nom ou un surnom' }); nom.value = Memoire.lire('nom', ''); nom.onblur = () => setTimeout(() => { scrollTo(0, 0); verifier(); }, 60);
  const go = h('button.principal.geant', { type: 'submit' }, 'Entrer dans l’arène'), erreur = h('p.erreur', { role: 'alert' });
  const f = h('form.depart', {}, h('label', { for: 'nom' }, 'Qui vient se faire humilier ?'), nom, erreur, go);
  e.append(h('div.affiche', {}, h('h1', {}, h('span', 'OLYMPO'), h('span', 'CALYPSE')), h('p.version', 'Version hardcore'), h('p.accroche', '18 épreuves tirées parmi 50. 100 points de vie. Une enclume.')), f, h('nav.liens', {}, h('button.second', { type: 'button', onclick: () => fenetre('Classement', c => Classement.afficher(c)) }, 'Classement'), h('button.second', { type: 'button', onclick: () => fenetre('Les règles', regles) }, 'Règles'), h('button.second', { type: 'button', onclick: () => fenetre('Le casting', casting) }, 'Personnages'), h('button.second', { type: 'button', onclick: () => fenetre('Réglages', reglages) }, 'Son')));
  placerMenu(); { setTimeout(() => { if (document.body.dataset.phase === 'menu') Comm.dire('accueil', { duree: 6000 }); }, 900); }
  if (Son.pret) Son.musique('menu'); await new Promise(ok => f.onsubmit = ev => { ev.preventDefault(); const n = nom.value.replace(/\s+/g, ' ').trim(); if (!n) { erreur.textContent = 'Il faut un nom à graver sur la tombe.'; nom.focus(); return; } Memoire.ecrire('nom', n); nom.blur(); Son.init(); Son.pret = true; Son.jouer('clic'); ok(); });
  return Memoire.lire('nom', '') || nom.value.trim();
}
const placerMenu = () => { const m = Scene.perso; if (m && document.body.dataset.phase === 'menu') { if (Scene.large) { m.placer(-Scene.W * .27, 0, 1.12); Scene.cam.y = 0; } else { m.placer(0, 0, .86); const f = $('.depart'); solA(f ? f.getBoundingClientRect().top + 4 : innerHeight * .5); } } };
/* Remonte la caméra pour que le sol arrive à une hauteur donnée de l'écran (téléphone). */
const solA = (px, po) => { const y = Math.max(0, (innerHeight * Scene.sol - px) / Scene.e); if (po) Scene.zoom(po, 260, { y }); else Scene.cam.y = y; };
addEventListener('resize', () => { placerMenu(); const n = $('#nom'); if (n && n === document.activeElement) n.scrollIntoView({ block: 'center' }); if (document.body.dataset.phase === 'jeu' && Scene.perso) Scene.perso.placer(Scene.cote, 0, 1); });

/* ——— Fenêtres ——— */
function fenetre(titre, remplir, fermerTxt = 'Fermer') {
  Son.init(); Son.jouer('clic'); const d = $('#pause'); d.innerHTML = ''; const corps = h('div.corps'); d.append(h('h2', titre), corps, h('button.principal', { type: 'button', onclick: () => { Son.jouer('clic'); d.close(); } }, fermerTxt)); remplir(corps); if (d.showModal) d.showModal(); else { d.open = true; d.setAttribute('open', ''); d.close = () => { d.removeAttribute('open'); d.open = false; if (d.onclose) d.onclose(); }; } d.scrollTop = 0; return d;
}
const regles = c => c.append(h('ul.regles', {}, ...[['100 points de vie.', 'À zéro, c’est fini.'], ['18 épreuves', 'par partie, tirées parmi 50, de plus en plus dures. La dernière est la pire.'], ['Des questions', 'tombent sans prévenir, dont beaucoup de « Qui a dit ça ? ». Toutes les citations sont réelles.'], ['Chaque erreur se paie.', 'Petite erreur, petite claque. Grosse erreur, météorite.'], ['Trois réussites de suite', 'rendent 4 points de vie et font grimper ton score.'], ['Le personnage est tiré au sort.', 'Aucun n’est avantagé. Ils sont tous également mauvais.']].map(([a, b]) => h('li', {}, h('strong', a), ' ' + b))));
const casting = c => c.append(h('div.casting', {}, ...PERSOS.map(p => h('article', {}, h('span.tete', { html: portrait(p, 0, 'neutre'), style: `--c:${p.clair}` }), h('div', {}, h('h3', p.nom), h('p.role', p.titre), h('p', p.histoire))))));
function reglages(c) {
  const b1 = h('button.second', { type: 'button' }), b2 = h('button.second', { type: 'button' }); const maj = () => { b1.textContent = Son.muet ? 'Sons coupés : les remettre' : 'Sons activés : les couper'; b2.textContent = Son.voix ? 'Voix du commentateur activée : la couper' : 'Voix du commentateur coupée : la remettre'; }; b1.onclick = () => { Son.basculer(); maj(); Son.jouer('ok'); }; b2.onclick = () => { Son.basculerVoix(); maj(); if (Son.voix) Son.dire('Je suis de retour. Désolé.'); }; maj(); c.append(h('div.pile', {}, b1, Son.voixPossible ? b2 : h('p.note', 'La voix du commentateur n’est pas disponible sur cet appareil.')));
}
$('#b-pause').onclick = () => { if (!RUN || RUN.fini) return; Horloge.gele = true; try { speechSynthesis.pause(); } catch { } document.body.classList.add('en-pause'); const d = fenetre('Pause', c => { reglages(c); $('.pile', c).append(h('button.second.danger', { type: 'button', onclick: () => location.reload() }, 'Abandonner cette partie')); }, 'Reprendre'); d.onclose = () => { d.onclose = null; Horloge.gele = false; document.body.classList.remove('en-pause'); try { speechSynthesis.resume(); } catch { } }; };
/* Téléphone couché ? On interroge le capteur du téléphone, jamais la forme de la page : le clavier la rétrécit et la ferait passer pour couchée. */
const estCouche = () => { if (!TACTILE || Math.min(screen.width, screen.height) > 500 || document.activeElement?.matches('input,textarea')) return false; const o = screen.orientation?.type || (typeof window.orientation === 'number' ? (Math.abs(window.orientation) === 90 ? 'landscape' : 'portrait') : ''); return o.startsWith('landscape') && innerWidth > innerHeight; };
const verifier = () => { const v = estCouche(); Horloge.couche = v; document.body.classList.toggle('couche', v); if (!$('#pause').open) Horloge.gele = v; }; for (const [c, t] of [[window, 'resize'], [window, 'orientationchange'], [screen.orientation, 'change']]) c?.addEventListener?.(t, () => { verifier(); setTimeout(verifier, 350); }); verifier();

/* ——— Tirage au sort du personnage ——— */
async function tirage(nom) {
  phase('tirage'); Comm.taire(); Scene.cam.y = 0; const e = ecran(); e.className = 'tirage'; e.innerHTML = ''; const dern = Memoire.lire('dernierPerso', ''), p = pick(PERSOS.filter(x => x.id !== dern)); Memoire.ecrire('dernierPerso', p.id); if (Scene.perso) { Scene.perso.retirer(); Scene.perso = null; }
  const roue = h('div.roue'), bande = h('div.bandeau'); roue.append(bande); const t = h('p.surtitre', `${nom}, le sort t’attribue…`); e.append(t, roue); const L = []; while (L.length < 22) L.push(...melange(PERSOS)); L.length = 22; L.push(p, pick(PERSOS)); L.forEach(q => bande.append(h('div', { html: portrait(q, 0, 'neutre'), style: `--c:${q.clair}` })));
  const po = new Portee(); let der = 0; await po.animer(REDUIT ? 200 : 2300, x => { bande.style.transform = `translateX(calc(${-x * 22} * var(--case)))`; const n = Math.floor(x * 22 + .5); if (n !== der) { der = n; Son.jouer('tic'); } }, 'out'); Son.jouer('gong'); roue.classList.add('fini'); await po.attendre(260);
  t.textContent = `${nom}, tu seras`; const b = bouton('Que le massacre commence'); e.append(h('div.fiche', {}, h('h2', p.nom), h('p.role', p.titre), h('p', p.histoire), h('p.cri', p.cri), b)); b.focus({ preventScroll: true }); Son.dire(`${p.nom}. ${p.titre}`); await b.clic; po.fermer(); e.innerHTML = ''; return p;
}

/* ——— Verdict affiché sur la scène ——— */
async function verdict(ok, titre, detail, pts, ms = 1250) {
  const v = $('#verdict'); v.className = ok ? 'ok' : 'ko'; v.innerHTML = ''; v.append(h('b', titre)); if (detail) v.append(h('p', detail)); if (pts) v.append(h('span', pts)); void v.offsetWidth; v.classList.add('vu');
  const po = new Portee(); await new Promise(f => { po.apres(ms, f); po.ecouter(window, 'pointerdown', e => { if (!e.target.closest('#hud')) f(); }); po.ecouter(window, 'keydown', e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); f(); } }); }); po.fermer(); v.classList.remove('vu');
}
const cacherPanneau = () => { Scene.cam.y = 0; $('#panneau').hidden = true; document.body.classList.remove('joue'); };

/* ——— Conséquences d'une réponse ——— */
async function reussite(pts, titre, msg, q, quiz) {
  RUN.combo++; RUN.serie = Math.max(RUN.serie, RUN.combo); const g = Math.round(pts * (1 + .1 * Math.min(10, RUN.combo - 1))); RUN.score += g; let soin = 0; if (RUN.combo % 3 === 0 && RUN.pv < 100) { soin = Math.min(4, 100 - RUN.pv); RUN.pv += soin; } HUD.score(); HUD.pv(); HUD.tete('joie'); const m = Scene.perso; m.degats(niveauDegats(RUN.pv)); m.jouer(q > .85 ? 'triomphe' : 'joie', 'joie'); if (q > .85) Scene.jeter('conf', m.x, -330, 26, { force: .5, g: .0006, vie: 1500 }); if (soin) Son.jouer('fanfare');
  if (!quiz) Comm.dire(soin ? 'serie' : q > .92 ? 'parfait' : 'bien', { duree: 3400 }); await verdict(true, titre, msg, `+${nombre(g)}${soin ? ` · +${soin} PV` : ''}`, 1300); m.jouer('repos', 'neutre'); HUD.tete('neutre');
}
async function punition(deg, titre, msg, quiz) {
  RUN.combo = 0; HUD.score(); const n = deg <= 6 ? 1 : deg <= 12 ? 2 : deg <= 20 ? 3 : 4, m = Scene.perso, s = choisirSanction(n), pv = RUN.pv; RUN.sanctions++; if (deg > RUN.pire.deg) RUN.pire = { deg, nom: s.nom }; m.jouer('peur', 'peur'); HUD.tete('peur'); await verdict(false, titre, msg, '', quiz ? 700 : 1200);
  const appliquer = () => { RUN.pv = Math.max(0, pv - deg); HUD.pv(); HUD.tete('douleur'); $('#hud').classList.remove('choc'); void $('#hud').offsetWidth; $('#hud').classList.add('choc'); }; const it = pause(620).then(appliquer); await Cine.sanction(s, m, deg); await it; m.degats(niveauDegats(RUN.pv)); m.jouer('repos', 'neutre'); HUD.tete(RUN.pv > 20 ? 'neutre' : 'peur'); if (RUN.pv > 0) Comm.dire(RUN.pv <= 15 ? 'critique' : quiz ? 'quizKo' : 'rate' + n, { duree: 4200 });
}

/* ——— Une épreuve ——— */
async function epreuve({ jeu, i }) {
  const d = RUN.d ?? difficulte(i), a = Math.floor(i / 6) + 1; if (a !== RUN.acte) { RUN.acte = a; document.body.dataset.acte = a; Son.musique('acte' + a); if (a > 1) await annonceActe(a); else Comm.dire('debut', { duree: 5000 }); } if (jeu.boss) Comm.dire('boss', { duree: 6000 }); HUD.pas(i, 'ici');
  const z = $('#zone'), b = bouton('Je suis prêt'); z.innerHTML = ''; z.className = 'zone carte' + (jeu.boss ? ' carte-boss' : ''); $('#info-jeu').textContent = `Épreuve ${i + 1} sur ${NB}`; $('#chrono i').style.transform = 'scaleX(1)'; $('#chrono').classList.remove('presse'); z.append(h('span.genre', jeu.type), h('h2', jeu.nom), h('p.but', jeu.but), h('p.geste', TACTILE ? jeu.tactile : jeu.clavier === 'Souris ou écran tactile' ? 'Clique avec la souris' : /Souris|souris/.test(jeu.clavier) || /^(Touches|Espace|Flèches|Martèle)/.test(jeu.clavier) && !/^Touche/.test(jeu.tactile) ? jeu.clavier : `${jeu.clavier}, ou clique`), b); document.body.classList.remove('joue'); $('#panneau').hidden = false; b.focus({ preventScroll: true }); if (!Scene.large) solA($('#panneau').offsetTop + 4, new Portee()); await b.clic;
  Comm.taire(); try { speechSynthesis.cancel(); } catch { } document.body.classList.add('joue'); const r = await lancerJeu(jeu, d, z); cacherPanneau(); HUD.pas(i, r.ok ? 'ok' : 'ko'); RUN.vues = i + 1;
  if (r.ok) { RUN.reussies++; await reussite((300 + 700 * d) * (.5 + .5 * r.q), r.q > .92 ? 'Parfait !' : r.q > .6 ? 'Réussi !' : 'De justesse !', r.msg, r.q); }
  else { const base = jeu.boss ? 46 : 9 + 34 * d; await punition(Math.max(2, Math.round(base * (.45 + .55 * r.grav))), jeu.boss ? 'Coupable !' : 'Raté !', r.msg); }
}
async function annonceActe(a) {
  const v = h('div.acte', {}, h('span', ACTES[a - 1].split(' : ')[0]), h('b', ACTES[a - 1].split(' : ')[1])); document.body.append(v); Son.jouer('gong'); Scene.secouer(14); Comm.dire('acte' + a, { duree: 5200 }); await pause(1700); v.remove();
}
async function interrogation({ cit, i }) {
  const d = RUN.d ?? difficulte(i), q = tirerQuestion(cit, d, RUN.deja); RUN.deja.push(q.q); $('#zone').innerHTML = ''; $('#panneau').hidden = false; document.body.classList.add('joue'); Comm.taire(); Son.jouer('bip', 7); $('#panneau').classList.remove('question'); void $('#panneau').offsetWidth; $('#panneau').classList.add('question'); const r = await poserQuestion(q, d, $('#zone')); $('#panneau').classList.remove('question'); cacherPanneau(); RUN.qTot++;
  if (r.ok) { RUN.qOk++; await reussite(200 + 300 * r.q, 'Exact !', '', r.q, true); } else await punition(Math.round(6 + 13 * d), r.grav < 1 ? 'Trop tard !' : 'Faux !', '', true);
}

/* ——— Titres honorifiques ——— */
function titreFinal() {
  const L = [], q = RUN.qTot ? RUN.qOk / RUN.qTot : 0; if (RUN.gagne) return pick(RUN.pv >= 70 ? ['Demi-dieu certifié conforme', 'Légende franchement agaçante'] : RUN.pv <= 15 ? ['Survivant par erreur administrative', 'Vainqueur en kit'] : ['Terreur de l’Olympe', 'Héros, avec justificatifs']);
  if (RUN.vues <= 3) L.push('Casse-croûte de Cerbère', 'Touriste de l’Olympe'); else if (RUN.vues <= 7) L.push('Stagiaire de l’Olympe', 'Figurant numéro 4'); else if (RUN.vues <= 11) L.push('Figurant avec réplique', 'Héros à mi-temps'); else if (RUN.vues < NB) L.push('Presque légende', 'Demi-dieu, l’autre moitié'); else L.push('Condamné magnifique'); if (RUN.qTot >= 4 && q === 1) L.push('Encyclopédie cabossée'); if (RUN.qTot >= 3 && q === 0) L.push('Porte-parole du gouvernement'); if (RUN.serie >= 7) L.push('Génie intermittent'); return pick(L);
}

/* ——— Résultats ——— */
async function resultats() {
  phase('fin'); const titre = titreFinal(), taux = RUN.qTot ? Math.round(RUN.qOk / RUN.qTot * 100) : 0, ligne = { id: RUN.id, nom: RUN.nom, perso: RUN.p.id, score: Math.round(RUN.score), reussies: RUN.reussies, pv: Math.max(0, RUN.pv), taux, gagne: RUN.gagne, titre, date: new Date().toISOString() }; Son.musique('menu');
  const e = ecran(); e.innerHTML = ''; e.className = 'fin'; const stat = (v, t) => h('div', {}, h('b', v), h('span', t)), re = bouton('Rejouer'), acc = bouton('Accueil', 'second'), part = h('button.second', { type: 'button', onclick: () => partager(ligne, part) }, 'Défier la famille');
  const cl = h('section.tableau', {}, h('h2', 'Classement familial')); const sc = h('b.gros', '0');
  e.append(h('section.bilan', {}, h('div.tete', { html: portrait(RUN.p, RUN.gagne ? niveauDegats(RUN.pv) : 4, RUN.gagne ? 'joie' : 'ko'), style: `--c:${RUN.p.clair}` }), h('p.surtitre', `${RUN.nom} · ${RUN.p.nom}`), h('h1', titre), sc, h('span.leg', 'points'), h('div.stats', {}, stat(`${RUN.reussies}/${NB}`, 'épreuves réussies'), stat(`${Math.max(0, RUN.pv)}`, 'PV restants'), stat(RUN.qTot ? `${taux} %` : 'Aucune', RUN.qTot ? 'bonnes réponses' : 'question posée'), stat(`${RUN.serie}`, 'meilleure série')), h('p.fait', RUN.pire.deg ? `Pire moment : « ${RUN.pire.nom} », −${RUN.pire.deg} PV.` : 'Aucune sanction. Les juges demandent un contrôle.'), h('div.actions', {}, re, part, acc)), cl); e.scrollTop = 0;
  const po = new Portee(); po.animer(1300, x => sc.textContent = nombre(RUN.score * x)); if (RUN.gagne) Son.jouer('fanfare'); const t = Classement.afficher(cl, ligne); Classement.envoyer(ligne).then(() => t.dessiner()); re.focus({ preventScroll: true }); const suite = await Promise.race([re.clic.then(() => true), acc.clic.then(() => false)]); po.fermer(); return suite;
}
async function partager(l, b) {
  const lien = location.origin + location.pathname, txt = l.gagne ? `J’ai vaincu Olympocalypse avec ${nombre(l.score)} points (« ${l.titre} »). À toi, si tu l’oses :` : `${nombre(l.score)} points à Olympocalypse, titre obtenu : « ${l.titre} ». Fais mieux :`;
  try { if (navigator.share && TACTILE) { await navigator.share({ title: 'Olympocalypse', text: txt, url: lien }); return; } await navigator.clipboard.writeText(`${txt} ${lien}`); b.textContent = 'Message copié, colle-le où tu veux'; } catch (e) { if (e.name !== 'AbortError') { b.replaceWith(h('textarea', { readonly: '', rows: 3 }, `${txt} ${lien}`)); } }
}

/* ——— La partie ——— */
async function partie(nom) {
  Son.musique(null); const p = await tirage(nom); RUN = { id: (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)), nom, p, pv: 100, score: 0, combo: 0, serie: 0, reussies: 0, vues: 0, qOk: 0, qTot: 0, sanctions: 0, pire: { deg: 0 }, deja: [], acte: 0, gagne: false }; HUD.init(); phase('cine'); await Cine.entree(p);
  await rideau(() => { Scene.parts = []; Scene.setDecor('arene'); phase('jeu'); Scene.perso.degats(0); Scene.perso.placer(Scene.cote, 0, 1); Scene.perso.jouer('repos', 'neutre'); }); RUN.suite = programme();
  for (const e of RUN.suite) { if (e.question) await interrogation(e); else await epreuve(e); if (RUN.pv <= 0) break; }
  RUN.fini = true; RUN.gagne = RUN.pv > 0; Comm.taire(); Son.musique(null); if (RUN.gagne) { RUN.score += 2000 + RUN.pv * 20; await Cine.victoire(p); } else await Cine.ko(p, nom);
  let encore; await rideau(async () => { phase('fin'); Scene.setDecor(RUN.gagne ? 'paradis' : 'arene'); if (Scene.large) Scene.perso.placer(-Scene.W * .385, 0, .92); encore = resultats(); }); return encore;
}
(async function () {
  if (VIEUX) await adapterVieux().catch(() => { }); $('#styx').innerHTML = STYX; Scene.init(); await Promise.race([document.fonts.ready.then(() => document.fonts.load('20px Lilita')).catch(() => {}), new Promise(ok => setTimeout(ok, 2500))]); document.body.classList.add('pret'); let nom = null;
  for (; ;) { if (!nom) nom = await accueil(); const encore = await partie(nom); ecran().innerHTML = ''; if (!encore) nom = null; }
})().catch(e => { console.error(e); const s = $('#ecran'); s.className = 'accueil'; s.innerHTML = ''; document.body.classList.add('pret'); s.append(h('div.depart', {}, h('label', 'Le jeu a trébuché tout seul.'), h('button.principal', { type: 'button', onclick: () => location.reload() }, 'Relancer le jeu'))); });
