'use strict';
/* Outils communs : hasard, page, horloge. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = t => t[Math.floor(Math.random() * t.length)];
const melange = t => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = ri(0, i);[t[i], t[j]] = [t[j], t[i]]; } return t; };
const borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const PARAMS = new URLSearchParams(location.search);
const MODE_TEST = PARAMS.has('test');
/* Téléphones un peu anciens : on complète ce qui leur manque. */
if (![].at) for (const C of [Array, String]) Object.defineProperty(C.prototype, 'at', { value(i) { return this[i < 0 ? this.length + i : i]; }, configurable: true, writable: true });
const VIEUX = (MODE_TEST && PARAMS.has('vieux')) || !(window.CSS && CSS.supports && CSS.supports('container-type', 'size'));
/* Sans « container queries » (iPhone sous iOS 15 et avant), les tailles des épreuves sont recalculées à partir de la zone de jeu. */
async function adapterVieux() {
  const z = document.querySelector('#zone'), lien = document.querySelector('link[href*="style.css"]'), css = await (await fetch(lien.href)).text();
  const s = document.createElement('style'); s.textContent = css.replace(/container-type:[^;}]*;?/g, '').replace(/([\d.]+)cq([wh])/g, 'calc(var(--c$2,3.5px)*$1)').replace(/100dvh/g, '100vh'); lien.after(s); lien.disabled = true;
  const mesure = () => { const c = getComputedStyle(z); z.style.setProperty('--cw', (z.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)) / 100 + 'px'); z.style.setProperty('--ch', (z.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom)) / 100 + 'px'); }; new ResizeObserver(mesure).observe(z); mesure(); window.mesurerZone = mesure;
}
const REDUIT = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Espaces insécables à la française, pour ne jamais laisser un « ? » seul à la ligne. */
const typo = t => t.replace(/ ([?!:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (PV|ms|s|km)\b/g, '$1\u00a0$2');
/* Fabrique un élément : h('div.classe', {onclick}, 'texte', enfant) */
function h(nom, props, ...enfants) {
  const [tag, ...cl] = nom.split('.');
  const e = document.createElement(tag || 'div');
  if (cl.length) e.className = cl.join(' ');
  if (props && (typeof props !== 'object' || props.nodeType || Array.isArray(props))) { enfants.unshift(props); props = null; }
  for (const k in props || {}) {
    if (k === 'html') e.innerHTML = props[k];
    else if (k === 'style') e.style.cssText = props[k];
    else if (k.startsWith('on')) e[k] = props[k];
    else if (props[k] !== false && props[k] != null) e.setAttribute(k, props[k]);
  }
  for (const c of enfants.flat()) if (c != null && c !== false) e.append(typeof c === 'string' ? typo(c) : c);
  return e;
}

const EASE = {
  lin: t => t, in: t => t * t * t, out: t => 1 - (1 - t) ** 3, io: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
  rebond: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
  dos: t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  elastique: t => t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1,
};

/* Horloge unique : tout le jeu avance avec elle, donc tout se met en pause si l'onglet est caché. */
const Horloge = { t: 0, abonnes: new Set(), vitesse: 1, der: 0 };
function battement(ts) {
  const dt = Horloge.gele ? 0 : Math.min(50, ts - (Horloge.der || ts)) * Horloge.vitesse; Horloge.der = ts; Horloge.t += dt;
  for (const f of [...Horloge.abonnes]) { try { f(dt, Horloge.t); } catch (e) { console.error(e); } }
  requestAnimationFrame(battement);
}
requestAnimationFrame(battement);

/* Une portée regroupe minuteries, animations et écouteurs, et nettoie tout d'un coup. */
class Portee {
  constructor() { this.fins = []; this.ouverte = true; this.vitesse = 1; }
  tick(f) { const g = (dt, t) => f(dt * this.vitesse, t); Horloge.abonnes.add(g); const stop = () => Horloge.abonnes.delete(g); this.fins.push(stop); return stop; }
  apres(ms, f) { let r = ms; const stop = this.tick(dt => { r -= dt; if (r <= 0) { stop(); f(); } }); return stop; }
  attendre(ms) { return new Promise(ok => this.apres(ms, ok)); }
  animer(ms, f, ease = 'out') {
    const e = EASE[ease] || EASE.out; let t = 0; f(e(0), 0);
    return new Promise(ok => { const stop = this.tick(dt => { t += dt; const k = Math.min(1, t / ms); f(k === 1 ? 1 : e(k), k); if (k === 1) { stop(); ok(); } }); });
  }
  ecouter(cible, type, f, opt) { cible.addEventListener(type, f, opt); this.fins.push(() => cible.removeEventListener(type, f, opt)); }
  fermer() { if (!this.ouverte) return; this.ouverte = false; this.fins.forEach(f => f()); this.fins = []; }
}

/* Mémoire locale tolérante (navigation privée comprise). */
const Memoire = {
  lire(k, d) { try { const v = localStorage.getItem('olympo.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  ecrire(k, v) { try { localStorage.setItem('olympo.' + k, JSON.stringify(v)); } catch { } },
};
const nombre = n => Math.round(n).toLocaleString('fr-FR');
