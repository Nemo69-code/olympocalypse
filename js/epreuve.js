'use strict';
/* Cadre commun des mini-jeux : zone, chrono, boutons, résultat.
   Un mini-jeu = { id, nom, type, but, tactile, clavier, tot, jouer(c) } ; c.d = difficulté de 0 à 1. */
const JEUX = [];
class Contexte extends Portee {
  constructor(zone, d, finir) { super(); if (window.mesurerZone) mesurerZone(); this.zone = zone; this.d = d; this.finir = finir; this.dbg = {}; const r = zone.getBoundingClientRect(); this.W = Math.round(r.width); this.H = Math.round(r.height); this.barre = $('#chrono i'); this.barre.style.transform = 'scaleX(1)'; $('#chrono').classList.remove('presse'); }
  dif(a, b) { return mix(a, b, this.d); }
  difi(a, b) { return Math.round(mix(a, b, this.d)); }
  info(t) { $('#info-jeu').textContent = t; }
  chrono(s, fin) {
    const ch = { reste: s, total: s, pause: false }; let sec = Math.ceil(s);
    this.tick(dt => { if (ch.pause || this.termine) return; ch.reste -= dt / 1000; this.barre.style.transform = `scaleX(${borne(ch.reste / s)})`; const n = Math.ceil(ch.reste); if (n !== sec) { sec = n; if (n <= 3 && n > 0) { Son.jouer('tic'); $('#chrono').classList.add('presse'); } } if (ch.reste <= 0 && !ch.fini) { ch.fini = true; fin(); } }); return this.ch = ch;
  }
  /* Résultat : ok, q (qualité 0-1), grav (gravité de l'échec 0-1), msg */
  fin(r) { if (this.termine) return; this.termine = true; this.apres(r.pause ?? 650, () => { this.fermer(); this.finir({ ok: !!r.ok, q: borne(r.q ?? (r.ok ? 1 : 0)), grav: borne(r.grav ?? .6), msg: r.msg || '' }); }); }
  boutons(opts, cb, { cols = 2, cls = '', parent } = {}) {
    const g = h('div.choix' + (cls ? '.' + cls : ''), { style: `--cols:${cols}` }); const bs = opts.map((o, i) => { const b = h('button', { type: 'button', onclick: () => { if (!this.termine && !g.gele) cb(i, b); } }); if (o && o.nodeType) b.append(o); else if (o && o.html) b.innerHTML = o.html; else b.append(h('span', String(o))); if (opts.length <= 9) b.append(h('kbd', String(i + 1))); g.append(b); return b; });
    (parent || this.zone).append(g); this.touches(k => { const i = '123456789'.indexOf(k); if (i >= 0 && i < bs.length) bs[i].click(); }, g); g.bs = bs; return g;
  }
  touches(f, lie) { this.ecouter(window, 'keydown', e => { if (e.repeat || this.termine || (lie && !lie.isConnected)) return; let k = e.key; if (e.code && /^(Digit|Numpad)[0-9]$/.test(e.code)) k = e.code.slice(-1); if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault(); f(k, e); }); }
  tape(f) { this.ecouter(this.zone, 'pointerdown', e => { e.preventDefault(); if (!this.termine) f(e); }); this.touches(k => { if (k === ' ' || k === 'Enter') f({}); }); }
  toile(hh = this.H) {
    const c = h('canvas.toile'), d = Math.min(2, devicePixelRatio || 1); c.style.height = hh + 'px'; this.zone.append(c); this.zone.classList.add('a-toile'); const W = this.W; c.width = W * d; c.height = hh * d; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.lineJoin = g.lineCap = 'round'; return { c, g, W, H: hh };
  }
  eclat(ok) { Son.jouer(ok ? 'ok' : 'rate'); this.zone.classList.remove('bon', 'faux'); void this.zone.offsetWidth; this.zone.classList.add(ok ? 'bon' : 'faux'); }
}
const dessin = (nom, vb, cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true"><g ${TRAIT}>${ACC[nom] || nom}</g></svg>`;
function image(svg, vb) { const [, , w, hh] = vb.split(' '); const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${hh * 2}"><g ${TRAIT}>${svg}</g></svg>`); return i; }
const pose = (g, im, x, y, w, hh, r = 0) => { if (!im.complete || !im.naturalWidth) return; g.save(); g.translate(x, y); g.rotate(r); g.drawImage(im, -w / 2, -hh / 2, w, hh); g.restore(); };
function boite(g, x, y, w, hh, r, f, l = 4) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, hh, r) : g.rect(x, y, w, hh); g.fillStyle = f; g.fill(); if (l) { g.lineWidth = l; g.strokeStyle = ENCRE; g.stroke(); } }
function ecrire(g, t, x, y, s, f = ENCRE, al = 'center') { g.font = `${s}px Lilita, sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = f; g.fillText(t, x, y); }

function lancerJeu(jeu, d, zone) {
  return new Promise(ok => { zone.innerHTML = ''; zone.className = 'zone j-' + jeu.id; $('#info-jeu').textContent = ''; const c = new Contexte(zone, jeu.tot ? d ** .55 : d, ok); if (MODE_TEST) window.__c = c; try { jeu.jouer(c); } catch (e) { console.error(e); c.fermer(); ok({ ok: true, q: .5, grav: 0, msg: 'Épreuve annulée par la direction.' }); } });
}
