/* Voegt de puzzelbestanden van tools/schaakpuzzels.js samen tot schaakatelier/puzzels.js.
   - dubbele stellingen eruit
   - extra thema’s: ‘lijn’ (penning of spies) en ‘stil’ (de eerste zet slaat niets en geeft geen schaak)
   - hoogstens MAX[n] puzzels per niveau
   Gebruik: node tools/schaakpuzzels-samen.js uit.js in1.json in2.json … */
require('../schaakatelier/vendor/chess.js');
const fs = require('fs');
const [, , UIT, ...IN] = process.argv, MAX = [0, 300, 150, 120, 120, 120, 120];
const W = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const alle = [], gezien = new Set();
for (const f of IN) for (const p of JSON.parse(fs.readFileSync(f, 'utf8'))) {
  const k = p.fen.split(' ').slice(0, 4).join(' '); if (gezien.has(k)) continue; gezien.add(k); alle.push(p);
}
const RICHT = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] }; RICHT.q = RICHT.b.concat(RICHT.r);
function lijnThema(p) {
  /* na de eerste zet: staat er op een lijn van een loper/toren/dame eerst een stuk van de tegenstander en daarachter een waardevoller stuk (of de koning)? */
  const c = new Chess(p.fen), m = c.move({ from: p.z[0].slice(0, 2), to: p.z[0].slice(2, 4), promotion: p.z[0][4] }), wij = m.color;
  for (const rij of c.board()) for (const v of rij) {
    if (!v || v.color !== wij || !RICHT[v.type]) continue;
    const f0 = v.square.charCodeAt(0) - 97, r0 = +v.square[1];
    for (const [df, dr] of RICHT[v.type]) {
      const lijn = [];
      for (let f = f0 + df, r = r0 + dr; f >= 0 && f < 8 && r >= 1 && r <= 8; f += df, r += dr) {
        const s = c.get('abcdefgh'[f] + r); if (s) { lijn.push(s); if (lijn.length === 2) break; }
      }
      if (lijn.length === 2 && lijn[0].color !== wij && lijn[1].color !== wij && lijn[0].type !== 'k' && W[lijn[1].type] > W[lijn[0].type] && W[lijn[1].type] >= 5) return true;
      if (lijn.length === 2 && lijn[0].color !== wij && lijn[1].color !== wij && lijn[0].type !== 'p' && W[lijn[0].type] > W[lijn[1].type] && W[lijn[0].type] >= 5 && lijn[1].type !== 'p') return true;
    }
  }
  return false;
}
for (const p of alle) {
  const c = new Chess(p.fen), m = c.move({ from: p.z[0].slice(0, 2), to: p.z[0].slice(2, 4), promotion: p.z[0][4] });
  p.t = (p.t || []).filter(t => t !== 'lijn' && t !== 'stil');
  /* niveau: hoe lang is de oplossing en hoe ‘zichtbaar’ is de eerste zet? */
  const k = Math.ceil(p.z.length / 2), schaakZet = /[+#]/.test(m.san), mat = p.t.includes('mat') || p.t.includes('mat1');
  if (k === 1) p.n = mat || p.t.includes('hangend') ? 1 : 2;
  else if (k === 2) p.n = mat ? (schaakZet ? 3 : 4) : schaakZet || m.captured ? 4 : 5;
  else p.n = mat && schaakZet ? 5 : 6;
  if (!m.captured && !m.san.includes('+') && !m.san.includes('#')) p.t.push('stil');
  if (!p.t.includes('mat1') && lijnThema(p)) p.t.push('lijn');
}
const uit = [];
/* bij te veel puzzels: eerst de zeldzame thema’s houden, dan de rest */
const zeldzaam = p => ['mat1', 'achterste-rij', 'mat', 'vork', 'lijn', 'stil', 'schaak'].some(t => p.t.includes(t)) ? 0 : 1;
for (let n = 1; n <= 6; n++) uit.push(...alle.filter(p => p.n === n).sort((a, b) => zeldzaam(a) - zeldzaam(b)).slice(0, MAX[n]));
const telling = [1, 2, 3, 4, 5, 6].map(n => uit.filter(p => p.n === n).length), th = {};
uit.forEach(p => p.t.forEach(t => { th[t] = (th[t] || 0) + 1; }));
fs.writeFileSync(UIT, '/* Puzzels van het schaakatelier: gemaakt en gecontroleerd met tools/schaakpuzzels.js (niet met de hand aanpassen).\n   fen = stelling, z = oplossing (uci, om beurten speler en tegenstander), n = niveau 1–6, t = thema’s, v = de zet die net gespeeld werd. */\nwindow.SCHAAK_PUZZELS = ' +
  JSON.stringify(uit.map((p, i) => ({ id: 'p' + (i + 1), fen: p.fen, z: p.z, n: p.n, t: p.t, v: p.v }))).replace(/\},\{/g, '},\n{') + ';\n');
console.log(uit.length, 'puzzels · per niveau', telling.join('/'), '· thema’s', JSON.stringify(th));
