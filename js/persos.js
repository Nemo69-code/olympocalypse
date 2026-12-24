'use strict';
/* Les neuf personnages : dessin, visage, dégâts visibles, et animation de la marionnette.
   Repère : (0,0) = le sol entre les deux pieds, y vers le haut = négatif. Tête : (0,0) = le cou. */
const ENCRE = '#23132E';
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const C = (x, y, r, f, s = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${s}/>`;
const E = (x, y, a, b, f, s = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${s}/>`;
const R = (x, y, w, h, r, f, s = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s}/>`;
const NS = 'stroke="none"';
const L = (d, w = 4, c = ENCRE) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const OMBRE = d => `<path d="${d}" fill="${ENCRE}" opacity=".17" stroke="none"/>`;
const LUEUR = d => `<path d="${d}" fill="#fff" opacity=".35" stroke="none"/>`;
const COEUR = (x, y, s, f = '#E8334A') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,4 C-6,-3 -3,-8 0,-4 C3,-8 6,-3 0,4Z" fill="${f}" stroke="none"/>`;

/* Trou dans les vêtements : on voit le caleçon à cœurs. */
const trou = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-17,-8 L-10,-15 L-4,-9 L4,-17 L9,-8 L18,-9 L13,1 L19,9 L8,9 L4,17 L-4,10 L-12,15 L-12,5 L-20,3Z" fill="#FFE9EE" stroke-width="4"/>${COEUR(-6, 0, .9)}${COEUR(7, -2, .8)}${COEUR(1, 9, .7)}</g>`;
const suie = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-16,0 C-18,-9 -8,-13 -2,-9 C5,-15 17,-8 15,1 C19,9 6,13 0,9 C-8,14 -17,8 -16,0Z" fill="${ENCRE}" opacity=".5" stroke="none"/>`;
const pansement = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-15" y="-6" width="30" height="12" rx="6" fill="#F6C79B" stroke-width="3"/><rect x="-5" y="-6" width="10" height="12" fill="#FFE6CB" stroke="none"/><path d="M-10,-1h.1M-10,2h.1M10,-1h.1M10,2h.1" stroke-width="2.4"/></g>`;

/* Le flacon de Titou, dans sa main et dans sa cinématique. */
const FLACON = P('M-7,-52 L7,-52 L7,-36 Q22,-28 22,-10 Q22,10 0,10 Q-22,10 -22,-10 Q-22,-28 -7,-36Z', '#DDF7F2') + P('M-19,-14 Q-8,-20 0,-14 Q10,-8 19,-14 Q22,8 0,8 Q-22,8 -19,-14Z', '#5FE04A', NS) + C(-7, -4, 3.4, '#D6FFC9', NS) + C(7, -2, 2.4, '#D6FFC9', NS) + R(-8, -62, 16, 12, 3, '#B8793F', 'stroke-width="4"');

const PERSOS = [
  /* 1 ————————————————————————————————————————— */
  {
    id: 'zeus', nom: 'Jean-Zeus Poutrelle', court: 'Jean-Zeus', titre: 'Dieu de la foudre, radié pour impayés d’électricité',
    histoire: 'Coupé du réseau de l’Olympe après 3 000 ans de factures impayées, il s’est reconverti électricien. Ses devis sont divins. Ses délais aussi.',
    cri: '« Le courant, c’est moi. La TVA, c’est vous. »', voix: 120, fond: '#2F6FB5', clair: '#FFD21F',
    peau: '#F4B78D', bras: { l: 46, ep: 21, coul: '#F4B78D', manche: null, x: 56, main: '#F4B78D', m: 13 },
    jambes: { x: 21, hanche: -84, ep: 17, coul: '#F4B78D', manche: ['#FFFFFF', 34], },
    pied: () => P('M-13,-11 L12,-11 Q32,-9 31,3 L-14,3Z', '#FFFFFF', 'stroke-width="4"') + L('M-14,3 L32,3', 7, '#8A5A33') + L('M3,-12 L10,2 M16,-9 L10,2', 5, '#8A5A33'),
    cou: -196, taille: 1,
    torse: n => P('M-52,-196 Q0,-216 52,-196 Q68,-140 56,-84 Q30,-68 0,-72 Q-30,-68 -56,-84 Q-68,-140 -52,-196Z', '#FFF9EC')
      + L('M-30,-84 Q-26,-110 -34,-128 M8,-78 Q6,-108 12,-124 M34,-82 Q30,-104 34,-118', 3, '#CDBFA8')
      + P('M-53,-197 L-20,-206 L-10,-112 L-62,-116 Q-64,-160 -53,-197Z', '#FF7A1A') + P('M53,-197 L20,-206 L10,-112 L62,-116 Q64,-160 53,-197Z', '#FF7A1A')
      + L('M-60,-146 L-15,-148 M60,-146 L15,-148', 10, '#F4F7D0') + OMBRE('M53,-197 L38,-203 Q48,-150 34,-74 Q50,-76 56,-84 Q68,-140 53,-197Z')
      + R(-60, -108, 120, 15, 6, '#7A4A26') + R(-11, -111, 22, 21, 4, '#FFD21F') + R(28, -106, 9, 28, 3, '#D9432F', 'stroke-width="3.5"') + R(-42, -106, 11, 24, 3, '#9AA7B5', 'stroke-width="3.5"'),
    trous: [[-34, -170], [30, -178], [20, -92]],
    dos: n => P('M-46,-58 Q-66,-40 -56,-20 Q-60,-8 -44,-2 L44,-2 Q60,-8 56,-20 Q66,-40 46,-58Z', n > 2 ? '#B9B3AC' : '#F7F5EF'),
    tete: n => {
      const b = n > 2 ? '#C9C2BA' : '#FFFFFF';
      return P('M-41,-62 Q-44,-100 0,-102 Q44,-100 41,-62 Q42,-26 0,-22 Q-42,-26 -41,-62Z', '#F4B78D') + C(-43, -56, 9, '#F4B78D') + C(43, -56, 9, '#F4B78D')
        + P(n > 2 ? 'M-46,-50 Q-58,-30 -44,-16 L-40,2 L-30,-6 L-22,14 L-12,2 L-2,20 L6,4 L18,14 L24,-2 L38,4 L42,-14 Q58,-30 46,-50 Q34,-36 22,-42 Q0,-52 -22,-42 Q-34,-36 -46,-50Z'
          : 'M-46,-52 Q-64,-36 -50,-20 Q-56,2 -36,4 Q-30,22 -12,14 Q0,28 12,14 Q30,22 36,4 Q56,2 50,-20 Q64,-36 46,-52 Q34,-36 22,-42 Q0,-52 -22,-42 Q-34,-36 -46,-52Z', b)
        + L('M-28,-12 Q-22,0 -12,-4 M28,-12 Q22,0 12,-4', 3, '#CFC8C0') + (n > 2 ? P('M-40,2 L-30,-6 L-22,14 L-12,2 L-2,20 L6,4 L18,14 L24,-2 L38,4 L30,-10 L-30,-12Z', '#5B4B50', NS) : '')
        + E(0, -50, 12, 9, '#E9956E', 'stroke-width="4"');
    },
    yeux: { x: 17, y: -67, r: 11 }, bouche: { x: 0, y: -26, w: 15 }, barbe: true, sourcil: ['#FFFFFF', 7],
    devant: n => P('M-49,-80 Q-48,-124 0,-126 Q48,-124 49,-80Z', '#FFD21F') + P('M-60,-80 Q0,-95 60,-80 Q62,-70 50,-72 Q0,-84 -50,-72 Q-62,-70 -60,-80Z', '#F2B705')
      + L('M0,-125 L0,-90', 9, '#F2B705') + OMBRE('M20,-122 Q48,-114 49,-80 L30,-85 Q32,-108 20,-122Z') + C(0, -98, 12, n > 1 ? '#8D8791' : '#FFF6C2') + (n > 1 ? L('M-6,-103 L2,-98 L-2,-93 L7,-90', 2.5) : '')
      + (n > 2 ? L('M-34,-114 L-24,-104 L-32,-98 L-20,-88', 4) : ''),
    objet: () => P('M-8,-62 L16,-66 L6,-34 L20,-36 L-10,16 L-4,-18 L-18,-16Z', '#FFE34D') + L('M-9,14 Q-22,34 -2,40 Q18,46 10,58', 5, ENCRE) + R(3, 54, 15, 12, 3, '#E9E3DA', 'stroke-width="3.5"'),
    ko: 'Court-circuit général.', entree: 'nuage',
  },
  /* 2 ————————————————————————————————————————— */
  {
    id: 'meduse', nom: 'Germaine Médusa', court: 'Germaine', titre: 'Coiffeuse pour statues, 4e étage sans ascenseur',
    histoire: 'Elle vous coiffe, vous regarde, et la coupe tient 2 000 ans. Aucun client ne s’est jamais plaint. Aucun client n’a jamais rebougé.',
    cri: '« Bougez pas, mon chou. Voilà. Bougez plus. »', voix: 330, fond: '#E8578F', clair: '#B9F27C',
    bras: { l: 44, ep: 14, coul: '#7CC48E', manche: ['#FF6FA8', 34], x: 38, main: '#7CC48E', m: 11 },
    jambes: { x: 16, hanche: -80, ep: 14, coul: '#7CC48E' },
    pied: () => P('M-12,-9 Q0,-14 12,-9 Q34,-6 33,3 L-13,3Z', '#FF6FA8', 'stroke-width="4"') + C(15, -9, 7, '#FFFFFF', 'stroke-width="3.5"'),
    cou: -192, taille: .98,
    torse: () => P('M-34,-194 Q0,-206 34,-194 Q42,-160 34,-138 Q56,-96 52,-66 Q0,-54 -52,-66 Q-56,-96 -34,-138 Q-42,-160 -34,-194Z', '#FF6FA8')
      + [[-22, -180], [18, -170], [-14, -150], [26, -112], [-34, -90], [0, -82], [36, -80], [-10, -116]].map(([x, y]) => E(x, y, 6, 4.5, '#C7336E', NS)).join('')
      + OMBRE('M34,-194 L20,-199 Q28,-160 18,-138 Q36,-100 28,-60 Q48,-62 52,-66 Q56,-96 34,-138 Q42,-160 34,-194Z')
      + P('M-14,-201 L0,-176 L14,-201', '#7CC48E') + R(-34, -122, 26, 26, 5, '#FFD9E6', 'stroke-width="4"') + L('M-28,-124 L-28,-142 M-21,-124 L-21,-138 M-14,-124 L-14,-142 M-29,-141 L-13,-141', 3.5, '#6B2BA8') + L('M-38,-137 Q0,-128 38,-137', 6, '#FFFFFF'),
    trous: [[22, -96], [-24, -72], [16, -172]],
    dos: () => '',
    serpents: true,
    tete: n => P('M-36,-62 Q-38,-100 0,-100 Q38,-100 36,-62 Q36,-22 0,-6 Q-36,-22 -36,-62Z', '#8FD49C') + OMBRE('M10,-100 Q38,-98 36,-62 Q36,-22 0,-6 Q26,-28 24,-62 Q24,-88 10,-100Z')
      + L('M-3,-52 Q-9,-42 -1,-41', 3.5) + E(-24, -40, 8, 5, '#FF8FB0', NS) + E(24, -40, 8, 5, '#FF8FB0', NS) + L('M-31,-22 L-34,-12 M31,-22 L34,-12', 3) + C(-35, -8, 5, '#FFD21F', 'stroke-width="3"') + C(35, -8, 5, '#FFD21F', 'stroke-width="3"') + C(20, -26, 2.4, ENCRE, NS),
    yeux: { x: 16, y: -63, r: 10.5, iris: '#C9A400', cils: true }, bouche: { x: 0, y: -26, w: 14, levre: '#D8275B' },
    lunettes: n => `<g fill="${n > 2 ? 'rgba(255,255,255,.35)' : 'none'}" stroke="#D8275B" stroke-width="5"><path d="M-32,-72 L-42,-82 L-24,-77 Q-3,-78 -3,-62 Q-4,-48 -17,-48 Q-31,-49 -32,-72Z"/><path d="M32,-72 L42,-82 L24,-77 Q3,-78 3,-62 Q4,-48 17,-48 Q31,-49 32,-72Z"/></g>` + (n > 2 ? L('M8,-72 L16,-62 L12,-58 L24,-52', 2.5) : ''),
    devant: () => '',
    objet: () => L('M-7,-6 L10,-56 M7,-6 L-10,-56', 7, '#C6D2DE') + C(-9, 4, 8, 'none', 'stroke="#D8275B" stroke-width="6"') + C(9, 4, 8, 'none', 'stroke="#D8275B" stroke-width="6"') + C(0, -26, 3, ENCRE, NS),
    ko: 'Brushing irrécupérable.', entree: 'fauteuil',
  },
  /* 3 ————————————————————————————————————————— */
  {
    id: 'anubis', nom: 'Inspecteur Anoubis', court: 'Anoubis', titre: 'Police criminelle de l’Au-delà',
    histoire: 'Il pèse les cœurs, les indices et ses mots. Quarante siècles d’enquête, un imperméable, zéro pressing.',
    cri: '« Une dernière question… et après, l’éternité. »', voix: 95, fond: '#3E4A63', clair: '#F0C24B',
    bras: { l: 47, ep: 17, coul: '#2E3350', manche: ['#D9B982', 68], x: 44, main: '#2E3350', m: 12 },
    jambes: { x: 17, hanche: -74, ep: 15, coul: '#4B4763' },
    pied: () => P('M-13,-11 L10,-11 Q33,-9 32,3 L-13,3Z', '#6E4527', 'stroke-width="4"'),
    cou: -200, taille: 1.03,
    torse: () => P('M-42,-200 Q0,-214 42,-200 Q54,-140 60,-46 L10,-42 L0,-60 L-10,-42 L-60,-46 Q-54,-140 -42,-200Z', '#D9B982')
      + OMBRE('M42,-200 L28,-205 Q40,-130 38,-44 L60,-46 Q54,-140 42,-200Z') + P('M-20,-207 L0,-160 L20,-207Z', '#F7F1E3') + P('M-6,-196 L6,-196 L4,-186 L9,-152 L0,-140 L-9,-152 L-4,-186Z', '#B3263C', 'stroke-width="4"')
      + P('M-44,-202 L-18,-212 L-4,-168 L-28,-172 L-24,-182Z', '#E6CB98') + P('M44,-202 L18,-212 L4,-168 L28,-172 L24,-182Z', '#E6CB98') + L('M0,-140 L0,-62', 4) + R(-54, -128, 108, 13, 4, '#B8945B') + R(-9, -131, 18, 19, 4, '#F0C24B', 'stroke-width="4"')
      + [-150, -104, -86].map(y => C(-14, y, 3.4, '#7A5A2C', NS) + C(14, y, 3.4, '#7A5A2C', NS)).join('') + L('M-46,-92 L-28,-95 M46,-92 L28,-95', 5) + C(-32, -66, 6, '#A9854C', NS),
    trous: [[-32, -164], [34, -84], [-34, -72]],
    dos: n => P('M-12,-84 L-40,-146 Q-22,-138 -2,-92Z', '#2E3350') + P('M-15,-94 L-33,-132 Q-22,-122 -8,-96Z', '#C98B6B', NS)
      + (n > 2 ? P('M12,-84 L28,-120 L48,-108 Q34,-100 20,-78Z', '#2E3350') + L('M24,-106 L38,-98 M20,-98 L34,-90', 6, '#FFFFFF') : P('M12,-84 L40,-146 Q46,-116 26,-76Z', '#2E3350') + P('M17,-90 L36,-130 Q38,-112 24,-84Z', '#C98B6B', NS)),
    tete: () => P('M-36,-60 Q-38,-100 0,-100 Q38,-100 36,-60 Q36,-46 26,-38 Q24,-8 0,-6 Q-24,-8 -26,-38 Q-36,-46 -36,-60Z', '#39406A') + OMBRE('M10,-99 Q38,-98 36,-60 Q36,-46 26,-38 Q24,-8 0,-6 Q14,-16 16,-40 Q26,-60 10,-99Z')
      + P('M-24,-40 Q-20,-52 0,-52 Q20,-52 24,-40 Q24,-8 0,-6 Q-24,-8 -24,-40Z', '#4C558A', NS) + E(0, -44, 12, 8, ENCRE) + E(-3, -47, 4, 2, '#fff', 'opacity=".6" stroke="none"')
      + L('M-29,-62 L-42,-56 M29,-62 L42,-56', 5, '#F0C24B') + [0, 1, 2].map(i => C(-14 - i * 3, -26 + i * 5, 1.7, ENCRE, NS) + C(14 + i * 3, -26 + i * 5, 1.7, ENCRE, NS)).join(''),
    yeux: { x: 15, y: -70, r: 10.5, iris: '#B8860B', contour: '#F0C24B' }, bouche: { x: 0, y: -22, w: 15 }, sourcil: ['#F0C24B', 5],
    devant: () => '',
    objet: () => R(-15, -34, 30, 40, 4, '#FFFDF3', 'stroke-width="4"') + R(-15, -40, 30, 11, 3, '#B3263C', 'stroke-width="4"') + L('M-8,-20 L8,-20 M-8,-12 L8,-12 M-8,-4 L3,-4', 2.6, '#7C7391'),
    ko: 'Affaire classée.', entree: 'brume',
  },
  /* 4 ————————————————————————————————————————— */
  {
    id: 'valkyrie', nom: 'Brünhilde Redressement', court: 'Brünhilde', titre: 'Valkyrie, contrôle fiscal du Valhalla',
    histoire: 'Avant, elle choisissait les guerriers morts au combat. Maintenant elle vérifie leurs notes de frais. Les guerriers préféraient avant.',
    cri: '« Votre hydromel, vous l’avez déclaré ? »', voix: 280, fond: '#2B7E8C', clair: '#FFC83D',
    bras: { l: 46, ep: 19, coul: '#F7C6A3', manche: ['#FFFFFF', 40], x: 47, main: '#F7C6A3', m: 12 },
    jambes: { x: 20, hanche: -80, ep: 18, coul: '#5A3B73' },
    pied: () => P('M-15,-26 L12,-26 L13,-12 Q34,-8 33,3 L-15,3Z', '#8B5A33', 'stroke-width="4"') + L('M-16,-26 L13,-26', 9, '#FFF4DF'),
    cou: -196, taille: 1.03,
    torse: () => P('M-36,-120 L36,-120 L62,-62 Q0,-44 -62,-62Z', '#1E5C73') + L('M-18,-116 L-30,-58 M18,-116 L30,-58 M0,-116 L0,-54', 3.5, '#143F52')
      + P('M-46,-196 Q0,-210 46,-196 Q58,-158 40,-118 Q0,-106 -40,-118 Q-58,-158 -46,-196Z', '#C9D6E2') + LUEUR('M-38,-188 Q-48,-156 -34,-124 L-26,-122 Q-38,-156 -28,-192Z') + OMBRE('M46,-196 L30,-201 Q44,-156 26,-113 L40,-118 Q58,-158 46,-196Z')
      + C(-20, -160, 13, '#FFC83D', 'stroke-width="4"') + C(20, -160, 13, '#FFC83D', 'stroke-width="4"') + `<text x="-20" y="-153" font-size="18" font-weight="900" text-anchor="middle" fill="${ENCRE}" stroke="none" font-family="Lilita">%</text><text x="20" y="-153" font-size="18" font-weight="900" text-anchor="middle" fill="${ENCRE}" stroke="none" font-family="Lilita">€</text>`
      + P('M-16,-203 L0,-186 L16,-203 L10,-208 L-10,-208Z', '#FFFFFF', 'stroke-width="4"') + P('M-6,-190 L6,-190 L10,-140 L0,-128 L-10,-140Z', '#E0352F', 'stroke-width="4"') + R(-44, -124, 88, 13, 5, '#8B5A33') + R(-9, -127, 18, 19, 4, '#FFC83D', 'stroke-width="4"'),
    trous: [[-34, -84], [34, -78], [28, -186]],
    dos: () => P('M-38,-72 Q-54,-40 -44,-6 L44,-6 Q54,-40 38,-72Z', '#F2B632'),
    tete: () => P('M-37,-62 Q-38,-98 0,-98 Q38,-98 37,-62 Q38,-20 0,-7 Q-38,-20 -37,-62Z', '#F9CFAF') + OMBRE('M12,-98 Q38,-96 37,-62 Q38,-20 0,-7 Q26,-24 25,-60 Q26,-86 12,-98Z')
      + E(-23, -38, 9, 6, '#FF9C8C', NS) + E(23, -38, 9, 6, '#FF9C8C', NS) + L('M-3,-54 Q7,-44 -2,-41', 3.5),
    yeux: { x: 16, y: -62, r: 10.5, iris: '#2B7E8C', cils: true }, bouche: { x: 0, y: -25, w: 14, levre: '#D9432F' }, sourcil: ['#D99516', 6],
    tresses: true,
    devant: n => P('M-41,-70 Q-44,-116 0,-118 Q44,-116 41,-70 Q24,-84 0,-84 Q-24,-84 -41,-70Z', '#AEBDCB') + LUEUR('M-32,-82 Q-34,-108 -10,-113 Q-24,-102 -23,-85Z') + L('M-41,-72 Q0,-92 41,-72', 9, '#FFC83D') + L('M0,-117 L0,-88', 7, '#FFC83D')
      + P('M-38,-92 Q-62,-96 -66,-128 Q-50,-116 -36,-112Z', '#FFF4DF') + (n > 2 ? P('M38,-92 Q50,-94 56,-102 L48,-104 L46,-112 L36,-112Z', '#FFF4DF') : P('M38,-92 Q62,-96 66,-128 Q50,-116 36,-112Z', '#FFF4DF')),
    objet: () => R(-5, -78, 10, 112, 4, '#2B4FA8', 'stroke-width="4"') + P('M-5,-78 L0,-98 L5,-78Z', '#FFC83D', 'stroke-width="4"') + R(-6, 24, 12, 14, 3, '#E0352F', 'stroke-width="4"') + L('M8,24 L8,0', 4, '#FFC83D'),
    ko: 'Dossier clôturé.', entree: 'dossiers',
  },
  /* 5 ————————————————————————————————————————— */
  {
    id: 'minotaure', nom: 'Minos Fever', court: 'Minos', titre: 'Minotaure, roi du dancefloor labyrinthique',
    histoire: 'Enfermé 900 ans dans un labyrinthe, il y a installé une boule à facettes. Depuis, plus personne ne cherche la sortie.',
    cri: '« Le samedi soir, je charge. Le dimanche, je broute. »', voix: 105, fond: '#6A2C91', clair: '#FF9F1C',
    bras: { l: 50, ep: 22, coul: '#9A5B34', manche: ['#FFFFFF', 64], x: 56, main: '#6B3B20', m: 14 },
    jambes: { x: 23, hanche: -88, ep: 23, coul: '#FFFFFF', evase: true },
    pied: () => P('M-17,-8 L15,-8 Q33,-6 32,3 L-17,3Z', '#6A2C91', 'stroke-width="4"') + P('M-20,-22 L18,-22 L24,-5 L-25,-5Z', '#FFFFFF', 'stroke-width="4"'),
    cou: -200, taille: 1.02,
    torse: () => P('M-58,-198 Q0,-218 58,-198 Q66,-150 40,-84 Q0,-72 -40,-84 Q-66,-150 -58,-198Z', '#FFFFFF') + OMBRE('M58,-198 L40,-205 Q46,-140 22,-77 L40,-84 Q66,-150 58,-198Z')
      + P('M-24,-208 L0,-118 L24,-208Z', '#9A5B34') + L('M-9,-186 l4,7 M6,-190 l-3,8 M-3,-168 l3,7 M8,-172 l-3,6 M-1,-150 l1,6', 3.5, '#5B2F18')
      + P('M-28,-210 L-62,-216 L-46,-172 L-4,-122Z', '#FF9F1C') + P('M28,-210 L62,-216 L46,-172 L4,-122Z', '#FF9F1C') + L('M-15,-202 Q0,-172 15,-202', 4, '#F2B705') + C(0, -172, 11, '#FFD21F', 'stroke-width="4"') + P('M0,-179 L2,-174 L7,-174 L3,-171 L5,-166 L0,-169 L-5,-166 L-3,-171 L-7,-174 L-2,-174Z', '#FFFFFF', NS)
      + L('M-40,-90 Q0,-78 40,-90', 10, '#6A2C91') + C(0, -84, 9, '#FFD21F', 'stroke-width="4"'),
    trous: [[-40, -150], [38, -132], [-24, -102]],
    dos: n => n > 3 ? P('M-34,-92 L-44,-112 L-26,-108 L-18,-130 L-4,-112 L8,-134 L16,-112 L34,-122 L34,-92Z', '#2A1A33')
      : P('M-44,-78 Q-66,-96 -48,-116 Q-46,-142 -20,-138 Q0,-156 20,-138 Q46,-142 48,-116 Q66,-96 44,-78Z', '#2A1A33') + (n > 2 ? P('M8,-146 Q0,-128 20,-118 Q36,-122 36,-140Z', 'var(--trou,#6A2C91)', NS) + L('M10,-134 Q14,-120 30,-122', 4) : LUEUR('M-38,-116 Q-34,-130 -18,-130 Q-30,-122 -32,-108Z')),
    tete: n => P('M-40,-74 Q-64,-86 -70,-70 Q-60,-54 -38,-62Z', '#9A5B34') + P('M40,-74 Q64,-86 70,-70 Q60,-54 38,-62Z', '#9A5B34')
      + P('M-37,-70 Q-38,-100 0,-100 Q38,-100 37,-70 Q36,-46 33,-34 Q34,-4 0,-3 Q-34,-4 -33,-34 Q-36,-46 -37,-70Z', '#A9663B') + OMBRE('M12,-99 Q38,-98 37,-70 Q36,-46 33,-34 Q34,-4 0,-3 Q22,-12 22,-40 Q28,-74 12,-99Z')
      + E(0, -25, 33, 21, '#E2A983') + E(-13, -34, 5.5, 4, ENCRE, NS) + E(13, -34, 5.5, 4, ENCRE, NS) + L('M-10,-29 Q-11,-13 0,-13 Q11,-13 10,-29', 5, ENCRE) + L('M-10,-29 Q-11,-13 0,-13 Q11,-13 10,-29', 2.6, '#FFD21F'),
    cornes: n => P('M-36,-88 Q-74,-92 -72,-134 Q-60,-112 -28,-104Z', '#FFF4DF') + (n > 1 ? P('M36,-88 Q56,-90 64,-104 L56,-106 L54,-114 L46,-108 L28,-104Z', '#FFF4DF') + L('M44,-104 L54,-94 M52,-104 L44,-93', 4, '#F6C79B') : P('M36,-88 Q74,-92 72,-134 Q60,-112 28,-104Z', '#FFF4DF')),
    yeux: { x: 16, y: -66, r: 11 }, bouche: { x: 0, y: -14, w: 15, bas: true }, sourcil: ['#2A1A33', 7],
    devant: () => '', objet: () => '',
    ko: 'Fin de la fièvre.', entree: 'disco',
  },
  /* 6 ————————————————————————————————————————— */
  {
    id: 'cleo', nom: 'La Cléopatronne', court: 'Cléopatronne', titre: 'Marraine du Nil et des deux rives',
    histoire: 'Elle tient l’import-export de papyrus. On ne lui refuse rien : ceux qui ont essayé nagent encore, avec les crocodiles.',
    cri: '« Je vais te faire une offre que tu vas embaumer. »', voix: 240, fond: '#A8431F', clair: '#2FD0C4',
    bras: { l: 45, ep: 16, coul: '#C98A5A', manche: ['#2B2A44', 74], x: 46, main: '#C98A5A', m: 11 },
    jambes: { x: 17, hanche: -80, ep: 17, coul: '#2B2A44' },
    pied: () => P('M-12,-10 L10,-10 Q33,-7 32,3 L-13,3Z', '#F2B632', 'stroke-width="4"'),
    cou: -194, taille: 1,
    torse: () => P('M-52,-194 Q0,-208 52,-194 Q48,-150 34,-128 Q46,-96 44,-72 Q0,-62 -44,-72 Q-46,-96 -34,-128 Q-48,-150 -52,-194Z', '#2B2A44')
      + [-38, -26, -14, 14, 26, 38].map(x => L(`M${x},-192 Q${x * .78},-130 ${x},-72`, 2, '#6E6B96')).join('') + P('M-18,-202 L0,-140 L18,-202Z', '#FFFFFF')
      + P('M-24,-206 L-40,-184 L-26,-176 L-30,-168 L0,-130 L-10,-168Z', '#3B395C') + P('M24,-206 L40,-184 L26,-176 L30,-168 L0,-130 L10,-168Z', '#3B395C')
      + P('M-40,-200 Q0,-222 40,-200 Q30,-170 0,-168 Q-30,-170 -40,-200Z', '#F2B632') + L('M-32,-196 Q0,-178 32,-196', 6, '#2FD0C4') + L('M-24,-203 Q0,-190 24,-203', 5, '#D8402F') + C(0, -174, 5, '#D8402F', 'stroke-width="3"') + C(0, -112, 4, '#F2B632', 'stroke-width="3"') + C(0, -94, 4, '#F2B632', 'stroke-width="3"') + E(28, -164, 6, 6, '#D8402F', 'stroke-width="3"'),
    trous: [[-28, -98], [30, -108], [-36, -168]],
    dos: n => P('M-46,-84 Q-56,-30 -50,4 L-26,8 L26,8 L50,4 Q56,-30 46,-84Z', '#17121F') + [-44, -32, 32, 44].map((x, i) => L(`M${x},-60 L${x * 1.04},${2}`, 3, '#F2B632') + R(x - 5, n > 2 && i % 2 ? -20 : -2, 10, 9, 2, '#F2B632', 'stroke-width="2.5"')).join(''),
    tete: () => P('M-35,-62 Q-36,-98 0,-98 Q36,-98 35,-62 Q35,-24 0,-7 Q-35,-24 -35,-62Z', '#D79A68') + OMBRE('M12,-97 Q36,-96 35,-62 Q35,-24 0,-7 Q24,-26 23,-60 Q24,-86 12,-97Z')
      + L('M1,-56 Q9,-44 0,-41', 3.5) + L('M-27,-58 L-39,-51 M27,-58 L39,-51', 6, '#17121F') + E(-22, -40, 7, 4, '#C96A4A', NS) + E(22, -40, 7, 4, '#C96A4A', NS),
    yeux: { x: 16, y: -62, r: 10, iris: '#1F8F86', paup: '#2FD0C4', lourd: .74, contour: '#17121F' }, bouche: { x: 0, y: -24, w: 13, levre: '#B3263C' }, sourcil: ['#17121F', 5],
    devant: n => P('M-39,-60 Q-42,-104 0,-104 Q42,-104 39,-60 L30,-78 Q0,-84 -30,-78Z', '#17121F') + P('M-34,-98 Q-36,-140 -14,-138 Q0,-130 14,-138 Q36,-140 34,-98Z', '#3B395C') + L('M-35,-104 Q0,-114 35,-104', 11, '#F2B632')
      + P(n > 2 ? 'M-62,-88 Q-40,-104 0,-106 Q40,-104 56,-112 Q58,-92 30,-94 Q0,-98 -40,-88 Q-60,-80 -62,-88Z' : 'M-62,-90 Q-40,-104 0,-106 Q40,-104 62,-90 Q58,-82 38,-90 Q0,-98 -38,-90 Q-58,-82 -62,-90Z', '#2B2A44')
      + P('M-5,-104 Q-9,-124 0,-128 Q9,-124 5,-104Z', '#2FD0C4', 'stroke-width="3.5"') + C(0, -121, 2, ENCRE, NS),
    objet: () => P('M-18,8 Q-28,-28 -8,-32 L-14,-48 L-4,-40 L4,-40 L14,-48 L8,-30 Q26,-22 18,8Z', '#F5E9D8') + C(-5, -32, 2, ENCRE, NS) + C(5, -32, 2, ENCRE, NS) + L('M-2,-27 L0,-25 L2,-27', 2.4) + L('M18,4 Q36,2 32,-16', 6, ENCRE) + L('M-11,-22 Q0,-16 11,-22', 4, '#2FD0C4'),
    ko: 'La famille est en deuil.', entree: 'bureau',
  },
  /* 7 ————————————————————————————————————————— */
  {
    id: 'neptune', nom: 'Neptunor 3000', court: 'Neptunor', titre: 'Cyborg des abysses, garantie expirée',
    histoire: 'Envoyé du futur pour sauver les océans. Il n’est pas étanche. Un poisson rouge pilote l’ensemble depuis l’accident.',
    cri: '« Je reviendrai. Dès que le joint est changé. »', voix: 70, fond: '#117A8B', clair: '#7CF5E6',
    bras: { l: 47, ep: 15, coul: '#6E8894', manche: null, x: 58, main: '#F26B3A', m: 14, anneaux: true },
    jambes: { x: 22, hanche: -76, ep: 16, coul: '#6E8894', anneaux: true },
    pied: () => P('M-17,-13 L13,-13 Q35,-10 36,3 L-19,3Z', '#F26B3A', 'stroke-width="4"') + L('M-6,-12 L-6,2 M8,-12 L8,2', 3),
    cou: -198, taille: 1,
    torse: n => R(-58, -198, 116, 124, 26, '#29B3B0') + OMBRE('M26,-198 L32,-198 Q58,-198 58,-172 L58,-100 Q58,-74 32,-74 L12,-74 Q40,-90 40,-130 Q40,-180 26,-198Z') + LUEUR('M-48,-176 Q-48,-190 -34,-190 L-26,-190 Q-42,-180 -42,-150 L-48,-150Z')
      + C(0, -138, 37, '#F0C24B') + C(0, -138, 27, n > 3 ? '#8EC9DB' : '#BDF0FF') + `<g class="poisson">` + P('M-16,-138 Q-6,-150 8,-141 L18,-149 L18,-128 L8,-135 Q-6,-126 -16,-138Z', '#FF7A1A', 'stroke-width="3.5"') + C(-7, -140, n > 1 ? 3.6 : 2.2, '#fff', 'stroke-width="1.6"') + C(-7, -140, 1.2, ENCRE, NS) + '</g>'
      + (n > 0 ? L('M12,-162 L6,-150 L14,-146', 2.6, '#FFFFFF') : '') + (n > 2 ? L('M-24,-128 L-10,-124 L-14,-114 M20,-128 L8,-120', 2.6, '#FFFFFF') : '') + [[-46, -186], [46, -186], [-46, -86], [46, -86]].map(([x, y]) => C(x, y, 4, '#E8F4F4', 'stroke-width="3"')).join('')
      + R(-26, -92, 52, 11, 4, '#F26B3A', 'stroke-width="4"'),
    trous: [], bosses: true,
    dos: () => L('M-30,-40 Q-62,-44 -58,-8 M30,-40 Q62,-44 58,-8', 15) + L('M-30,-40 Q-62,-44 -58,-8 M30,-40 Q62,-44 58,-8', 7, '#F26B3A'),
    tete: n => R(-16, -14, 32, 20, 4, '#4E646E') + R(-42, -98, 84, 72, 20, '#29B3B0') + OMBRE('M18,-98 L24,-98 Q42,-98 42,-78 L42,-46 Q42,-26 22,-26 L8,-26 Q28,-36 28,-62 Q28,-90 18,-98Z') + LUEUR('M-34,-80 Q-34,-92 -22,-92 L-14,-92 Q-28,-86 -28,-66 L-34,-66Z')
      + P('M-30,-34 L30,-34 L26,-6 Q0,4 -26,-6Z', '#7C97A3') + [-20, -7, 7, 20].map((x, i) => L(`M${x},-12 Q${x * 1.2},4 ${x * 1.1},${18 + (i % 2) * 7}`, 13) + L(`M${x},-12 Q${x * 1.2},4 ${x * 1.1},${18 + (i % 2) * 7}`, 6, n > 2 && i === 1 ? '#5B4B50' : '#7CF5E6')).join('') + C(-44, -60, 8, '#F0C24B') + C(44, -60, 8, '#F0C24B'),
    yeux: { x: 17, y: -66, r: 12, iris: '#E8334A', carre: true }, bouche: { x: 0, y: -23, w: 16, grille: true },
    devant: n => P('M-30,-96 Q0,-112 30,-96Z', '#F0C24B') + L('M0,-100 L0,-138', 8) + L('M0,-100 L0,-138', 4, '#F0C24B') + (n > 2 ? L('M-18,-122 L-18,-114 L18,-114 L24,-126', 8) + L('M-18,-122 L-18,-114 L18,-114 L24,-126', 4, '#F0C24B') : L('M-18,-136 L-18,-114 L18,-114 L18,-136', 8) + L('M-18,-136 L-18,-114 L18,-114 L18,-136', 4, '#F0C24B')),
    objet: () => R(-4, -58, 8, 84, 3, '#C98A5A', 'stroke-width="4"') + P('M-22,-58 Q-20,-84 0,-84 Q20,-84 22,-58Z', '#D9432F') + L('M-22,-58 L22,-58', 6, '#9E2A1C'),
    ko: 'Hors garantie.', entree: 'sphere',
  },
  /* 8 ————————————————————————————————————————— */
  {
    id: 'icare', nom: 'Icare Bernard', court: 'Icare Bernard', titre: 'Cascadeur, 47 crashs, 0 regret',
    histoire: 'Cire, plumes et scotch double face : il a toujours volé trop près du soleil, du sol, et des lignes à haute tension.',
    cri: '« C’était prévu. Tout était prévu. »', voix: 190, fond: '#3AA0E0', clair: '#FFE34D',
    bras: { l: 46, ep: 17, coul: '#E0352F', manche: null, x: 45, main: '#7A4A26', m: 12 },
    jambes: { x: 18, hanche: -84, ep: 18, coul: '#E0352F' },
    pied: () => P('M-14,-24 L11,-24 L12,-11 Q33,-8 32,3 L-14,3Z', '#7A4A26', 'stroke-width="4"') + L('M-14,-15 L12,-15', 3.5),
    cou: -196, taille: .99, ailes: true,
    torse: () => P('M-44,-196 Q0,-208 44,-196 Q50,-140 38,-84 Q0,-70 -38,-84 Q-50,-140 -44,-196Z', '#E0352F') + OMBRE('M44,-196 L28,-201 Q36,-140 20,-77 L38,-84 Q50,-140 44,-196Z') + L('M0,-190 L0,-98', 4) + P('M0,-168 L0,-168', '#fff') + P('M-26,-178 L-22,-168 L-11,-167 L-19,-160 L-17,-149 L-26,-155 L-35,-149 L-33,-160 L-41,-167 L-30,-168Z', '#FFE34D', 'stroke-width="3.5"')
      + L('M-41,-126 L41,-126', 9, '#FFFFFF') + R(-42, -102, 84, 13, 5, '#7A4A26') + R(-10, -105, 20, 19, 4, '#FFE34D', 'stroke-width="4"') + R(12, -176, 22, 15, 3, '#FFFFFF', 'stroke-width="3.5"') + `<text x="23" y="-164" font-size="12" font-weight="900" text-anchor="middle" fill="${ENCRE}" stroke="none" font-family="Lilita">47</text>`,
    trous: [[-22, -114], [26, -140], [20, -90]],
    dos: () => '',
    echarpe: true,
    tete: () => P('M-37,-62 Q-38,-98 0,-98 Q38,-98 37,-62 Q38,-34 24,-16 Q0,-2 -24,-16 Q-38,-34 -37,-62Z', '#F2BE94') + OMBRE('M12,-98 Q38,-96 37,-62 Q38,-34 24,-16 Q12,-8 0,-8 Q26,-28 25,-60 Q26,-86 12,-98Z') + E(0, -46, 10, 8, '#E39A72', 'stroke-width="4"'),
    moustache: n => P('M0,-40 Q-14,-46 -26,-36 Q-38,-28 -44,-40 Q-42,-18 -22,-22 Q-8,-22 0,-34 Q8,-22 22,-22 Q42,-18 44,-40 Q38,-28 26,-36 Q14,-46 0,-40Z', n > 2 ? '#4A3327' : '#8A4B1F', 'stroke-width="4"'),
    yeux: { x: 15, y: -62, r: 10.5, iris: '#3A7DBF' }, bouche: { x: 0, y: -19, w: 11 }, sourcil: ['#8A4B1F', 6],
    devant: n => P('M-41,-56 Q-48,-110 0,-112 Q48,-110 41,-56 Q46,-34 34,-30 L33,-66 Q30,-80 0,-80 Q-30,-80 -33,-66 L-34,-30 Q-46,-34 -41,-56Z', '#7A4A26') + OMBRE('M18,-109 Q48,-102 41,-56 Q46,-34 34,-30 L33,-66 Q32,-92 18,-109Z') + L('M-42,-88 L42,-88', 6)
      + C(-17, -92, 15, '#C6D2DE') + C(17, -92, 15, '#C6D2DE') + C(-17, -92, 9, '#9EE3FF', 'stroke-width="3"') + C(17, -92, 9, n > 1 ? '#5E7480' : '#9EE3FF', 'stroke-width="3"') + (n > 1 ? L('M11,-98 L18,-92 L14,-88 L23,-84', 2.4, '#fff') : ''),
    objet: () => '',
    ko: 'C’était prévu.', entree: 'crash',
  },
  /* 9 ————————————————————————————————————————— */
  {
    id: 'titou', nom: 'Titou Golio', court: 'Titou', titre: 'Charlatan ambulant, diplômé de nulle part',
    histoire: 'Il vend le même flacon contre la calvitie, les impôts et les fantômes. L’effet secondaire le plus connu, c’est sa coiffure.',
    cri: '« Satisfait ou… attendez, où est passée la sortie ? »', voix: 215, fond: '#1F9E8F', clair: '#FF8AC2',
    peau: '#FBE3D0', bras: { l: 46, ep: 18, coul: '#FF8A1F', manche: ['#8E3FD1', 52], x: 49, main: '#FBE3D0', m: 12 },
    jambes: { x: 19, hanche: -82, ep: 18, coul: '#FFD21F', manche: ['#E8334A', 52] },
    pied: () => P('M-14,-11 L10,-11 Q26,-8 36,-13 Q41,-6 33,3 L-14,3Z', '#2F7DE1', 'stroke-width="4"') + C(37, -13, 5, '#FFD21F', 'stroke-width="3.5"'),
    cou: -196, taille: 1,
    torse: () => P('M-34,-100 L-62,-40 L-40,-52 L-28,-34 L-14,-84Z', '#2FB56A') + P('M34,-100 L62,-40 L40,-52 L28,-34 L14,-84Z', '#2F7DE1')
      + P('M-47,-196 Q0,-211 47,-196 Q56,-145 42,-84 Q0,-70 -42,-84 Q-56,-145 -47,-196Z', '#FFF9EC')
      + P('M-22,-203 L0,-150 L22,-203 L30,-200 L27,-79 Q0,-72 -27,-79 L-30,-200Z', '#FFD21F') + [[-15, -164], [15, -164], [-14, -128], [14, -128], [-13, -96], [13, -96]].map(([x, y], i) => C(x, y, 5, ['#E8334A', '#2F7DE1', '#2FB56A'][i % 3], NS)).join('') + L('M0,-150 L0,-76', 3.5) + C(0, -138, 3.6, ENCRE, NS) + C(0, -112, 3.6, ENCRE, NS)
      + P('M-47,-197 L-24,-205 L-17,-150 L-25,-78 L-42,-84 Q-56,-145 -47,-197Z', '#8E3FD1') + P('M47,-197 L24,-205 L17,-150 L25,-78 L42,-84 Q56,-145 47,-197Z', '#E8334A')
      + P('M-48,-138 L-28,-142 L-25,-116 L-46,-112Z', '#2FD0C4', 'stroke-width="3.5" stroke-dasharray="6 6"') + P('M28,-122 L47,-124 L44,-98 L27,-97Z', '#FF8A1F', 'stroke-width="3.5" stroke-dasharray="6 6"')
      + P('M-44,-198 L-22,-207 L-14,-164 L-32,-172Z', '#FF8AC2') + P('M44,-198 L22,-207 L14,-164 L32,-172Z', '#2FD0C4') + OMBRE('M47,-197 L38,-201 Q44,-140 33,-80 L42,-84 Q56,-145 47,-197Z')
      + P('M0,-191 L-27,-206 L-29,-176Z', '#2F7DE1', 'stroke-width="4"') + P('M0,-191 L27,-206 L29,-176Z', '#2F7DE1', 'stroke-width="4"') + C(-19, -191, 3.4, '#fff', NS) + C(19, -191, 3.4, '#fff', NS) + C(0, -191, 7, '#FFD21F', 'stroke-width="4"'),
    trous: [[-34, -96], [33, -152], [4, -92]],
    dos: n => n > 3 ? P('M-36,-60 L-56,-74 L-42,-84 L-58,-104 L-34,-104 L-30,-124 L-12,-110 L2,-128 L14,-110 L32,-122 L34,-102 L54,-98 L42,-82 L52,-68 L36,-60Z', '#1D1822')
      : P('M-36,-50 L-62,-56 L-48,-70 L-74,-84 L-52,-92 L-68,-118 L-42,-112 L-46,-142 L-22,-124 L-12,-151 L4,-126 L24,-149 L28,-122 L52,-138 L46,-110 L72,-112 L54,-90 L75,-78 L49,-68 L60,-52 L36,-50Z', '#1D1822'),
    tete: () => C(-37, -56, 8, '#FBE3D0') + C(37, -56, 8, '#FBE3D0') + P('M-36,-62 Q-38,-98 0,-98 Q38,-98 36,-62 Q37,-28 0,-6 Q-37,-28 -36,-62Z', '#FBE3D0') + OMBRE('M12,-98 Q38,-96 36,-62 Q37,-28 0,-6 Q25,-26 25,-60 Q26,-86 12,-98Z')
      + E(-23, -41, 8, 5, '#FFA9A0', NS) + E(23, -41, 8, 5, '#FFA9A0', NS) + L('M-3,-55 Q8,-45 -2,-42', 3.5) + C(-38, -46, 4.5, '#FFD21F', 'stroke-width="3"') + P('M-6,-10 L6,-10 L0,4Z', '#1D1822', 'stroke-width="3"'),
    moustache: n => L('M-2,-34 Q-13,-40 -22,-33 Q-31,-27 -35,-37', 4.5) + (n > 2 ? L('M2,-34 Q13,-40 22,-33 L30,-24', 4.5) : L('M2,-34 Q13,-40 22,-33 Q31,-27 35,-37', 4.5)),
    yeux: { x: 16, y: -65, r: 11, iris: '#7A4A26' }, bouche: { x: 0, y: -23, w: 13 }, sourcil: ['#1D1822', 6],
    devant: n => n > 3 ? P('M-37,-76 Q-38,-104 0,-106 Q38,-104 37,-76 L24,-88 L10,-82 L-6,-90 L-20,-82Z', '#1D1822')
      : P('M-39,-70 Q-44,-108 0,-112 Q44,-108 39,-70 L32,-92 L22,-86 L11,-98 L-1,-87 L-12,-98 L-22,-86 L-32,-92Z', '#1D1822') + L('M-24,-101 L-16,-113 M6,-103 L16,-116', 3.5, '#5A5168'),
    objet: () => FLACON,
    ko: 'Ni repris, ni échangé.', entree: 'foire',
  },
];
const persoPar = id => PERSOS.find(p => p.id === id) || PERSOS[0];

/* ——— Niveau de dégâts visible : 0 (frais) à 4 (épave) ——— */
const niveauDegats = pv => pv > 80 ? 0 : pv > 60 ? 1 : pv > 40 ? 2 : pv > 20 ? 3 : 4;

/* ——— Visage : yeux, sourcils, bouche selon l'expression ——— */
const EXPR = {
  neutre: { o: 1, s: 0, b: 'sourire' }, joie: { o: 1.05, s: -8, b: 'rire' }, fier: { o: .7, s: 6, b: 'coin' },
  peur: { o: 1.25, s: -14, b: 'dents', p: .55 }, douleur: { o: .12, s: 16, b: 'grimace' }, ko: { x: 1, s: -10, b: 'langue' },
  rage: { o: .8, s: 20, b: 'grimace' }, surprise: { o: 1.3, s: -16, b: 'o', p: .6 }, triste: { o: .8, s: -20, b: 'triste' }, pense: { o: .8, s: 10, b: 'coin', rx: 4, ry: -4 }, dort: { o: .05, s: 0, b: 'o' },
};
function bouche(b, type, n) {
  const { x, y, w } = b, lv = b.levre, bord = lv ? `stroke="${lv}" stroke-width="6"` : 'stroke-width="4"';
  const dentManque = n > 2 ? `<rect x="${x + w * .1}" y="${y - 6}" width="${w * .45}" height="9" fill="${ENCRE}" stroke="none"/>` : '';
  if (b.grille && type !== 'langue') {
    const hh = { rire: 9, o: 11, grimace: 8, dents: 8 }[type] || 4; let s = R(x - w, y - hh, w * 2, hh * 2, 4, ENCRE, 'stroke-width="3"');
    for (let i = -2; i <= 2; i++) if (!(n > 2 && i === 1)) s += R(x + i * w * .36 - 2, y - hh + 2, 4, hh * 2 - 4, 1, type === 'grimace' || type === 'dents' ? '#FF7A5C' : '#7CF5E6', NS); return s;
  }
  switch (type) {
    case 'rire': return `<path d="M${x - w},${y - 6} Q${x},${y - 1} ${x + w},${y - 6} Q${x + w * .7},${y + 13} ${x},${y + 14} Q${x - w * .7},${y + 13} ${x - w},${y - 6}Z" fill="#7A1230" ${bord}/>` + `<path d="M${x - w * .8},${y - 4} Q${x},${y} ${x + w * .8},${y - 4} L${x + w * .7},${y + 1} Q${x},${y + 4} ${x - w * .7},${y + 1}Z" fill="#fff" stroke="none"/>` + dentManque + E(x, y + 9, w * .4, 4, '#FF6B7D', NS);
    case 'coin': return `<path d="M${x - w * .7},${y + 1} Q${x + w * .2},${y + 5} ${x + w * .9},${y - 6}" fill="none" ${bord}/>`;
    case 'dents': case 'grimace': { const d = type === 'dents' ? 6 : 8, k = type === 'dents' ? 2 : -3; return `<path d="M${x - w},${y - d + k + 2} Q${x},${y - d - k} ${x + w},${y - d + k + 2} L${x + w},${y + d - 1} Q${x},${y + d - 5} ${x - w},${y + d - 1}Z" fill="#fff" ${bord}/>` + L(`M${x - w * .5},${y - d + 1} L${x - w * .5},${y + d - 2} M${x},${y - d + 1} L${x},${y + d - 3} M${x + w * .5},${y - d + 1} L${x + w * .5},${y + d - 2} M${x - w},${y} L${x + w},${y}`, 2.4) + (n > 2 ? R(x + 1, y - d + 2, w * .46, d - 1, 1, ENCRE, NS) : ''); }
    case 'langue': return `<path d="M${x - w},${y + 2} Q${x - w / 2},${y - 5} ${x},${y} Q${x + w / 2},${y + 5} ${x + w},${y - 2}" fill="none" ${bord}/>` + `<path d="M${x},${y + 1} Q${x},${y + 19} ${x + 8},${y + 18} Q${x + 15},${y + 16} ${x + 12},${y + 1}Z" fill="#FF6B7D" stroke-width="3.5"/>`;
    case 'o': return `<ellipse cx="${x}" cy="${y + 2}" rx="${w * .5}" ry="${w * .62}" fill="#7A1230" ${bord}/>`;
    case 'triste': return `<path d="M${x - w * .8},${y + 6} Q${x},${y - 7} ${x + w * .8},${y + 6}" fill="none" ${bord}/>`;
    default: return `<path d="M${x - w * .8},${y - 2} Q${x},${y + 8} ${x + w * .8},${y - 2}" fill="none" ${bord}/>`;
  }
}
function visage(p, expr, n, cligne) {
  const x = EXPR[expr] || EXPR.neutre, Y = p.yeux; let s = '';
  for (const c of [-1, 1]) {
    const cx = c * Y.x, cocard = n > 1 && c === -1;
    if (cocard) s += E(cx - 1, Y.y + 1, Y.r + 8, Y.r + 7, '#6B3A8E', 'opacity=".85" stroke="none"') + E(cx - 2, Y.y + 5, Y.r + 4, Y.r, '#A05BB5', 'opacity=".6" stroke="none"');
    if (x.x) { const q = Y.r * .7; s += L(`M${cx - q},${Y.y - q} L${cx + q},${Y.y + q} M${cx + q},${Y.y - q} L${cx - q},${Y.y + q}`, 5.5); }
    else {
      let o = x.o * (Y.lourd || 1); if (cligne) o = .08; if (cocard) o = Math.min(o, .5);
      if (o < .16) s += L(`M${cx - Y.r},${Y.y} Q${cx},${Y.y + 5} ${cx + Y.r},${Y.y}`, 5);
      else {
        const ry = Y.r * o;
        s += Y.carre ? R(cx - Y.r, Y.y - ry, Y.r * 2, ry * 2, 5, '#1B2A33') : E(cx, Y.y, Y.r, ry, '#fff', Y.contour ? `stroke-width="6"` : 'stroke-width="4"');
        if (Y.carre) s += C(cx + (x.rx || 0), Y.y + (x.ry || 0) * .5, 6.5 * (x.p || 1), cocard ? '#8D8791' : Y.iris, NS) + C(cx - 2, Y.y - 2, 2, '#fff', NS);
        else {
          const r = Y.r * .52 * (x.p || 1), px = cx - c * 2 + (x.rx || 0), py = Y.y + (x.ry || 0) * .6;
          s += (Y.iris ? C(px, py, Math.min(r + 2, ry), Y.iris, NS) : '') + `<g class="pup">${C(px, py, Math.min(r * (Y.iris ? .66 : 1), ry * .9), ENCRE, NS) + C(px - 1.6, py - 2.2, r * .36, '#fff', NS)}</g>`;
          if (Y.paup || cocard) s += `<path d="M${cx - Y.r - 1},${Y.y - ry * .3} Q${cx},${Y.y - ry * 1.7} ${cx + Y.r + 1},${Y.y - ry * .3} Q${cx},${Y.y - ry * .7} ${cx - Y.r - 1},${Y.y - ry * .3}Z" fill="${cocard ? '#A05BB5' : Y.paup}" stroke-width="3"/>`;
        }
        if (Y.cils) s += L(`M${cx + c * Y.r},${Y.y - ry * .5} L${cx + c * (Y.r + 7)},${Y.y - ry - 3} M${cx + c * Y.r * .7},${Y.y - ry * .9} L${cx + c * (Y.r + 2)},${Y.y - ry - 8}`, 3);
      }
    }
    const [sc, sw] = p.sourcil || [ENCRE, 5], sy = Y.y - Y.r * 1.25 - 5 - (x.s < 0 ? 3 : 0), a = c * x.s;
    if (!p.lunettes) s += `<g transform="translate(${cx} ${sy}) rotate(${a})">` + L(`M${-Y.r},2 Q0,-4 ${Y.r},2`, sw + 4) + L(`M${-Y.r},2 Q0,-4 ${Y.r},2`, sw - (sc === ENCRE ? 0 : 1), sc) + '</g>';
  }
  return s;
}
/* Serpents (Germaine), tresses (Brünhilde), ailes et écharpe (Icare) : ils bougent, donc sont redessinés. */
function serpents(t, n) {
  const base = [[-34, -72, -62, -78], [-32, -86, -58, -112], [-20, -97, -36, -136], [0, -100, 0, -146], [20, -97, 36, -136], [32, -86, 58, -112], [34, -72, 62, -78]];
  return base.map(([x, y, X, Y], i) => {
    const w = Math.sin(t / 420 + i * 1.7) * 7, mou = n > 2 && i % 2 ? .55 : 1, hx = x + (X - x) * mou + w, hy = y + (Y - y) * mou + Math.cos(t / 510 + i) * 3 + (n > 3 ? 14 : 0), mx = (x + hx) / 2 - w * 1.8, my = (y + hy) / 2 - 6;
    const d = `M${x},${y} Q${mx},${my} ${hx},${hy}`, c = i % 2 ? '#3FA66B' : '#57BF7B', f = x === 0 ? 1 : Math.sign(x);
    return L(d, 17) + L(d, 9, c) + E(hx, hy, 10, 8, c, 'stroke-width="4"') + C(hx + f * 3 - 3, hy - 3, 2.4, '#fff', NS) + C(hx + f * 3 + 3, hy - 3, 2.4, '#fff', NS) + C(hx + f * 3 - 3, hy - 3, 1.1, ENCRE, NS) + C(hx + f * 3 + 3, hy - 3, 1.1, ENCRE, NS)
      + (n > 2 && i % 2 ? '' : `<g transform="translate(${(x + hx) / 2 - w * .9} ${(y + hy) / 2 - 3}) rotate(${Math.atan2(hy - y, hx - x) * 57.3 + 90})">` + R(-12, -6, 24, 12, 5, i % 3 ? '#FF6FA8' : '#FFD21F', 'stroke-width="3"') + '</g>');
  }).join('');
}
function tresses(t, n) {
  return [-1, 1].map(c => {
    if (c === 1 && n > 2) return L(`M34,-44 Q48,-34 44,-20`, 20) + L(`M34,-44 Q48,-34 44,-20`, 12, '#F2B632') + L('M40,-18 L36,-8 M46,-18 L47,-7 M52,-20 L57,-11', 4, '#F2B632');
    const w = Math.sin(t / 480 + c) * 5; let s = '';
    for (let i = 0; i < 4; i++) s += E(c * (38 + i * 5) + w * i * .35, -40 + i * 17, 11 - i * .6, 10, i % 2 ? '#FFCB4F' : '#F2B632', 'stroke-width="4"');
    return s + R(c * 57 + w * 1.4 - 8, 22, 16, 9, 3, '#E0352F', 'stroke-width="3.5"');
  }).join('');
}
function ailes(t, n, batt = 0) {
  const nb = [6, 5, 4, 3, 1][n];
  return [-1, 1].map(c => {
    const a = Math.sin(t / 380) * 4 + batt; let s = '';
    for (let i = 0; i < nb; i++) s += `<path transform="translate(${c * 34} -176) scale(${c} 1) rotate(${-34 + i * 19 - a})" d="M0,-9 Q48,-22 ${92 - i * 7},-4 Q56,16 0,9Z" fill="${i % 2 ? '#FFFFFF' : '#EAF4FF'}" stroke-width="4"/>`;
    return s + `<g transform="translate(${c * 42} -172) rotate(${c * 30})">` + R(-14, -7, 28, 14, 2, '#C6CED6', 'stroke-width="3.5"') + '</g>';
  }).join('');
}
function echarpe(t) {
  const w = Math.sin(t / 300) * 9;
  return P(`M-18,-6 Q-52,${-2 + w * .4} -86,${-14 + w} L-82,${8 + w} Q-50,${20 + w * .4} -14,10Z`, '#FFFFFF') + P('M-28,-10 Q0,6 28,-10 L30,6 Q0,22 -30,6Z', '#FFFFFF');
}

/* Accidents du visage communs à tous. */
function abimes(p, n) {
  let s = '';
  if (n >= 1) s += pansement(24, -40 - (p.id === 'minotaure' ? 14 : 0), -24, .8);
  if (n >= 2) s += p.bosses ? pansement(-26, -90, 30, .8) : `<g transform="translate(24 -96)">` + E(0, 0, 13, 11, '#F0776A', 'stroke-width="4"') + C(-3, -4, 3, '#fff', 'opacity=".7" stroke="none"') + '</g>';
  if (n >= 3) s += L('M-39,-86 Q0,-76 39,-90', 17) + L('M-39,-86 Q0,-76 39,-90', 10, '#FFFFFF') + L('M-24,-86 L-18,-78 M4,-84 L10,-77', 2, '#CFC8C0') + P('M34,-92 L54,-104 L50,-92 L60,-84 L38,-84Z', '#FFFFFF', 'stroke-width="3.5"') + C(-14, -82, 4, '#F0776A', NS);
  if (n >= 4) s += suie(-20, -28, 1) + suie(26, -58, .8);
  return s;
}
function teteSVG(p, n, expr, t = 0, cligne = false) {
  return (p.dos ? p.dos(n) : '') + (p.serpents ? serpents(t, n) : '') + p.tete(n) + (p.cornes ? p.cornes(n) : '') + bouche(p.bouche, (EXPR[expr] || EXPR.neutre).b, n) + (p.moustache ? p.moustache(n) : '') + visage(p, expr, n, cligne) + (p.lunettes ? p.lunettes(n) : '')
    + p.devant(n) + (p.tresses ? tresses(t, n) : '') + abimes(p, n);
}
const TRAIT = `stroke="${ENCRE}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
/* Portrait seul (barre de vie, tirage, classement). */
function portrait(p, n = 0, expr = 'neutre') {
  return `<svg viewBox="-78 -154 156 176" aria-hidden="true" style="--trou:${p.fond}"><g ${TRAIT}>${p.ailes ? '' : ''}${teteSVG(p, n, expr, 0)}</g></svg>`;
}

/* ——— La marionnette ——— */
const POSE0 = { x: 0, y: 0, rot: 0, sx: 1, sy: 1, buste: 0, tete: 0, ty: 0, aG: 14, bG: -10, aD: 14, bD: -10, gx: 0, gy: 0, dx: 0, dy: 0 };
class Marionnette {
  constructor(p, parent) {
    this.p = p; this.n = 0; this.expr = 'neutre'; this.action = 'repos'; this.t0 = 0; this.pose = { ...POSE0 }; this.face = 1; this.x = 0; this.y = 0; this.ech = 1; this.rot = 0; this.objetVisible = true; this.cligne = 0; this.proch = 2000; this.opacite = 1;
    const s = 'http://www.w3.org/2000/svg', g = (k, par) => { const e = document.createElementNS(s, 'g'); if (k) e.setAttribute('class', k); par.appendChild(e); return e; };
    this.racine = g('perso', parent); this.racine.style.setProperty('--trou', p.fond);
    this.ombre = document.createElementNS(s, 'ellipse'); this.ombre.setAttribute('fill', ENCRE); this.ombre.setAttribute('opacity', '.25'); this.ombre.setAttribute('rx', 62); this.ombre.setAttribute('ry', 11); this.racine.appendChild(this.ombre);
    this.corps = g('', this.racine); for (const [k, v] of [['stroke', ENCRE], ['stroke-width', 5], ['stroke-linejoin', 'round'], ['stroke-linecap', 'round']]) this.corps.setAttribute(k, v);
    this.gAiles = g('', this.corps); this.gJ = [this.membre(-1, 'jambe'), this.membre(1, 'jambe')]; this.buste = g('', this.corps);
    this.gTorse = g('', this.buste); this.gTete = g('', this.buste); this.gA = [this.membre(-1, 'bras', this.buste), this.membre(1, 'bras', this.buste)]; this.gPlus = g('', this.corps);
    this.dessiner();
  }
  membre(c, type, par = this.corps) {
    const s = 'http://www.w3.org/2000/svg', g = document.createElementNS(s, 'g'); par.appendChild(g);
    const spec = type === 'bras' ? this.p.bras : this.p.jambes, tr = (w, col, dash) => { const e = document.createElementNS(s, 'path'); e.setAttribute('fill', 'none'); e.setAttribute('stroke', col); e.setAttribute('stroke-width', w); if (dash) { e.setAttribute('pathLength', 100); e.setAttribute('stroke-dasharray', `${dash} 200`); e.setAttribute('stroke-linecap', 'butt'); } g.appendChild(e); return e; };
    const paths = [tr(spec.ep + 8, ENCRE), tr(spec.ep, spec.coul)];
    if (spec.manche) { paths.push(tr(spec.ep + 13, ENCRE, spec.manche[1] + 3), tr(spec.ep + 5, spec.manche[0], spec.manche[1])); }
    if (spec.anneaux) { const e = tr(spec.ep, '#4E646E'); e.setAttribute('stroke-dasharray', '4 8'); e.setAttribute('stroke-linecap', 'butt'); paths.push(e); }
    const bout = document.createElementNS(s, 'g'); g.appendChild(bout); return { g, paths, bout, c, type };
  }
  dessiner() {
    const { p, n } = this; let s = p.torse(n);
    (p.trous || []).slice(0, [0, 0, 1, 2, 3][n]).forEach(([x, y], i) => s += trou(x, y, .85 + i * .12, i * 40));
    if (p.bosses && n > 1) s += pansement(-36, -108, 40, .9) + (n > 2 ? pansement(38, -168, -30, 1) : '');
    if (n > 2) s += suie(-20, -120, 1.1); if (n > 3) s += suie(26, -160, 1.3);
    if (n > 3) s += L(`M-${p.bras.x - 6},-190 L20,-104`, 13) + L(`M-${p.bras.x - 6},-190 L20,-104`, 7, '#FFFFFF');
    this.gTorse.innerHTML = s;
    this.gJ.forEach(m => m.bout.innerHTML = m.c < 0 && n > 2 ? R(-15, -30, 29, 32, 8, '#FFFFFF', 'stroke-width="4"') + L('M-14,-20 L13,-24 M-14,-10 L13,-14', 2.4, '#CFC8C0') + E(15, -2, 8, 5, p.peau || p.bras.main) : p.pied());
    this.gA.forEach(m => {
      const M = p.bras.m, f = p.bras.main; m.bout.innerHTML = (m.c > 0 && this.objetVisible && p.objet ? `<g class="objet">${p.objet()}</g>` : '') + C(0, 0, M, f, 'stroke-width="4.5"') + `<path d="M${-M * .2},${-M * .7} Q${-M * 1.3 * m.c},${-M * 1.2} ${-M * .9 * m.c},${-M * .1}" fill="${f}" stroke-width="4"/>` + (m.c < 0 && n > 1 ? L(`M${-M + 2},2 L${M - 2},-3`, 6, '#FFFFFF') : '');
    });
    this.redresse = true;
  }
  degats(n) { if (n !== this.n) { this.n = n; this.dessiner(); } }
  objet(v) { this.objetVisible = v; this.dessiner(); }
  jouer(action, expr) { this.action = action; if (expr) this.expr = expr; this.t0 = Horloge.t; }
  placer(x, y = this.y, ech = this.ech) { this.x = x; this.y = y; this.ech = ech; }
  cible(t) {
    const q = { ...POSE0 }, s = t - this.t0, n = this.n, id = this.p.id, S = Math.sin; let k = .2;
    const res = S(t / 420);
    switch (this.action) {
      case 'marche': { const v = n > 2 ? 150 : 105, c = S(s / v), d = Math.cos(s / v), boite = n > 2 ? 1 : 0; q.gx = c * 30; q.gy = -Math.max(0, d) * 20; q.dx = -c * 30 * (boite ? .5 : 1); q.dy = -Math.max(0, -d) * (boite ? 6 : 20); q.y = -Math.abs(d) * 7; q.rot = boite ? c * 7 : c * 2; q.aG = -c * 34 + 10; q.aD = c * 34 + 10; q.bG = -22; q.bD = -22; q.tete = c * 4 + (boite ? 6 : 0); k = .5; break; }
      case 'joie': { const c = Math.abs(S(s / 150)); q.y = -c * 34; q.aG = 150 + S(s / 90) * 14; q.aD = 150 - S(s / 90) * 14; q.bG = q.bD = 14; q.sy = 1 + c * .05; q.sx = 1 - c * .04; q.gx = -c * 8; q.dx = c * 8; q.tete = S(s / 150) * 7; k = .45; break; }
      case 'danse': { const b = S(s / 165), c = S(s / 330); q.x = c * 14; q.buste = b * 9; q.tete = -b * 11; q.y = -Math.abs(b) * 9;
        if (id === 'minotaure') { const h = c > 0; q.aD = h ? 150 : 30; q.bD = h ? 8 : 30; q.aG = 34; q.bG = -96; q.gx = -20; q.dx = 22 + b * 8; q.dy = b > 0 ? -8 : 0; }
        else if (id === 'neptune') { q.aG = 90; q.bG = b > 0 ? 90 : -90; q.aD = 90; q.bD = b > 0 ? -90 : 90; q.rot = 0; }
        else if (id === 'anubis' || id === 'cleo') { q.aG = 82; q.bG = 84; q.aD = 62; q.bD = -118 + b * 16; q.tete = c * 12; }
        else if (id === 'icare') { q.aG = 88 + b * 26; q.aD = 88 + b * 26; q.bG = q.bD = b * 20; }
        else { q.aG = 70 + b * 60; q.aD = 70 - b * 60; q.bG = q.bD = 40; q.gx = b * 12; q.dx = b * 12; } k = .5; break; }
      case 'peur': q.x = S(t / 22) * 2.4; q.aG = 128; q.bG = 118; q.aD = 128; q.bD = 118; q.sy = .95; q.gx = 7; q.dx = -7; q.tete = S(t / 30) * 2.5; q.y = 0; k = .5; break;
      case 'douleur': { const c = Math.exp(-s / 420); q.rot = -13 * c + S(s / 40) * 6 * c; q.buste = -16 * c; q.aG = 70 + 40 * c; q.aD = 62 + 50 * c; q.bG = q.bD = 60; q.tete = -20 * c; q.sy = 1 - .1 * c; k = .6; break; }
      case 'sonne': { const c = S(s / 330); q.rot = c * 7; q.tete = S(s / 330 - .8) * 16; q.aG = 14; q.aD = 14; q.bG = c * 24; q.bD = -c * 24; q.x = c * 8; q.sy = .97; k = .25; break; }
      case 'chute': q.aG = 130 + S(s / 48) * 46; q.aD = 130 - S(s / 48) * 46; q.bG = q.bD = 34; q.gx = S(s / 55) * 22; q.dx = -S(s / 55) * 22; q.gy = -8; q.dy = -8; k = .7; break;
      case 'ko': q.rot = -90; q.y = -26; q.x = 90; q.aG = 100; q.aD = 60; q.bG = 40; q.bD = 40; q.gx = -8; q.dx = 10; q.tete = -10; k = .3; break;
      case 'ecrase': q.sy = .14; q.sx = 1.9; k = .8; break;
      case 'triomphe': { const c = S(s / 260); q.aD = 162; q.bD = 6; q.aG = 52; q.bG = -104; q.gx = -13; q.dx = 13; q.tete = c * 4; q.y = 0; q.sy = 1.03 + c * .012; k = .3; break; }
      case 'nargue': q.aG = 58; q.bG = -112; q.aD = 58; q.bD = -112; q.buste = S(s / 190) * 8; q.tete = -S(s / 190) * 9; q.gx = -9; q.dx = 9; k = .35; break;
      case 'salut': q.aD = 148 + S(s / 100) * 18; q.bD = 14; q.tete = 6; k = .4; break;
      case 'question': q.aD = 150; q.bD = 20; q.aG = 40; q.bG = -84; q.buste = 7; q.tete = 9; k = .3; break;
      case 'accroupi': q.sy = .72; q.sx = 1.08; q.aG = 40; q.bG = -70; q.aD = 22; q.bD = 12; q.tete = 14; k = .5; break;
      case 'assis': q.gx = -10; q.dx = 10; q.aG = 34; q.bG = -80; q.aD = 34; q.bD = -80; q.tete = res * 2; break;
      case 'fige': break;
      case 'pense': q.aG = 40; q.bG = -80; q.aD = 26; q.bD = 128; q.tete = 7 + res * 2; q.sy = 1 + res * .008; break;
      default: q.sy = 1 + res * .013; q.sx = 1 - res * .009; q.aG = 14 + res * 3; q.aD = 16 - res * 3; q.tete = S(t / 900) * 3; q.bG = -14; q.bD = -14;
        if (id === 'cleo' || id === 'valkyrie') { q.aG = 52; q.bG = -100; } if (id === 'minotaure') { q.y = -Math.abs(S(t / 330)) * 4; q.dx = 6; }
    }
    if (n > 2 && !['ko', 'ecrase', 'chute', 'marche'].includes(this.action)) { q.rot += S(t / 700) * 2.5 + 3; q.tete += 7; q.sy *= .98; }
    if (n > 3 && !['ko', 'ecrase'].includes(this.action)) { q.aG = 36; q.bG = -112; q.buste += 7; }
    return [q, k];
  }
  maj(dt, t) {
    const [q, k] = this.cible(t), f = this.redresse ? 1 : 1 - (1 - k) ** (dt / 16.7), P = this.pose; this.redresse = false;
    for (const c in q) P[c] += (q[c] - P[c]) * f;
    const p = this.p, ech = this.ech * p.taille;
    this.racine.setAttribute('transform', `translate(${this.x.toFixed(1)} ${this.y.toFixed(1)}) rotate(${this.rot.toFixed(1)}) scale(${(ech * this.face).toFixed(3)} ${ech.toFixed(3)})`);
    this.racine.setAttribute('opacity', this.opacite);
    const haut = Math.max(0, this.solY !== undefined ? this.solY - this.y : 0); this.ombre.setAttribute('opacity', this.sansOmbre || haut > 260 ? 0 : .25 * (1 - haut / 280)); this.ombre.setAttribute('cy', haut / ech + 2);
    this.corps.setAttribute('transform', `translate(${P.x.toFixed(1)} ${P.y.toFixed(1)}) rotate(${P.rot.toFixed(1)}) scale(${P.sx.toFixed(3)} ${P.sy.toFixed(3)})`);
    const H = p.jambes.hanche; this.buste.setAttribute('transform', `rotate(${P.buste.toFixed(1)} 0 ${H})`);
    this.gTete.setAttribute('transform', `translate(0 ${p.cou + P.ty}) rotate(${P.tete.toFixed(1)})`);
    this.proch -= dt; if (this.proch < 0) { this.cligne = 130; this.proch = rnd(1600, 4200); } this.cligne -= dt;
    const mobile = p.serpents || p.tresses || p.echarpe, cle = `${this.expr}|${this.n}|${this.cligne > 0}`;
    if (cle !== this.cle || (mobile && (this.trame = (this.trame || 0) + 1) % 3 === 0)) { this.cle = cle; this.gTete.innerHTML = (p.echarpe ? echarpe(t) : '') + teteSVG(p, this.n, this.expr, t, this.cligne > 0); }
    if (p.ailes && (this.trameA = (this.trameA || 0) + 1) % 3 === 1) this.gAiles.innerHTML = `<g transform="rotate(${P.buste.toFixed(1)} 0 ${H})">` + ailes(t, this.n, ['danse', 'joie', 'chute'].includes(this.action) ? Math.sin(t / 70) * 22 : 0) + '</g>';
    this.gJ.forEach(m => {
      const x0 = m.c * p.jambes.x, y0 = H + 4, fx = m.c * (p.jambes.x + 3) + (m.c < 0 ? P.gx : P.dx), fy = (m.c < 0 ? P.gy : P.dy) - 10, lon = -y0 - 10, d = Math.hypot(fx - x0, fy - y0), pli = Math.sqrt(Math.max(0, lon * lon - d * d)) * .75 + 2;
      const d2 = `M${x0},${y0} Q${(x0 + fx) / 2 + pli},${(y0 + fy) / 2} ${fx.toFixed(1)},${fy.toFixed(1)}`; m.paths.forEach(e => e.setAttribute('d', d2)); m.bout.setAttribute('transform', `translate(${fx.toFixed(1)} ${(fy + 7).toFixed(1)}) rotate(${(fy < -14 ? (fy + 10) * -1 : 0).toFixed(1)})`);
    });
    this.gA.forEach(m => {
      const a = (m.c < 0 ? P.aG : P.aD) * Math.PI / 180, b = a + (m.c < 0 ? P.bG : P.bD) * Math.PI / 180, l = p.bras.l, x0 = m.c * p.bras.x, y0 = -184 + (p.cou + 196) * .8, ex = x0 + m.c * Math.sin(a) * l, ey = y0 + Math.cos(a) * l, hx = ex + m.c * Math.sin(b) * l, hy = ey + Math.cos(b) * l;
      const qx = ex + (ex - (x0 + hx) / 2) * .7, qy = ey + (ey - (y0 + hy) / 2) * .7, d2 = `M${x0},${y0} Q${qx.toFixed(1)},${qy.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}`;
      m.paths.forEach(e => e.setAttribute('d', d2)); m.bout.setAttribute('transform', `translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(m.c > 0 && this.objetVisible && p.objet && p.objet() ? m.c * (180 - b * 57.3) * .35 : m.c * (180 - b * 57.3)).toFixed(1)})`);
    });
    if (this.n > 3 || this.action === 'sonne' || this.action === 'ko') {
      const e = []; for (let i = 0; i < 4; i++) { const a = t / 330 + i * TAU / 4; e.push(`<path transform="translate(${(Math.cos(a) * 52).toFixed(1)} ${(p.cou - 112 + Math.sin(a) * 13).toFixed(1)}) scale(.8)" d="M0,-12 L3.5,-4 L12,-4 L5,1.5 L8,10 L0,5 L-8,10 L-5,1.5 L-12,-4 L-3.5,-4Z" fill="#FFE34D" stroke-width="3.5"/>`); } this.gPlus.innerHTML = e.join(''); this.plus = 1;
    } else if (this.plus) { this.gPlus.innerHTML = ''; this.plus = 0; }
  }
  retirer() { this.racine.remove(); }
}
