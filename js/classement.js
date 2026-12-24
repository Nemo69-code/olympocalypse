'use strict';
/* Classement partagé : envoi, reprise en cas de coupure, lecture régulière. */
const Classement = {
  url: (MODE_TEST && PARAMS.get('api')) || CONFIG.classement, lignes: null, etat: 'vide',
  get partage() { return !!this.url; },
  async appel(corps) {
    const a = new AbortController(), m = setTimeout(() => a.abort(), 12000);
    try {
      const r = await fetch(corps ? this.url : this.url + (this.url.includes('?') ? '&' : '?') + 't=' + Date.now(), corps ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(corps), signal: a.signal } : { signal: a.signal });
      const j = await r.json(); if (!j || !j.ok) throw new Error(j && j.erreur || 'réponse invalide'); return j;
    } finally { clearTimeout(m); }
  },
  /* Un seul score par joueur : le meilleur. */
  meilleurs(l) {
    const M = new Map(); for (const x of l) { if (!x || typeof x.nom !== 'string' || !isFinite(x.score)) continue; const k = x.nom.trim().toLocaleLowerCase('fr'); if (!M.has(k) || M.get(k).score < x.score) M.set(k, x); }
    return [...M.values()].sort((a, b) => b.score - a.score);
  },
  async charger() {
    const loc = Memoire.lire('locaux', []);
    if (!this.partage) { this.lignes = this.meilleurs(loc); this.etat = 'local'; return; }
    try { await this.vider(); const j = await this.appel(); this.distant = j.lignes || []; this.etat = 'ok'; } catch (e) { this.etat = 'panne'; }
    this.lignes = this.meilleurs([...(this.distant || []), ...(this.etat === 'ok' ? Memoire.lire('attente', []) : loc)]);
  },
  async envoyer(x) {
    Memoire.ecrire('locaux', [...Memoire.lire('locaux', []), x].slice(-60)); if (this.partage) Memoire.ecrire('attente', [...Memoire.lire('attente', []), x].slice(-30)); await this.charger();
  },
  async vider() {
    if (this.occupe) return this.occupe; this.occupe = (async () => { for (const x of Memoire.lire('attente', [])) { const j = await this.appel(x).catch(e => { if (/refus/.test(e.message)) return { ok: true }; throw e; }); if (j.ok) Memoire.ecrire('attente', Memoire.lire('attente', []).filter(y => y.id !== x.id)); } })();
    try { await this.occupe; } finally { this.occupe = null; }
  },
  /* Dessine le tableau dans un élément et le tient à jour tant qu'il est affiché. */
  afficher(cible, moi) {
    const liste = h('ol.rangs'), note = h('p.note'); cible.append(liste, note); liste.append(h('li.vide', 'Consultation des archives de l’Olympe…'));
    const dessiner = () => {
      const l = this.lignes || []; liste.innerHTML = '';
      if (!l.length) liste.append(h('li.vide', 'Personne pour l’instant. La première place est à prendre, et la dernière aussi.'));
      const cle = moi && moi.nom.toLocaleLowerCase('fr'), rang = cle ? l.findIndex(x => x.nom.trim().toLocaleLowerCase('fr') === cle) : -1;
      const ligne = (x, i) => { const p = persoPar(x.perso), s = h('span.tete', { html: portrait(p, x.gagne ? 0 : 3, x.gagne ? 'joie' : 'ko') }); return h('li' + (i === rang ? '.moi' : ''), {}, h('b.rang', String(i + 1)), s, h('span.qui', {}, h('strong', x.nom), h('small', x.titre || p.court)), h('span.pts', {}, h('strong', nombre(x.score)), h('small', x.gagne ? 'Arène vaincue' : `${x.reussies}/18 réussies`))); };
      l.slice(0, 20).forEach((x, i) => liste.append(ligne(x, i))); if (rang >= 20) liste.append(ligne(l[rang], rang));
      note.textContent = this.etat === 'ok' ? 'Classement partagé : toute la famille voit le même.' : this.etat === 'local' ? 'Classement de cet appareil uniquement : le partage familial n’est pas encore branché.' : 'Connexion impossible pour l’instant. Ton score est gardé ici et partira dès que possible.';
      note.classList.toggle('alerte', this.etat !== 'ok');
    };
    if (this.lignes) dessiner(); let seq = 0; const maj = async () => { const n = ++seq; await this.charger(); if (n === seq && liste.isConnected) dessiner(); }; if (!moi) maj(); else if (this.lignes) dessiner();
    const it = setInterval(() => { if (!liste.isConnected) return clearInterval(it); if (!document.hidden) maj(); }, 20000); return { dessiner, maj };
  },
};
addEventListener('online', () => { if (Classement.partage) Classement.charger(); });
