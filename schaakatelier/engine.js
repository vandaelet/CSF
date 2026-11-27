/* =====================================================================
   Schaakatelier · eigen schaakcomputer (geen installatie, geen licentie)
   Alfa-bètazoeker met rustzoeken, gebouwd op chess.js (vendor/chess.js).
   Werkt in de browser (als Web Worker: engine-worker.js) en in Node
   (voor het maken en controleren van de puzzels).

   SchaakEngine.zoek(fen, opties) → { beste, score, pv, zetten }
     opties.diepte   zoekdiepte in halve zetten (1–7)
     opties.tijd     maximale denktijd in ms (stopt na de laatst afgewerkte diepte)
     opties.alle     true: de twee beste zetten exact beoordelen (voor puzzels: is de oplossing uniek?)
     opties.ruis     sterkte < 8: kies willekeurig tussen zetten die hoogstens ‘ruis’ centipion slechter zijn
   SchaakEngine.niveau(n) → opties voor tegenstander-sterkte 1–8
   Scores in centipion, vanuit de speler die aan zet is. Mat = ±(100000 − ply).
   ===================================================================== */
(function (wereld) {
  "use strict";
  var MAT = 100000, WAARDE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  /* stellingtabellen (vanuit wit, rij 0 = 8e rij) — vereenvoudigde evaluatie */
  var PST = {
    p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    ke: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50]
  };
  function veld(sq) { return "abcdefgh"[sq & 15] + (8 - (sq >> 4)); }
  function uci(m) { return veld(m.from) + veld(m.to) + (m.promotion || ""); }

  /* evaluatie vanuit wit */
  function evalueer(c) {
    var b = c._board, mat = 0, pos = 0, dames = 0, stukken = 0, kw = -1, kz = -1, sq, s, i;
    for (sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      s = b[sq]; if (!s) continue;
      if (s.type === "q") dames++;
      if (s.type !== "p" && s.type !== "k") stukken += WAARDE[s.type];
      if (s.type === "k") { if (s.color === "w") kw = sq; else kz = sq; continue; }
      i = ((s.color === "w" ? (sq >> 4) : 7 - (sq >> 4)) << 3) | (sq & 7);
      var v = WAARDE[s.type] + PST[s.type][i];
      if (s.color === "w") { mat += v; } else { mat -= v; }
    }
    var eind = dames === 0 || stukken <= 1300, t = eind ? PST.ke : PST.k;
    if (kw >= 0) pos += t[((kw >> 4) << 3) | (kw & 7)];
    if (kz >= 0) pos -= t[((7 - (kz >> 4)) << 3) | (kz & 7)];
    /* eindspel met veel meer materiaal: drijf de koning naar de rand (helpt bij mat zetten) */
    if (eind && Math.abs(mat) > 400 && kw >= 0 && kz >= 0) {
      var sterk = mat > 0 ? kz : kw, ander = mat > 0 ? kw : kz, rand = function (q) { var f = q & 7, r = q >> 4; return Math.max(3 - f, f - 4) + Math.max(3 - r, r - 4); };
      var afstand = Math.abs((sterk & 7) - (ander & 7)) + Math.abs((sterk >> 4) - (ander >> 4));
      pos += (mat > 0 ? 1 : -1) * (rand(sterk) * 10 + (14 - afstand) * 4);
    }
    return mat + pos;
  }
  function stand(c) { var e = evalueer(c); return c._turn === "w" ? e : -e; }

  function Zoeker(c, opties) {
    this.c = c; this.tt = new Map(); this.knopen = 0; this.killers = [];
    this.tot = opties.tijd ? Date.now() + opties.tijd : 0; this.max = opties.knopen || 0; this.stop = false;
  }
  Zoeker.prototype.ordening = function (zetten, ttZet, ply) {
    var k = this.killers[ply] || [];
    for (var i = 0; i < zetten.length; i++) {
      var m = zetten[i], s = 0;
      if (ttZet && m.from === ttZet.from && m.to === ttZet.to && m.promotion === ttZet.promotion) s = 1e6;
      else if (m.captured) s = 1e5 + WAARDE[m.captured] * 10 - WAARDE[m.piece];
      else if (m.promotion) s = 9e4;
      else if (k[0] && k[0].from === m.from && k[0].to === m.to) s = 8e4;
      else if (k[1] && k[1].from === m.from && k[1].to === m.to) s = 7e4;
      m._s = s;
    }
    zetten.sort(function (a, b) { return b._s - a._s; });
    return zetten;
  };
  Zoeker.prototype.tijdOp = function () {
    if ((this.knopen & 1023) === 0 && ((this.tot && Date.now() > this.tot) || (this.max && this.knopen > this.max))) this.stop = true;
    return this.stop;
  };
  Zoeker.prototype.rust = function (alfa, beta, ply) {
    this.knopen++; if (this.tijdOp()) return 0;
    var c = this.c, schaak = c._isKingAttacked(c._turn);
    if (!schaak) {
      var s = stand(c); if (s >= beta) return s; if (s > alfa) alfa = s;
    }
    if (ply > 40) return stand(c);
    var zetten = c._moves({ legal: false }), wij = c._turn, legaal = 0;
    if (!schaak) zetten = zetten.filter(function (m) { return m.captured || m.promotion; });
    this.ordening(zetten, null, ply);
    for (var i = 0; i < zetten.length; i++) {
      c._makeMove(zetten[i]);
      if (c._isKingAttacked(wij)) { c._undoMove(); continue; }
      legaal++;
      var v = -this.rust(-beta, -alfa, ply + 1); c._undoMove();
      if (this.stop) return 0;
      if (v >= beta) return v; if (v > alfa) alfa = v;
    }
    if (schaak && !legaal) return -MAT + ply;
    return alfa;
  };
  Zoeker.prototype.zoek = function (diepte, alfa, beta, ply) {
    var c = this.c;
    if (ply > 0 && c._halfMoves >= 4 && c._getPositionCount(c._hash) >= 2) return 0;   // herhaling = remise
    if (diepte <= 0) return this.rust(alfa, beta, ply);
    this.knopen++; if (this.tijdOp()) return 0;
    var sleutel = c._hash, t = this.tt.get(sleutel), ttZet = null, a0 = alfa;
    if (t) {
      ttZet = t.zet;
      if (t.diepte >= diepte && ply > 0) {
        if (t.soort === 0) return t.score;
        if (t.soort === 1 && t.score >= beta) return t.score;
        if (t.soort === 2 && t.score <= alfa) return t.score;
      }
    }
    var schaak = c._isKingAttacked(c._turn);
    if (schaak) diepte++;   // schaakverlenging
    if (c._halfMoves >= 100) return 0;
    var zetten = this.ordening(c._moves({ legal: false }), ttZet, ply), wij = c._turn;
    var beste = -Infinity, besteZet = null;
    for (var i = 0; i < zetten.length; i++) {
      var m = zetten[i];
      c._makeMove(m);
      if (c._isKingAttacked(wij)) { c._undoMove(); continue; }
      var v = -this.zoek(diepte - 1, -beta, -alfa, ply + 1); c._undoMove();
      if (this.stop) return 0;
      if (v > beste) { beste = v; besteZet = m; }
      if (v > alfa) alfa = v;
      if (alfa >= beta) {
        if (!m.captured) { var k = this.killers[ply] || (this.killers[ply] = []); if (!k[0] || k[0].from !== m.from || k[0].to !== m.to) { k[1] = k[0]; k[0] = m; } }
        break;
      }
    }
    if (!besteZet) return schaak ? -MAT + ply : 0;   // geen legale zet: mat of pat
    if (this.tt.size > 400000) this.tt.clear();
    this.tt.set(sleutel, { diepte: diepte, score: beste, zet: besteZet, soort: beste <= a0 ? 2 : beste >= beta ? 1 : 0 });
    return beste;
  };
  Zoeker.prototype.pv = function (max) {
    var c = this.c, lijn = [], gedaan = 0;
    while (lijn.length < max) {
      var t = this.tt.get(c._hash); if (!t || !t.zet) break;
      var legaal = c._moves({ legal: true }).filter(function (m) { return m.from === t.zet.from && m.to === t.zet.to && m.promotion === t.zet.promotion; })[0];
      if (!legaal) break;
      lijn.push(c._moveToSan(legaal, c._moves({ legal: true }))); c._makeMove(legaal); gedaan++;
    }
    while (gedaan--) c._undoMove();
    return lijn;
  };

  function zoek(fen, opties) {
    opties = opties || {};
    var c = new wereld.Chess(fen), z = new Zoeker(c, opties), diepte = opties.diepte || 4, wortel = c._moves({ legal: true });
    if (!wortel.length) return { beste: null, score: c._isKingAttacked(c._turn) ? -MAT : 0, pv: [], zetten: [] };
    var sanVan = function (m) { return c._moveToSan(m, wortel); };
    var lijst = wortel.map(function (m) { return { m: m, san: sanVan(m), uci: uci(m), score: 0 }; });
    var klaar = null;
    for (var d = 1; d <= diepte; d++) {
      /* venster: gewoon = enkel de beste exact; alle = de twee beste exact; ruis = alles binnen de marge exact */
      var b1 = -Infinity, b2 = -Infinity;
      lijst.sort(function (a, b) { return b.score - a.score; });
      var nieuw = [];
      for (var i = 0; i < lijst.length; i++) {
        var e = lijst[i], ondergrens = opties.ruis ? b1 - opties.ruis - 1 : opties.alle ? b2 : b1;
        c._makeMove(e.m);
        var v = -z.zoek(d - 1, -Infinity, -ondergrens, 1);
        c._undoMove();
        if (v > b1) { b2 = b1; b1 = v; } else if (v > b2) b2 = v;
        if (z.stop) break;
        nieuw.push({ m: e.m, san: e.san, uci: e.uci, score: v });
      }
      if (z.stop) break;
      lijst = nieuw.sort(function (a, b) { return b.score - a.score; }); klaar = d;
      if (Math.abs(lijst[0].score) > MAT - 100 && !opties.alle) break;   // mat gevonden
    }
    lijst.sort(function (a, b) { return b.score - a.score; });
    var keuze = lijst[0];
    if (opties.ruis && lijst.length > 1) {
      var marge = opties.ruis, kand = lijst.filter(function (e) { return e.score >= lijst[0].score - marge && Math.abs(lijst[0].score) < MAT - 100; });
      if (opties.blunder && Math.random() < opties.blunder) kand = lijst.slice(0, Math.min(lijst.length, 6));
      if (kand.length) keuze = kand[Math.floor(Math.random() * kand.length)];
    }
    c._makeMove(keuze.m); var vervolg = z.tt.size ? z.pv(9) : []; c._undoMove();
    return { beste: keuze.san, uci: keuze.uci, score: keuze.score, diepte: klaar, knopen: z.knopen, pv: [keuze.san].concat(vervolg),
      zetten: lijst.map(function (e) { return { san: e.san, uci: e.uci, score: e.score }; }) };
  }

  /* sterkte van de tegenstander: 1 (beginner) – 8 (sterk) */
  function niveau(n) {
    return [null,
      { diepte: 1, ruis: 400, blunder: 0.35 },
      { diepte: 1, ruis: 200, blunder: 0.15 },
      { diepte: 2, ruis: 120, blunder: 0.08 },
      { diepte: 2, ruis: 60, blunder: 0.03 },
      { diepte: 3, ruis: 30 },
      { diepte: 4, ruis: 15, tijd: 2500 },
      { diepte: 5, tijd: 3000 },
      { diepte: 7, tijd: 4000 }][Math.max(1, Math.min(8, n | 0))];
  }

  /* ---------- hulp voor lessen en bespreking ---------- */
  /* stukken van ‘kleur’ die aangevallen worden en niet (genoeg) verdedigd zijn */
  function onbeschermd(fen, kleur) {
    var c = new wereld.Chess(fen), uit = [], b = c._board, tegen = kleur === "w" ? "b" : "w";
    for (var sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      var s = b[sq]; if (!s || s.color !== kleur || s.type === "k") continue;
      var aanvallers = c.attackers(veld(sq), tegen), verdedigers = c.attackers(veld(sq), kleur);
      if (!aanvallers.length) continue;
      var goedkoopste = Math.min.apply(null, aanvallers.map(function (v) { return WAARDE[c.get(v).type] || 1000; }));
      if (!verdedigers.length || goedkoopste < WAARDE[s.type]) uit.push(veld(sq));
    }
    return uit;
  }
  /* wat dreigt de tegenstander? (we laten hem ‘nog eens’ spelen) */
  function dreiging(fen, diepte) {
    var d = fen.split(" "); d[1] = d[1] === "w" ? "b" : "w"; d[3] = "-";
    var c; try { c = new wereld.Chess(d.join(" ")); } catch (e) { return null; }
    if (c.inCheck()) return null;
    var nu = stand(c), r = zoek(c.fen(), { diepte: diepte || 2 });
    if (!r.beste) return null;
    var m = c.move(r.beste);
    return r.score - nu > 90 || r.score > MAT - 100 ? { zet: r.beste, van: m.from, naar: m.to, slaat: m.captured || null, mat: r.score > MAT - 100 } : null;
  }

  var API = { zoek: zoek, niveau: niveau, evalueer: evalueer, onbeschermd: onbeschermd, dreiging: dreiging, MAT: MAT, WAARDE: WAARDE };
  wereld.SchaakEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);
