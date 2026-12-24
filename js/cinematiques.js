'use strict';
/* Cinématiques : une entrée par personnage, la mort et la victoire. */
const ENTREES = {
  /* Jean-Zeus : descente majestueuse sur nuage… jusqu'à la coupure. */
  async nuage(po, m, S, dire) {
    m.placer(0, -S.H); m.jouer('triomphe', 'fier'); const n = S.acc('nuage', { x: 0, y: -S.H }, 'fond'); dire('OLYMPE — ZONE DE COUPURE'); Son.jouer('choeur');
    await po.animer(1500, e => { m.y = mix(-S.H, -190, e); n.pose({ y: m.y + 6 }); }, 'out'); await po.attendre(500);
    Son.jouer('electrique'); m.jouer('question', 'surprise'); for (let i = 0; i < 4; i++) { S.flash('#FFE34D', 90); n.pose({ op: i % 2 ? 1 : .3 }); await po.attendre(110); } n.pose({ op: 0 }); S.jeter('fumee', 0, -180, 10, { force: .3, coul: '#fff', g: 0 });
    dire('Facture n° 36 000 : impayée.'); m.jouer('fige', 'peur'); await po.attendre(420); m.jouer('chute', 'peur'); Son.jouer('sifflet'); await po.animer(330, e => m.y = mix(-190, 0, e), 'in'); m.jouer('ecrase', 'ko'); Son.jouer('lourd'); S.secouer(18); await po.attendre(420); Son.jouer('boing'); m.jouer('triomphe', 'fier'); S.flash('#FFE34D', 400); Son.jouer('explosion'); S.jeter('etoile', 60, -300, 16, { force: .7, coul: '#FFE34D', taille: 14 });
  },
  /* Germaine : le fauteuil se retourne, un client se pétrifie. */
  async fauteuil(po, m, S, dire) {
    dire('SALON « PIERRE & CHEVEUX »'); m.placer(0, 0); m.opacite = 0; const c = S.acc('chaise', { x: 0, y: 0, ech: 1.02 }); Son.jouer('swoosh'); await po.attendre(620); await po.animer(520, e => c.pose({ sx: Math.cos(e * Math.PI / 2) }), 'in'); c.pose({ op: 0 }); m.opacite = 1; m.jouer('salut', 'joie'); await po.animer(330, e => { m.ech = 1; m.face = Math.max(.05, e); }, 'out'); m.face = 1; Son.parler(m.p.voix, 6);
    dire('« Et avec ça, on fait quoi ? Une frange ? »'); await po.attendre(1000); const t = S.acc('mouton', { x: S.W / 2 + 90, y: -42, ech: 1.2 }); await t.va(po, 620, { x: 170 }); m.jouer('question', 'fier'); Son.jouer('laser'); S.flash('#B9F27C', 260); const g = S.acc('<g><path d="M-52,4 Q-64,-22 -38,-32 Q-24,-54 0,-44 Q26,-56 38,-32 Q62,-22 50,4 Q44,28 18,24 Q0,34 -18,24 Q-46,28 -52,4Z M-34,16 V42 H-22 V20 M14,20 V42 H30 V16" fill="#AEBDCB"/><path d="M-46,-22 Q-78,-30 -80,-6 Q-80,16 -58,14 Q-42,10 -46,-22Z" fill="#8D99A6"/></g>', { x: 170, y: -42, ech: 1.2 }); t.fin(); Son.jouer('metal'); await po.attendre(330); dire('Le client est ravi. Il ne dit rien.'); g.va(po, 200, { rot: 5 });
    await po.attendre(500);
  },
  /* Anoubis : film noir, brouillard, et la fameuse dernière question. */
  async brume(po, m, S, dire) {
    $('#monde').classList.add('noiretblanc'); dire('MEMPHIS, 23 H 47. IL PLEUT. ÉVIDEMMENT.'); m.placer(S.W / 2 + 90, 0); m.face = -1; m.jouer('marche', 'pense'); for (let i = 0; i < 8; i++) S.jeter('fumee', rnd(-330, 330), rnd(-40, 0), 1, { force: .06, coul: '#C9CEDB', g: 0, taille: 34, vie: 5200 });
    await po.animer(1500, e => m.x = mix(S.W / 2 + 90, -30, e), 'lin'); m.jouer('fige', 'neutre'); await po.attendre(330); m.jouer('marche', 'pense'); await po.animer(620, e => m.x = mix(-30, -150, e), 'lin'); Son.jouer('gong'); m.face = 1; m.jouer('question', 'surprise'); dire('« Ah ! Une dernière question… »'); Son.parler(m.p.voix, 5); await po.attendre(900); $('#monde').classList.remove('noiretblanc'); S.flash('#fff', 300); Son.jouer('fanfare'); await po.animer(420, e => m.x = mix(-150, 0, e)); m.jouer('nargue', 'fier');
  },
  /* Brünhilde : à cheval sur un classeur à réaction. */
  async dossiers(po, m, S, dire) {
    dire('VALHALLA, DIRECTION DES GRANDES ENTREPRISES'); m.placer(-S.W / 2 - 200, -330); m.jouer('assis', 'rage'); m.sansOmbre = true; const a = S.acc('classeur', { x: -999, y: -330, ech: 1.25 }, 'fond'); a.sx = -1; Son.jouer('train');
    const vol = (x, y, r = 0) => { m.x = x; m.y = y; m.rot = r; a.pose({ x, y: y - 62, rot: r }); if (Math.random() < .6) S.jeter('feuille', x - 70, y - 50, 1, { force: .25, coul: '#fff', g: .0005, taille: 9, vie: 1400 }); };
    await po.animer(1100, e => vol(mix(-S.W / 2 - 200, S.W / 2 + 200, e), -330 + Math.sin(e * 6) * 40, -8), 'lin'); m.face = -1; a.sx = 1; Son.jouer('swoosh'); await po.animer(900, e => vol(mix(S.W / 2 + 200, 0, e), mix(-420, -120, e), 6), 'out'); m.face = 1; a.va(po, 620, { x: -S.W, y: -420, rot: 30 }, 'in'); m.jouer('chute', 'rage'); await po.animer(180, e => m.y = mix(-120, 0, e), 'in'); m.rot = 0; m.sansOmbre = false; Son.jouer('lourd'); S.secouer(16); S.jeter('feuille', 0, -20, 22, { force: .9, coul: '#fff', taille: 11, vie: 1700 }); m.jouer('triomphe', 'rage'); await po.attendre(330);
    const t = S.acc('tampon', { x: 130, y: -S.H, ech: .8 }); await t.va(po, 230, { y: -190 }, 'in'); Son.jouer('poing'); S.secouer(12); const r = S.acc(`<g transform="rotate(-12)"><rect x="-120" y="-32" width="240" height="60" rx="8" fill="#FFF4DF" stroke="#E0352F" stroke-width="8"/><text y="14" font-size="42" font-family="Lilita" text-anchor="middle" fill="#E0352F" stroke="none">REDRESSÉ</text></g>`, { x: 130, y: -186 }); t.va(po, 260, { y: -S.H - 80 }, 'in'); await po.attendre(700); r.fin();
  },
  /* Minos : le labyrinthe devient dancefloor. */
  async disco(po, m, S, dire) {
    dire('CNOSSOS. SAMEDI SOIR.'); m.placer(0, 0); m.face = -1; m.jouer('fige', 'fier'); document.body.classList.add('noir'); const b = S.acc('facettes', { x: 0, y: -S.H - 100, ech: .9 }, 'fond'); await po.attendre(620); Son.jouer('tambour'); await b.va(po, 700, { y: -S.H * S.sol + 110 }, 'rebond'); document.body.classList.remove('noir'); S.flash('#FF9F1C', 300); Son.musique('acte2'); m.face = 1; m.jouer('danse', 'joie'); dire('« Ça fait 900 ans que j’attends un public. »');
    const fin = po.tick(dt => { b.pose({ rot: Math.sin(Horloge.t / 500) * 6 }); if (Math.random() < .1) S.jeter('etoile', rnd(-260, 260), rnd(-500, -200), 1, { force: .05, g: 0, taille: 10, vie: 600 }); }); await po.attendre(2300); Son.jouer('meuh'); m.jouer('triomphe', 'rire'); m.expr = 'joie'; S.secouer(8); await po.attendre(420); fin();
  },
  /* La Cléopatronne : bureau, stores, fauteuil, silence. */
  async bureau(po, m, S, dire) {
    dire('RIVE DROITE DU NIL. BUREAU DES AFFAIRES FAMILIALES.'); m.placer(0, 0); m.opacite = 0; const c = S.acc('chaise', { x: 0, y: 0, ech: 1.08 }); S.cam.z = 1.25; Son.jouer('gong'); await S.zoom(po, 1300, { z: 1 }); await po.animer(620, e => c.pose({ sx: Math.cos(e * Math.PI / 2) }), 'in'); c.fin(); m.opacite = 1; m.jouer('repos', 'fier'); await po.animer(420, e => m.face = Math.max(.05, e), 'out'); m.face = 1;
    dire('« Tu viens chez moi le jour du mariage de mon chat… »'); Son.parler(m.p.voix, 7); await po.attendre(1500); const p = S.acc('poisson', { x: 60, y: -S.H - 60, rot: 70, ech: .9 }); Son.jouer('sifflet'); await p.va(po, 330, { y: -30 }, 'in'); Son.jouer('splat'); S.secouer(8); m.jouer('question', 'surprise'); dire('« …et le cadeau, c’est du mulet ? »'); await po.attendre(1000); m.jouer('triomphe', 'fier');
  },
  /* Neptunor : arrivée du futur en sphère, étanchéité non garantie. */
  async sphere(po, m, S, dire) {
    dire('AN 3000 → AN 2026. FOND DE L’OCÉAN.'); m.placer(0, 0); m.opacite = 0; for (let i = 0; i < 5; i++) { S.flash('#7CF5E6', 110); Son.jouer('electrique'); S.jeter('etoile', rnd(-150, 150), rnd(-300, -40), 4, { force: .4, coul: '#7CF5E6' }); await po.attendre(150); }
    const b = S.acc('sphere', { x: 0, y: -140, ech: .05 }); Son.jouer('monte'); await b.va(po, 420, { ech: 1.15 }, 'dos'); m.opacite = 1; m.jouer('accroupi', 'neutre'); await po.attendre(420); Son.jouer('plouf'); b.va(po, 260, { ech: 1.7, op: 0 }); S.jeter('rond', 0, -140, 26, { force: .5, coul: ['#BDF0FF', '#7CF5E6'], g: -.0006, taille: 15, vie: 1600 }); await po.attendre(520); m.jouer('fige', 'fier'); Son.jouer('metal'); dire('« Donne-moi tes palmes, ton tuba et ta serviette. »'); Son.parler(m.p.voix, 7); await po.attendre(1300);
    const f = po.tick(() => { if (Math.random() < .5) S.jeter('goutte', 44, -150, 1, { angle: -.3, ouv: .2, force: .5, coul: '#BDF0FF', taille: 10 }); }); m.jouer('peur', 'surprise'); await po.attendre(420); const d = S.acc('canardbain', { x: 30, y: -150 }); Son.jouer('canard'); await po.animer(520, e => d.pose({ x: 30 + e * 160, y: -150 - Math.sin(e * Math.PI) * 130 + e * 146, rot: e * 360 }), 'lin'); await po.attendre(330); f(); m.jouer('danse', 'fier'); await po.attendre(420);
  },
  /* Icare Bernard : plan de vol non respecté. */
  async crash(po, m, S, dire) {
    dire('CASCADE N° 48. UNE SEULE PRISE.'); m.placer(-S.W / 2 - 150, -S.H * .55); m.jouer('danse', 'joie'); m.sansOmbre = true; Son.jouer('train'); await po.animer(950, e => { m.x = mix(-S.W / 2 - 150, S.W / 2 + 150, e); m.y = -S.H * .55 + Math.sin(e * 9) * 30; m.rot = 70; if (Math.random() < .5) S.jeter('plume', m.x - 60, m.y - 130, 1, { force: .2, coul: '#fff', g: .0004, vie: 1500, taille: 13 }); }, 'lin'); await po.attendre(200); Son.jouer('sifflet'); m.jouer('chute', 'peur');
    dire('« Tout est sous contrô— »'); await po.animer(560, e => { m.x = mix(S.W / 2 + 100, 0, e); m.y = mix(-S.H, 0, e); m.rot = e * -500; }, 'in'); m.opacite = 0; m.rot = 0; Son.jouer('explosion'); S.secouer(30); S.flash('#fff', 220); const c = S.acc('cratere', { x: 0, y: 4, ech: 1.3 }, 'fond'); S.jeter('fumee', 0, -10, 16, { force: .55, coul: '#A9C97A', g: 0, taille: 19 }); S.jeter('plume', 0, -80, 22, { force: .8, coul: '#fff', g: .0004, vie: 2000, taille: 15 }); await po.attendre(850);
    const e0 = m.ech; m.opacite = 1; m.sansOmbre = false; m.jouer('salut', 'joie'); Son.jouer('monte'); await po.animer(420, e => { m.ech = e0 * Math.max(.05, e); }, 'dos'); dire('« C’était prévu. »'); Son.parler(m.p.voix, 4); await po.attendre(700); m.jouer('triomphe', 'fier'); c.va(po, 300, { op: 0 });
  },
  /* Titou Golio : démonstration publique, effets secondaires compris. */
  async foire(po, m, S, dire) {
    dire('PLACE DU MARCHÉ. STAND NON DÉCLARÉ.'); m.placer(-S.W / 2 - 120, 0); m.jouer('marche', 'fier'); Son.jouer('tambour'); await po.animer(1200, e => m.x = mix(-S.W / 2 - 120, 0, e), 'lin');
    m.jouer('salut', 'joie'); Son.parler(m.p.voix, 7); dire('« Approchez ! Mon élixir soigne tout, sauf les clients ! »'); await po.attendre(1300);
    m.objet(false); m.jouer('question', 'joie'); const f = S.acc(`<g>${FLACON}</g>`, { x: 74, y: -250, ech: 1 }); Son.jouer('monte'); await f.va(po, 420, { y: -330, ech: 2.1 }, 'dos'); dire('« Regardez, j’en bois moi-même. »'); await po.attendre(850);
    await f.va(po, 330, { x: 22, y: -262, ech: 1, rot: -115 }); Son.jouer('plouf'); m.jouer('fige', 'surprise'); S.jeter('rond', 0, -215, 8, { force: .25, coul: ['#5FE04A', '#D6FFC9'], g: -.0006, taille: 9, vie: 900 }); await po.attendre(420); f.fin(); m.jouer('peur', 'peur'); Son.jouer('electrique'); dire('« Tiens. Ça, c’est nouveau. »');
    for (let i = 0; i < 6; i++) { S.flash(['#5FE04A', '#FF8AC2', '#FFD21F'][i % 3], 100); S.jeter('fumee', 0, -300, 2, { force: .2, coul: ['#5FE04A', '#FF8AC2'], g: 0, taille: 16 }); await po.attendre(120); }
    Son.jouer('explosion'); S.secouer(24); S.flash('#fff', 260); S.jeter('fumee', 0, -230, 18, { force: .6, coul: ['#5FE04A', '#FF8AC2', '#FFD21F', '#2FD0C4'], g: 0, taille: 22 }); S.jeter('etoile', 0, -260, 18, { force: .8, coul: ['#FFD21F', '#FF8AC2'], taille: 13 }); m.jouer('sonne', 'ko'); await po.attendre(850);
    dire('Effet secondaire n° 1 : la coiffure.'); m.objet(true); Son.jouer('boing'); m.jouer('triomphe', 'fier'); await po.attendre(900);
  },
};

const Cine = {
  /* Lance une séquence avec bandes noires ; on peut toujours la passer. */
  async jouer(f, { decor, court } = {}) {
    const po = new Portee(), leg = $('#legende'), pass = $('#passer'); document.body.classList.add('cine'); if (court) document.body.classList.add('cine-courte'); leg.textContent = ''; const dire = t => { leg.textContent = typo(t); leg.classList.remove('surgit'); void leg.offsetWidth; leg.classList.add('surgit'); };
    pass.hidden = !!court; const saut = () => { po.vitesse = 60; }; pass.onclick = saut; po.ecouter(window, 'keydown', e => { if (['Enter', 'Escape', ' '].includes(e.key) && !e.repeat) { e.preventDefault(); saut(); } }); if (court) po.ecouter($('#clic-cine'), 'pointerdown', saut);
    if (decor) Scene.setDecor(decor); try { await f(po, Scene.perso, Scene, dire); } catch (e) { console.error(e); } po.fermer(); pass.hidden = true; document.body.classList.remove('cine', 'cine-courte', 'noir', 'rouge', 'dore'); $('#monde').classList.remove('noiretblanc'); leg.textContent = '';
    const m = Scene.perso; if (m) { m.rot = 0; m.y = 0; m.opacite = 1; m.sansOmbre = false; m.face = 1; m.ech = 1; }
    Scene.nettoyer();
  },
  async entree(p) {
    const m = Scene.entrer(p); m.placer(0, 0);
    await this.jouer(async (po, m, S, dire) => {
      await ENTREES[p.entree](po, m, S, dire);
      dire(''); const t = $('#titre-perso'); t.innerHTML = ''; t.append(h('b', p.nom), h('span', p.titre)); t.style.setProperty('--c', p.clair); t.classList.add('vu'); Son.jouer('fanfare'); Son.dire(`${p.nom} ! ${p.titre}.`); S.secouer(10); await po.attendre(2300); t.classList.remove('vu');
    }, { decor: p.entree });
    $('#titre-perso').classList.remove('vu');
  },
  async sanction(s, m, degats) {
    let ret; await this.jouer(async (po, m, S) => { m.placer(S.cote, 0, 1); Comm.titreSanction(s.nom, degats); await s.f(po, m, S); }, { court: true });
    m.placer(Scene.cote, 0, 1); return ret;
  },
  async ko(p, nomJoueur) {
    await this.jouer(async (po, m, S, dire) => {
      m.placer(0, 0); m.jouer('sonne', 'ko'); dire('Attendez… il tient debout ?'); Son.jouer('tambour'); await po.attendre(1100); dire('Non.'); m.jouer('ko', 'ko'); Son.jouer('lourd'); S.secouer(16); await po.attendre(620);
      const t = S.acc('tombe', { x: 0, y: -S.H - 60, ech: 1.15 }); await t.va(po, 420, { y: 0 }, 'in'); m.opacite = 0; Son.jouer('lourd'); S.secouer(22); S.jeter('fumee', 0, 0, 12, { force: .45, coul: '#FFE2A3', g: 0, taille: 18 }); Son.jouer('trombone'); dire(`« ${p.ko} »`); await po.attendre(900);
      const a = S.acc(`<g opacity=".8" ${TRAIT}><path d="M-46,60 Q-60,-20 0,-20 Q60,-20 46,60 L30,44 L14,62 L0,46 L-14,62 L-30,44Z" fill="#fff"/>${E(0, -112, 40, 10, 'none', 'stroke="#FFD21F" stroke-width="8"')}<g transform="translate(0 -4) scale(.72)">${teteSVG(p, 0, 'dort')}</g></g>`, { x: 0, y: -120, op: 0 }); Son.jouer('choeur'); await po.animer(1500, e => a.pose({ y: -150 - e * 420, x: Math.sin(e * 9) * 40, op: Math.min(1, e * 4) }), 'lin');
    }, { decor: 'arene' });
  },
  async victoire(p) {
    await this.jouer(async (po, m, S, dire) => {
      m.placer(0, -S.H); m.jouer('triomphe', 'joie'); Son.jouer('choeur'); dire('Impossible. Il doit y avoir une erreur.'); const n = S.acc('nuage', { x: 0, y: -S.H }, 'fond'); await po.animer(1500, e => { m.y = mix(-S.H, -60, e); n.pose({ y: m.y + 8 }); }, 'out'); const c = S.acc('couronne', { x: 0, y: -S.H - 80, ech: 1.2 }); await c.va(po, 700, { y: m.y - (m.p.id === 'minotaure' ? 340 : 318) }, 'rebond'); Son.jouer('metal'); const k = S.acc('coupe', { x: 130, y: -S.H, ech: 1.3 }); k.va(po, 700, { y: -50 }, 'rebond'); Son.jouer('fanfare'); Son.jouer('foule'); dire('L’Olympe s’incline. À contrecœur.');
      for (let i = 0; i < 9; i++) { S.jeter('conf', rnd(-S.W / 2, S.W / 2), -S.H * S.sol, 24, { force: .5, vie: 2600, g: .0005, taille: 14 }); if (i % 2) { S.jeter('etoile', rnd(-220, 220), rnd(-480, -300), 14, { force: .6, taille: 14 }); Son.jouer('tir'); } await po.attendre(330); }
    }, { decor: 'paradis' });
  },
};

/* ——— Gaspard Styx, commentateur ——— */
const STYX = `<svg viewBox="-60 -70 120 130" aria-hidden="true"><g ${TRAIT}><path d="M-50,60 Q-52,22 0,20 Q52,22 50,60Z" fill="#23132E"/><path d="M-14,22 L0,44 L14,22Z" fill="#fff"/><path d="M-20,26 L0,34 L20,26 L20,44 L0,36 L-20,44Z" fill="#E0352F" stroke-width="4"/><path d="M-40,-20 Q-42,-62 0,-62 Q42,-62 40,-20 Q38,2 24,6 L22,20 L-22,20 L-24,6 Q-38,2 -40,-20Z" fill="#FFF4DF"/><ellipse cx="-16" cy="-20" rx="11" ry="12" fill="#23132E"/><ellipse cx="16" cy="-20" rx="11" ry="12" fill="#23132E"/><circle class="pup" cx="-13" cy="-19" r="4" fill="#FFD21F" stroke="none"/><circle class="pup" cx="19" cy="-19" r="4" fill="#FFD21F" stroke="none"/><path d="M-4,0 L0,-7 L4,0" fill="none" stroke-width="4"/><path d="M-30,-40 L-8,-36 M30,-46 L8,-38" stroke-width="6"/><path d="M-12,8 V19 M0,8 V19 M12,8 V19" stroke-width="3.5"/><path d="M-30,-58 Q0,-78 34,-52 Q10,-60 -30,-58Z" fill="#23132E"/></g></svg>`;
const REPLIQUES = {
  accueil: ['Bienvenue dans l’arène. Les consignes de sécurité ont été retirées : trop longues.', 'Ici Gaspard Styx, voix officielle de votre défaite.', 'Rappel : la maison décline toute responsabilité, et surtout la vôtre.'],
  debut: ['Première épreuve. Un enfant de six ans y arrive. J’en ai un sous la main, au cas où.', 'On commence doucement. Profitez, ça ne durera pas.'],
  acte2: ['Fini l’échauffement. On passe à la partie où les gens deviennent désagréables.', 'Acte deux. Le public a sorti les tomates.'],
  acte3: ['Acte trois. À partir d’ici, même les dieux trichent.', 'Dernière ligne droite. Elle est en pente, et elle est en feu.'],
  boss: ['Le Jugement dernier. Douze ordres, aucun répit. Bonne chance, vraiment. Enfin, presque vraiment.'],
  bien: ['Correct. Ne prenez pas la grosse tête.', 'Tiens. Ça marche.', 'Réussi ! Je vérifie quand même les caméras.', 'Pas mal, pour quelqu’un qui tient l’écran avec les doigts.', 'Bravo. Voilà, c’est dit, je ne le redirai pas.', 'Le hasard fait bien les choses.'],
  parfait: ['Parfait. C’en est presque vexant.', 'Impeccable. Contrôle antidopage à la sortie.', 'Zéro faute. Le public est déçu, il était venu pour les tomates.'],
  serie: ['Trois de suite ! Un petit bandage offert par la direction.', 'Quelle série ! On vous rend un peu de vie, ne la gaspillez pas.'],
  rate1: ['Petite erreur, petite claque. C’est le tarif.', 'Raté. Mais avec une certaine élégance. Non, en fait non.', 'On va dire que c’était un essai.', 'J’ai vu des statues plus vives.'],
  rate2: ['Aïe. On l’a senti jusque dans les gradins.', 'Le réflexe était bon. La direction, le moment et l’idée, moins.', 'Votre mère regarde peut-être. Pensez à elle.', 'Techniquement, c’est une chute. Artistiquement aussi.'],
  rate3: ['Je n’ai pas de mots. J’ai un poulet armé, en revanche.', 'C’était courageux. Stupide, mais courageux.', 'Le service des accidents ouvre un dossier. Un gros.'],
  rate4: ['Catastrophique. Même l’Olympe a dû réagir.', 'Les scientifiques étudieront cette performance. De loin.', 'On me signale que c’est un record. Dans l’autre sens.'],
  quizOk: ['Bonne réponse. Quelqu’un a écouté en classe.', 'Exact. Wikipédia peut aller se rhabiller.', 'Juste ! Vous l’avez su ou vous l’avez tenté ?'],
  quizKo: ['Faux. Mais dit avec tellement d’assurance.', 'Non. Et je crois que vous le saviez.', 'C’est faux. En revanche, vous feriez un bon ministre.'],
  critique: ['Il reste si peu de vie qu’on peut la compter sur les doigts.', 'Ça sent le sapin. Le sapin, et le roussi.'],
};
const Comm = {
  file: null,
  dire(cle, { voix = true, duree = 3600 } = {}) {
    const l = REPLIQUES[cle] || [cle]; let t = pick(l); if (l.length > 1 && t === this.der) t = pick(l.filter(x => x !== t)); this.der = t; const b = $('#commentaire'); $('p', b).textContent = typo(t); b.classList.remove('vu'); void b.offsetWidth; b.classList.add('vu'); clearTimeout(this.minuterie); this.minuterie = setTimeout(() => b.classList.remove('vu'), duree); if (voix) Son.dire(t);
  },
  taire() { clearTimeout(this.minuterie); $('#commentaire').classList.remove('vu'); },
  titreSanction(nom, d) { const t = $('#nom-sanction'); t.innerHTML = ''; t.append(h('b', nom), h('i', `−${d} PV`)); t.classList.remove('vu'); void t.offsetWidth; t.classList.add('vu'); setTimeout(() => t.classList.remove('vu'), 2600); },
};
