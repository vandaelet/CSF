/* Maakt de puzzels van het schaakatelier (schaakatelier/puzzels.js).
   De Lichess-puzzeldatabank was hier niet te downloaden, dus speelt onze eigen schaakcomputer
   partijen tegen zichzelf (een sterke kant tegen een kant die soms een fout maakt). Na elke fout
   zoeken we of de andere kant een unieke winnende zet heeft. Elke puzzel wordt gecontroleerd:
   de oplossing moet duidelijk de beste zet zijn (minstens 2 pionnen beter dan de tweede beste).
   Gebruik: node tools/schaakpuzzels.js <uit.json> <aantal-partijen> <zaad>   */
require('../schaakatelier/vendor/chess.js');
const E = require('../schaakatelier/engine.js');
const fs = require('fs');
const [, , UIT = '/tmp/puzzels.json', N = '50', ZAAD = '1'] = process.argv;
let zaad = Number(ZAAD) * 7919;
Math.random = () => { zaad = (zaad * 16807) % 2147483647; return (zaad - 1) / 2147483646; };
const W = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function materiaal(c, kleur) { let s = 0; for (const rij of c.board()) for (const v of rij) if (v) s += (v.color === kleur ? 1 : -1) * W[v.type]; return s; }
const uitkomst = fs.existsSync(UIT) ? JSON.parse(fs.readFileSync(UIT, 'utf8')) : [];
const gezien = new Set(uitkomst.map(p => p.fen.split(' ').slice(0, 4).join(' ')));

function aanval(c, sq, kleur) { return c.attackers(sq, kleur); }
function thema(c0, lijn, kleur, mat) {
  const t = [];
  if (mat) { t.push(lijn.filter((_, i) => i % 2 === 0).length === 1 ? 'mat1' : 'mat'); }
  const c = new Chess(c0.fen()); const m = c.move(lijn[0]);
  if (mat && lijn.length === 1 && (m.piece === 'r' || m.piece === 'q') && /[18]/.test(m.to[1]) && /[18]/.test((c.board().flat().find(v => v && v.type === 'k' && v.color !== kleur) || {}).square || '')) t.push('achterste-rij');
  if (m.captured && !mat && lijn.length === 1) {
    const c1 = new Chess(c0.fen());
    if (!c1.attackers(m.to, kleur === 'w' ? 'b' : 'w').length) t.push('hangend');
  }
  /* vork: na de eerste zet valt het stuk twee waardevolle doelen aan (of koning + stuk) */
  const tegen = kleur === 'w' ? 'b' : 'w', doelen = [];
  for (const rij of c.board()) for (const v of rij) if (v && v.color === tegen && (v.type === 'k' || W[v.type] >= 3)) {
    if (c.attackers(v.square, kleur).includes(m.to)) doelen.push(v.type);
  }
  if (doelen.length >= 2 && !mat) t.push('vork');
  if (c.inCheck() && !mat) t.push('schaak');
  return t;
}

const MATMODUS = process.env.MAT === '1';
function matPuzzel(fen, kleur, vorigeUci, sleutel) {
  const q = E.zoek(fen, { diepte: 3 });
  if (!q.beste || q.score < E.MAT - 100) return null;
  const r = E.zoek(fen, { diepte: 5, alle: true });
  if (!r.beste || r.score < E.MAT - 100) return null;
  const ply = E.MAT - r.score, k = Math.ceil(ply / 2);
  if (k > 3 || r.zetten.length < 2) return null;
  if (r.zetten[1].score >= E.MAT - 100 && E.MAT - r.zetten[1].score <= ply + 2) return null;   // een tweede zet zet (bijna) even snel mat
  const lijn = [], c = new Chess(fen);
  for (let i = 0; i < 2 * k - 1; i++) {
    const z = i === 0 ? r : E.zoek(c.fen(), { diepte: 2 * k - i + 1 });
    if (!z.beste) return null;
    const m = c.move(z.beste); lijn.push(m.from + m.to + (m.promotion || ''));
    if (i % 2 === 0 && i > 0) {
      const alt = E.zoek(new Chess(fens(lijn, fen, i)).fen(), { diepte: 2 * k - i + 1, alle: true });
      if (alt.zetten.length > 1 && alt.zetten[1].score >= E.MAT - 100) return null;   // ook later moet de matzet uniek zijn
    }
  }
  if (!c.isCheckmate()) return null;
  const th = thema(new Chess(fen), lijn.map(u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })), kleur, true);
  const eerste = new Chess(fen).move({ from: lijn[0].slice(0, 2), to: lijn[0].slice(2, 4), promotion: lijn[0][4] });
  const forcing = eerste.san.includes('+') || !!eerste.captured;
  const n = k === 1 ? (th.includes('achterste-rij') || forcing ? 1 : 2) : k === 2 ? (forcing ? 3 : 4) : (forcing ? 5 : 6);
  gezien.add(sleutel);
  return { fen, z: lijn, n, t: th, v: vorigeUci };
}
function fens(lijn, fen, tot) { const c = new Chess(fen); for (let i = 0; i < tot; i++) c.move({ from: lijn[i].slice(0, 2), to: lijn[i].slice(2, 4), promotion: lijn[i][4] }); return c.fen(); }
function onderzoek(fen, vorigeUci) {
  const sleutel = fen.split(' ').slice(0, 4).join(' ');
  if (gezien.has(sleutel)) return null;
  const c = new Chess(fen), kleur = c.turn();
  /* mat in 1, 2 of 3 (ook als de stelling al gewonnen was): de matzet moet uniek zijn */
  const mt = matPuzzel(fen, kleur, vorigeUci, sleutel); if (mt) return mt;
  if (MATMODUS) return null;
  if (Math.abs(materiaal(c, kleur)) > 2) return null;   // enkel stellingen die (bijna) gelijk stonden: de winst komt uit de tactiek
  const snel = E.zoek(fen, { diepte: 2 });
  if (!snel.beste || snel.score < 200) return null;
  const r = E.zoek(fen, { diepte: 4, alle: true });
  if (r.zetten.length < 2) return null;
  const b = r.zetten[0].score, s2 = r.zetten[1].score;
  if (b < 250 || b - s2 < 200) return null;
  const mat0 = materiaal(c, kleur);
  const lijn = [r.zetten[0].uci], work = new Chess(fen);
  work.move(r.zetten[0].san);
  let mat = work.isCheckmate();
  for (let stap = 1; stap < 3 && !mat; stap++) {
    if (materiaal(work, kleur) - mat0 >= 2 && !work.inCheck()) {
      /* winst al binnen? kijk of de tegenstander niet meteen iets terugwint */
      const terug = E.zoek(work.fen(), { diepte: 3 });
      if (terug.zetten.length && -terug.zetten[0].score >= 180) break;
    }
    if (work.isGameOver()) break;
    const ant = E.zoek(work.fen(), { diepte: 4 });
    work.move(ant.beste); lijn.push(ant.uci);
    if (work.isGameOver()) return null;
    const v = E.zoek(work.fen(), { diepte: 4, alle: true });
    if (v.zetten.length < 2 || v.zetten[0].score - v.zetten[1].score < 200 || v.zetten[0].score < 200) return null;
    work.move(v.zetten[0].san); lijn.push(v.zetten[0].uci);
    mat = work.isCheckmate();
  }
  const winst = materiaal(work, kleur) - mat0;
  if (!mat) {
    if (winst < 2) return null;
    const terug = E.zoek(work.fen(), { diepte: 3 });
    if (terug.zetten.length && -terug.zetten[0].score < 180) return null;
  }
  const k = Math.ceil(lijn.length / 2), eerste = new Chess(fen).move({ from: lijn[0].slice(0, 2), to: lijn[0].slice(2, 4), promotion: lijn[0][4] });
  const forcing = !!(eerste.captured || eerste.san.includes('+'));
  const th = thema(new Chess(fen), lijn.map(u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })), kleur, mat);
  let n;
  if (k === 1) n = (mat || th.includes('hangend')) ? 1 : 2;
  else if (k === 2) n = forcing ? 3 : 4;
  else n = forcing ? 5 : 6;
  if (k === 2 && th.includes('vork') && forcing) n = 3;
  gezien.add(sleutel);
  return { fen, z: lijn, n, t: th, v: vorigeUci };
}

let partijen = 0, nieuw = 0, t0 = Date.now();
for (let g = 0; g < Number(N); g++) {
  const c = new Chess(), sterk = Math.random() < 0.5 ? 'w' : 'b';
  const zwak = [2, 3, 3, 4, 4, 5][Math.floor(Math.random() * 6)];
  for (let ply = 0; ply < 120 && !c.isGameOver(); ply++) {
    let r;
    if (ply < 6) r = E.zoek(c.fen(), { diepte: 1, ruis: 60 });
    else if (c.turn() === sterk) r = E.zoek(c.fen(), { diepte: 3, ruis: 10 });
    else r = E.zoek(c.fen(), E.niveau(zwak));
    if (!r.beste) break;
    const m = c.move(r.beste);
    if (ply >= 8) {
      const p = onderzoek(c.fen(), m.from + m.to + (m.promotion || ''));
      if (p) { uitkomst.push(p); nieuw++; }
    }
  }
  partijen++;
  if (g % 5 === 4) {
    fs.writeFileSync(UIT, JSON.stringify(uitkomst));
    const per = [1, 2, 3, 4, 5, 6].map(n => uitkomst.filter(p => p.n === n).length).join('/');
    console.log(`${partijen} partijen · ${nieuw} nieuw · per niveau ${per} · ${Math.round((Date.now() - t0) / 1000)}s`);
  }
}
fs.writeFileSync(UIT, JSON.stringify(uitkomst));
