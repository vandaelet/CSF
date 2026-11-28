/* =====================================================================
   SCHAAKATELIER (CSF)
   Opslag (Firestore): schaak/<e-mail> = niveau, rating, puzzels, lessen, partijen
   Toegang: iedereen met een schoolaccount (leerlingen én leerkrachten).
   Coaches zien bovendien het tabblad ‘Leerlingen’ met het niveau van iedereen.
   Zonder Firebase-koppeling (portaal-config.js op null) werkt alles lokaal in de browser.
   ===================================================================== */
const DOMEIN = CSF.domein || "svsl.be", V = "10.12.2", TESTSLEUTEL = "csf-testleerling";
const E = window.SchaakEngine, PUZ = (window.SCHAAK_PUZZELS || []), LESSEN = window.SCHAAK_LESSEN || [];
const NIVEAUS = [null, "Pion", "Paard", "Loper", "Toren", "Dame", "Koning"];
const STUKNAAM = { p: "pion", n: "paard", b: "loper", r: "toren", q: "dame", k: "koning" };
const DAGDOEL = 10;
const ROUTES = { A: "Route A · Ik leer schaken", B: "Route B · Ik speel beter", C: "Route C · Ik word sterk" };
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const vandaag = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const nu = () => new Date().toISOString();
const wacht = ms => new Promise(r => setTimeout(r, ms));
const toon = (id, ja) => { $(id).hidden = !ja; };
const uciVan = m => m.from + m.to + (m.promotion || "");

/* ---------- niveau en rating ---------- */
const niveauVan = r => Math.max(1, Math.min(6, Math.floor((r - 550) / 200) + 1));
const puzzelRating = p => 450 + p.n * 200 + ((p.i * 37) % 120) - 60;
const elo = (r, tegen, score, k) => Math.round(r + k * (score - 1 / (1 + Math.pow(10, (tegen - r) / 400))));
PUZ.forEach((p, i) => { p.i = i; p.id = p.id || "p" + i; });

/* ---------- toestand ---------- */
let A, F, auth, db, gebruiker = null, ID = "", COACH = false, LOKAAL = !CSF.firebaseConfig;
let S = null;          /* de gegevens van deze speler */
let VIEW = "start", opruimen = null;
function leeg(naam, klas) {
  return { naam: naam || "", klas: klas || "", rating: 0, niveau: 0, test: null, puzzels: { aantal: 0, juist: 0, reeks: 0, besteReeks: 0, gezien: [] },
    lessen: {}, partijen: [], dagen: {}, sterkte: 0, bijgewerkt: nu() };
}
function vulAan(d) { const l = leeg(); Object.keys(l).forEach(k => { if (d[k] == null) d[k] = l[k]; }); d.puzzels = Object.assign(l.puzzels, d.puzzels || {}); return d; }

/* ---------- opslag ---------- */
const RESERVE = () => "schaakatelier-" + ID;
function ref(...p) { return F.doc(db, ...p); }
let wachtBewaren = null;
function bewaar() {
  S.bijgewerkt = nu(); S.niveau = S.rating ? niveauVan(S.rating) : 0;
  try { localStorage.setItem(RESERVE(), JSON.stringify(S)); } catch (e) {}
  clearTimeout(wachtBewaren); wachtBewaren = setTimeout(async () => {
    if (LOKAAL) return;
    try { await F.setDoc(ref("schaak", ID), JSON.parse(JSON.stringify(S))); } catch (e) { wachtBewaren = setTimeout(bewaar, 8000); }
  }, 600);
  kop();
}

/* ---------- opstart ---------- */
async function start() {
  if (LOKAAL) { ID = "lokaal"; gebruiker = { displayName: "" }; return open(null); }
  const u = "https://www.gstatic.com/firebasejs/" + V + "/firebase-";
  const m = await Promise.all([import(u + "app.js"), import(u + "auth.js"), import(u + "firestore.js")]);
  A = m[1]; F = m[2]; const app = m[0].initializeApp(CSF.firebaseConfig); auth = A.getAuth(app); db = F.getFirestore(app);
  A.onAuthStateChanged(auth, async us => {
    gebruiker = us && us.email ? us : null;
    if (!gebruiker) { toon("laden", false); toon("app", false); toon("login", true); return; }
    const mail = gebruiker.email.toLowerCase();
    if (!mail.endsWith("@" + DOMEIN)) { $("login-melding").textContent = "Meld je aan met je schoolaccount (@" + DOMEIN + ")."; toon("laden", false); toon("login", true); return A.signOut(auth); }
    const veilig = p => p.catch(() => null);
    const [be, co] = await Promise.all([veilig(F.getDoc(ref("beheerders", mail))), veilig(F.getDoc(ref("coaches", mail)))]);
    COACH = !!((be && be.exists()) || (co && co.exists()));
    let test = false; try { test = COACH && localStorage.getItem(TESTSLEUTEL) === mail; } catch (e) {}
    ID = test ? "test--" + mail : mail;
    const ll = await veilig(F.getDoc(ref("leerlingen", ID)));
    open(ll && ll.exists() ? ll.data() : null);
  });
}
$("loginBtn").addEventListener("click", () => { const p = new A.GoogleAuthProvider(); p.setCustomParameters({ hd: DOMEIN, prompt: "select_account" }); A.signInWithPopup(auth, p).catch(() => {}); });
$("k-af").addEventListener("click", () => { if (LOKAAL) return; A.signOut(auth); });

async function open(leerling) {
  let d = null;
  if (!LOKAAL) { try { const s = await F.getDoc(ref("schaak", ID)); if (s.exists()) d = s.data(); } catch (e) {} }
  let r = null; try { r = JSON.parse(localStorage.getItem(RESERVE()) || "null"); } catch (e) {}
  if (r && (!d || String(r.bijgewerkt) > String(d.bijgewerkt))) { d = r; setTimeout(bewaar, 300); }
  S = vulAan(d || leeg((leerling && leerling.naam) || (gebruiker && gebruiker.displayName) || "", leerling && leerling.klas));
  if (leerling && leerling.klas && !S.klas) S.klas = leerling.klas;
  toon("laden", false); toon("login", false); toon("app", true); toon("tab-coach", COACH);
  kop(); ga(S.test ? "start" : "start");
}
function kop() {
  $("k-naam").textContent = (S.naam || "") + (ID.startsWith("test--") ? " · testleerling" : "");
  const b = $("k-niveau");
  if (S.rating) { b.hidden = false; b.innerHTML = "Niveau <b>" + niveauVan(S.rating) + "</b> · " + NIVEAUS[niveauVan(S.rating)] + " · " + S.rating; } else b.hidden = true;
}
document.querySelectorAll("nav.tabs [data-view]").forEach(b => b.addEventListener("click", () => ga(b.dataset.view)));
function ga(v, arg) {
  if (opruimen) { try { opruimen(); } catch (e) {} opruimen = null; }
  VIEW = v; document.querySelectorAll("nav.tabs [data-view]").forEach(b => b.setAttribute("aria-selected", b.dataset.view === v || (v === "test" && b.dataset.view === "start") || (v === "les" && b.dataset.view === "lessen")));
  const el = $("view"); el.innerHTML = "";
  ({ start: vStart, test: vTest, training: vTraining, lessen: vLessen, les: vLes, spelen: vSpelen, elkaar: vElkaar, checklist: vChecklist, coach: vCoach }[v] || vStart)(el, arg);
  window.scrollTo(0, 0);
}

/* =====================================================================
   SCHAAKCOMPUTER (in een worker; lukt dat niet, dan op de pagina zelf)
   ===================================================================== */
let werker = null, vraagNr = 0; const wachtend = {};
try { werker = new Worker("engine-worker.js?v=20261128d"); werker.onmessage = e => { const w = wachtend[e.data.id]; if (w) { delete wachtend[e.data.id]; w(e.data.r); } }; werker.onerror = () => { werker = null; }; } catch (e) { werker = null; }
function denk(fen, opties, soort) {
  if (!werker) return new Promise(r => setTimeout(() => r(soort === "dreiging" ? E.dreiging(fen, opties && opties.diepte) : E.zoek(fen, opties)), 20));
  return new Promise(r => { const id = ++vraagNr; wachtend[id] = r; werker.postMessage({ id, fen, opties, soort }); });
}

/* =====================================================================
   HET BORD
   ===================================================================== */
class Bord {
  constructor(el, o = {}) {
    this.el = el; this.o = o; this.wit = o.wit !== false; this.c = null; this.sel = null; this.laatst = null; this.extra = {};
    el.classList.add("bord"); el.setAttribute("role", "grid"); el.setAttribute("aria-label", "Schaakbord");
    el.addEventListener("pointerdown", e => this.neer(e));
    /* het bord moet altijd volledig in beeld staan: scroll er zo nodig naartoe */
    requestAnimationFrame(() => { const r = el.getBoundingClientRect(), kop = 72; if (r.top < kop || r.bottom > window.innerHeight) el.scrollIntoView({ block: r.height + kop > window.innerHeight ? "start" : "nearest", behavior: "smooth" }); });
    this._los = e => this.los(e); this._beweeg = e => this.beweeg(e);
  }
  zet(c, laatst) { this.c = c; this.laatst = laatst || this.laatst; this.sel = null; this.teken(); }
  draai() { this.wit = !this.wit; this.teken(); }
  markeer(soort, velden) { this.extra[soort] = velden || []; this.teken(); }
  wis(soort) { if (soort) delete this.extra[soort]; else this.extra = {}; this.teken(); }
  velden() { const v = []; for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const rr = this.wit ? r : 7 - r, ff = this.wit ? f : 7 - f; v.push("abcdefgh"[ff] + (8 - rr)); } return v; }
  teken() {
    const c = this.c, doelen = this.sel ? c.moves({ square: this.sel, verbose: true }) : [];
    const schaakVeld = c && c.inCheck() ? this.koningVeld(c.turn()) : null;
    this.el.innerHTML = this.velden().map((sq, i) => {
      const f = sq.charCodeAt(0) - 97, r = +sq[1], donker = (f + r) % 2 === 1, s = c ? c.get(sq) : null;
      const kl = ["vk"]; if (donker) kl.push("d");
      if (this.laatst && (this.laatst[0] === sq || this.laatst[1] === sq)) kl.push("laatst");
      if (this.sel === sq) kl.push("sel");
      if (schaakVeld === sq) kl.push("schaak");
      const d = doelen.find(m => m.to === sq); if (d) kl.push("doel", d.captured ? "vol" : "");
      Object.keys(this.extra).forEach(k => { if (this.extra[k].includes(sq)) kl.push(k); });
      const kolom = i % 8, rij = Math.floor(i / 8);
      return '<div class="' + kl.join(" ") + '" data-sq="' + sq + '" role="gridcell" aria-label="' + sq + (s ? " " + (s.color === "w" ? "witte " : "zwarte ") + STUKNAAM[s.type] : "") + '">' +
        (s ? '<img src="stukken/' + s.color + s.type.toUpperCase() + '.svg" alt="">' : "") +
        (kolom === 0 ? '<span class="co r">' + sq[1] + "</span>" : "") + (rij === 7 ? '<span class="co f">' + sq[0] + "</span>" : "") + "</div>";
    }).join("");
  }
  koningVeld(kleur) { for (const rij of this.c.board()) for (const v of rij) if (v && v.type === "k" && v.color === kleur) return v.square; return null; }
  veldBij(e) { const t = document.elementFromPoint(e.clientX, e.clientY); const v = t && t.closest && t.closest(".vk"); return v && this.el.contains(v) ? v.dataset.sq : null; }
  magZetten() { return this.c && !this.c.isGameOver() && (!this.o.mag || this.o.mag(this.c.turn())); }
  neer(e) {
    const sq = (e.target.closest(".vk") || {}).dataset ? e.target.closest(".vk").dataset.sq : null; if (!sq) return;
    this.stopSleep();
    if (this.o.klik) { this.o.klik(sq); return; }
    if (!this.magZetten()) return;
    if (this.sel && this.c.moves({ square: this.sel, verbose: true }).some(m => m.to === sq)) { this.probeer(this.sel, sq); return; }
    const s = this.c.get(sq);
    if (s && s.color === this.c.turn()) {
      this.sel = sq; this.teken(); e.preventDefault();
      this.sleep = { sq, x: e.clientX, y: e.clientY, img: null };
      window.addEventListener("pointermove", this._beweeg); window.addEventListener("pointerup", this._los);
    } else { this.sel = null; this.teken(); }
  }
  beweeg(e) {
    const s = this.sleep; if (!s) return;
    if (!s.img && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 6) {
      const p = this.c.get(s.sq); if (!p) { this.stopSleep(); return; } s.img = document.createElement("img"); s.img.className = "sleep"; s.img.src = "stukken/" + p.color + p.type.toUpperCase() + ".svg";
      const b = this.el.getBoundingClientRect().width / 8; s.img.style.width = s.img.style.height = b + "px"; document.body.appendChild(s.img);
      const v = this.el.querySelector('[data-sq="' + s.sq + '"] img'); if (v) v.style.opacity = ".3";
    }
    if (s.img) { s.img.style.left = e.clientX + "px"; s.img.style.top = e.clientY + "px"; }
  }
  stopSleep() { window.removeEventListener("pointermove", this._beweeg); window.removeEventListener("pointerup", this._los); if (this.sleep && this.sleep.img) this.sleep.img.remove(); this.sleep = null; }
  los(e) {
    window.removeEventListener("pointermove", this._beweeg); window.removeEventListener("pointerup", this._los);
    const s = this.sleep; this.sleep = null; if (!s) return;
    if (s.img) { s.img.remove(); const naar = this.veldBij(e); if (naar && naar !== s.sq && this.c.moves({ square: s.sq, verbose: true }).some(m => m.to === naar)) this.probeer(s.sq, naar); else this.teken(); }
  }
  async probeer(van, naar) {
    const opties = this.c.moves({ square: van, verbose: true }).filter(m => m.to === naar);
    let promotie;
    if (opties.length > 1 && opties[0].promotion) promotie = await this.kiesPromotie(this.c.turn());
    this.sel = null;
    const zet = { from: van, to: naar, promotion: promotie };
    if (this.o.opZet) await this.o.opZet(zet); else this.teken();
  }
  kiesPromotie(kleur) {
    return new Promise(r => {
      const d = document.createElement("div"); d.className = "promo";
      d.innerHTML = ["q", "r", "b", "n"].map(t => '<button type="button" data-t="' + t + '" aria-label="' + STUKNAAM[t] + '"><img src="stukken/' + kleur + t.toUpperCase() + '.svg" alt=""></button>').join("");
      d.addEventListener("pointerdown", e => { e.stopPropagation(); const b = e.target.closest("button"); if (b) { d.remove(); r(b.dataset.t); } });
      this.el.appendChild(d);
    });
  }
}

/* een leeg bord met één stuk en sterren (voor de les ‘De zetten’); werkt met de klasse Bord */
class MiniStelling {
  constructor(stuk, van, sterren) { this.stuk = stuk; this.sq = van; this.sterren = sterren.slice(); this.klaar = false; }
  get(sq) { return sq === this.sq ? { type: this.stuk, color: "w" } : undefined; }
  board() { return [[]]; }
  turn() { return "w"; }
  inCheck() { return false; }
  isGameOver() { return this.klaar; }
  moves(o) {
    if (o.square !== this.sq) return [];
    const f0 = this.sq.charCodeAt(0) - 97, r0 = +this.sq[1], uit = [], voeg = (f, r) => { if (f >= 0 && f < 8 && r >= 1 && r <= 8) uit.push({ from: this.sq, to: "abcdefgh"[f] + r, captured: null }); };
    const lijnen = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]] }; lijnen.q = lijnen.r.concat(lijnen.b);
    if (lijnen[this.stuk]) lijnen[this.stuk].forEach(([df, dr]) => { for (let k = 1; k < 8; k++) voeg(f0 + df * k, r0 + dr * k); });
    if (this.stuk === "k") for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) if (df || dr) voeg(f0 + df, r0 + dr);
    if (this.stuk === "n") [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(([df, dr]) => voeg(f0 + df, r0 + dr));
    if (this.stuk === "p") { if (r0 < 8) voeg(f0, r0 + 1); if (r0 === 2) voeg(f0, 4); }
    return uit.map(m => Object.assign(m, { captured: this.sterren.includes(m.to) ? "p" : null }));
  }
  move(m) { this.sq = m.to; this.sterren = this.sterren.filter(s => s !== m.to); if (this.stuk === "p" && m.to[1] === "8") this.stuk = "q"; return m; }
}

/* =====================================================================
   PUZZELS: kiezen en oplossen
   ===================================================================== */
function kiesPuzzel(rating, filter) {
  const gezien = new Set(S.puzzels.gezien || []);
  let kand = PUZ.filter(p => (!filter || filter(p)));
  const nieuw = kand.filter(p => !gezien.has(p.id)); if (nieuw.length) kand = nieuw;
  if (!kand.length) return null;
  kand.sort((a, b) => Math.abs(puzzelRating(a) - rating) - Math.abs(puzzelRating(b) - rating));
  const top = kand.slice(0, Math.min(6, kand.length));
  return top[Math.floor(Math.random() * top.length)];
}
/* één puzzel op een bord. klaar(score): 1 = juist zonder hulp, 0.5 = met hint, 0 = fout of oplossing bekeken */
function puzzelSpel(bordEl, statusEl, p, o = {}) {
  const c = new Chess(p.fen), speler = c.turn(); let stap = 0, score = 1, klaar = false, bezig = false, huidigLaatst = null;
  window.SCHAAK_HUIDIG = p;   /* handig voor de automatische test */
  const bord = new Bord(bordEl, { wit: speler === "w", mag: k => k === speler && !klaar && !bezig, opZet: zet });
  const vorige = p.v ? [p.v.slice(0, 2), p.v.slice(2, 4)] : null;
  bord.zet(c, vorige);
  const zeg = (t, kl) => { statusEl.className = "status " + (kl || ""); statusEl.innerHTML = t; };
  zeg((speler === "w" ? "Wit" : "Zwart") + " aan zet. " + (o.vraag || "Vind de beste zet."));
  async function zet(m) {
    const verwacht = p.z[stap], legaal = c.move(m); if (!legaal) { bord.teken(); return; }
    const juist = uciVan(legaal) === verwacht || (c.isCheckmate() && stap === p.z.length - 1);
    bord.markeer("goed", []); bord.zet(c, [legaal.from, legaal.to]);
    if (!juist) {
      score = 0; bezig = true; const terugLaatst = stap ? huidigLaatst : vorige; bord.markeer("fout", [legaal.to]); zeg("Niet juist. Even kijken waarom …", "fout");
      /* waarom was de zet fout? De computer speelt het beste antwoord en we tonen dat even op het bord */
      const u = await uitlegFout(c, legaal, p, stap);
      if (u.antwoord) { const a = c.move(u.antwoord); bord.zet(c, [a.from, a.to]); bord.markeer("fout", [a.to]); }
      zeg("Niet juist. " + u.tekst + (o.eenKans ? "" : " Probeer opnieuw of bekijk de oplossing."), "fout");
      await wacht(u.antwoord ? 2200 : 900);
      if (u.antwoord) c.undo();
      c.undo(); bord.wis("fout"); bord.zet(c, terugLaatst); bezig = false;
      if (o.eenKans) { klaar = true; await toonOplossing(true); zeg("Niet juist. " + u.tekst + " Zo moest het: " + oplossingSan(p) + ".", "fout"); o.klaar && o.klaar(0); }
      return;
    }
    stap++;
    if (stap >= p.z.length) return opgelost();
    zeg("Goed zo! Speel verder …", "goed");
    bezig = true; await wacht(450);
    const ant = c.move(p.z[stap]); stap++; huidigLaatst = [ant.from, ant.to]; bord.zet(c, huidigLaatst); bezig = false;
    if (stap >= p.z.length) return opgelost();
  }
  function opgelost() {
    klaar = true; bord.markeer("goed", [bord.laatst[1]]);
    zeg(score === 1 ? "✓ Opgelost!" : score > 0 ? "✓ Opgelost met een hint." : "Opgelost, maar niet in één keer.", score > 0 ? "goed" : "");
    o.klaar && o.klaar(score);
  }
  async function toonOplossing(stil) {
    klaar = true; score = 0;
    while (stap < p.z.length) { const m = c.move(p.z[stap]); stap++; bord.zet(c, [m.from, m.to]); await wacht(650); }
    if (!stil) zeg("Zo moest het: " + oplossingSan(p) + ".", "");
  }
  return {
    bord,
    hint() { if (klaar || bezig) return; score = Math.min(score, 0.5); bord.markeer("hint", [p.z[stap].slice(0, 2)]); zeg("Tip: zet met het gemarkeerde stuk.", ""); },
    async oplossing() { while (bezig) await wacht(100); if (klaar) return; await toonOplossing(); o.klaar && o.klaar(0); },
    get klaar() { return klaar; }
  };
}
/* uitleg bij een foute zet in een puzzel. c staat ná de foute zet. */
const STUKLID = { p: "je pion", n: "je paard", b: "je loper", r: "je toren", q: "je dame", k: "je koning" };
async function uitlegFout(c, fout, p, stap) {
  const tegen = c.turn() === "w" ? "wit" : "zwart", W = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  if (c.isStalemate()) return { tekst: "Met deze zet is het pat: remise, terwijl je kon winnen." };
  let r = null; try { r = await denk(c.fen(), { diepte: 3 }); } catch (e) {}
  if (r && r.beste) {
    const t = new Chess(c.fen()).move(r.beste);
    if (r.score > E.MAT - 100) return { tekst: "Na " + fout.san + " zet " + tegen + " je mat met " + r.beste + ".", antwoord: r.beste };
    if (t.captured && W[t.captured] >= 1 && r.score > 150) {
      return { tekst: "Na " + fout.san + " slaat " + tegen + " " + STUKLID[t.captured] + " op " + t.to + " met " + r.beste + "." + (fout.captured ? " Je slag levert dus niets op." : ""), antwoord: r.beste };
    }
    if (t.captured && fout.captured && W[t.captured] >= W[fout.captured]) return { tekst: "Je slaat een " + STUKNAAM[fout.captured] + ", maar " + tegen + " slaat terug met " + r.beste + ": dat levert niets op.", antwoord: r.beste };
  }
  /* de zet laat zelf niets hangen, maar mist de kans: zeg wat de oplossing oplevert (zonder ze te verklappen) */
  const o = new Chess(p.fen); for (let i = 0; i < stap; i++) o.move(p.z[i]);
  const speler = o.turn(); let winst = null, mat = false;
  for (let i = stap; i < p.z.length; i++) { const m = o.move(p.z[i]); if (m.color === speler && m.captured && (!winst || W[m.captured] > W[winst])) winst = m.captured; }
  mat = o.isCheckmate();
  if (mat) return { tekst: "Je zet laat de kans liggen: er is een zet die mat zet. Kijk eerst naar alle schaakzetten." };
  if (winst) return { tekst: "Je zet laat de kans liggen: er is een zet die een " + STUKNAAM[winst] + " wint. Kijk naar schaakzetten, slagen en dreigingen." };
  return { tekst: "Er is een sterkere zet. Kijk naar schaakzetten, slagen en dreigingen." };
}
function oplossingSan(p) { const c = new Chess(p.fen); return p.z.map(u => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san).join(" "); }
function registreer(p, score, k) {
  const P = S.puzzels; P.aantal++; if (score === 1) { P.juist++; P.reeks++; P.besteReeks = Math.max(P.besteReeks, P.reeks); } else P.reeks = 0;
  P.gezien = (P.gezien || []).concat(p.id).slice(-400);
  const oud = S.rating || 800; S.rating = Math.max(400, elo(oud, puzzelRating(p), score, k || 32));
  S.dagen[vandaag()] = (S.dagen[vandaag()] || 0) + 1;
  bewaar(); return S.rating - oud;
}

/* =====================================================================
   START
   ===================================================================== */
function vStart(el) {
  const vandaagN = S.dagen[vandaag()] || 0, n = S.rating ? niveauVan(S.rating) : 0;
  const volgende = volgendeLes();
  if (!S.test) {
    el.innerHTML = '<section class="vel"><p class="banner">Welkom in het schaakatelier</p><div class="in">' +
      "<p>Hier word je een sterkere schaker, op jouw tempo. Een korte test (ongeveer 10 minuten) bepaalt je niveau. Daarna krijg je puzzels, lessen en partijen die bij jou passen.</p>" +
      '<div class="raster"><div class="tegel"><h3>Doe de instaptest</h3><p>Een paar vragen en puzzels die steeds moeilijker worden.</p><button type="button" class="btn" id="st-test">Start de test</button></div>' +
      '<div class="tegel"><h3>Ik ken enkel de zetten</h3><p>Volg eerst de startcursus ‘Van de zetten naar je eerste plan’ (5 korte lessen).</p><button type="button" class="btn licht" id="st-cursus">Naar de startcursus</button></div></div></div></section>';
    $("st-test").onclick = () => ga("test"); $("st-cursus").onclick = () => ga("les", "s1");
    return;
  }
  const P = S.puzzels, grens = 550 + n * 200, voortgang = n >= 6 ? 100 : Math.max(0, Math.min(100, Math.round((S.rating - (grens - 200)) / 2)));
  el.innerHTML = '<section class="vel"><p class="banner">Mijn schaakatelier</p><div class="in">' +
    '<div class="niveaukaart"><div class="groot">' + n + '</div><div><b style="font-family:var(--display);font-size:20px">Niveau ' + n + " · " + NIVEAUS[n] + '</b><div class="hint">Rating ' + S.rating + (n < 6 ? " · nog " + Math.max(0, grens - S.rating) + " punten tot niveau " + (n + 1) : " · hoogste niveau") + '</div><div class="balk" style="margin-top:6px"><i style="width:' + voortgang + '%"></i></div></div></div>' +
    '<div class="tussen">Vandaag</div><p>' + vandaagN + " van de " + DAGDOEL + ' puzzels gemaakt.</p><div class="balk"><i style="width:' + Math.min(100, vandaagN * 100 / DAGDOEL) + '%"></i></div>' +
    '<div class="raster" style="margin-top:14px">' +
    '<div class="tegel"><h3>Puzzels</h3><p>' + P.juist + " van " + P.aantal + " juist · reeks " + P.reeks + '</p><button type="button" class="btn" id="st-puz">Los puzzels op</button></div>' +
    '<div class="tegel"><h3>' + (volgende ? "Volgende les" : "Lessen") + "</h3><p>" + (volgende ? esc(volgende.titel) : "Je volgde alle lessen van je niveau.") + '</p><button type="button" class="btn licht" id="st-les">' + (volgende ? "Open de les" : "Bekijk de lessen") + "</button></div>" +
    '<div class="tegel"><h3>Speel</h3><p>Tegen de computer op sterkte ' + sterkte() + '.</p><button type="button" class="btn licht" id="st-speel">Speel een partij</button></div></div>' +
    (S.route ? '<p class="hint" style="margin-top:14px">Leerroute in het CSF-project: <b>' + ROUTES[S.route] + "</b>.</p>" : "") +
    '<p class="hint" style="margin-top:14px">Niet tevreden met je niveau? <a href="#" id="st-opnieuw">Doe de instaptest opnieuw</a>.</p></div></section>';
  $("st-puz").onclick = () => ga("training"); $("st-les").onclick = () => volgende ? ga("les", volgende.id) : ga("lessen"); $("st-speel").onclick = () => ga("spelen");
  $("st-opnieuw").onclick = e => { e.preventDefault(); ga("test"); };
}
function volgendeLes() {
  const n = S.rating ? niveauVan(S.rating) : 0;
  return LESSEN.find(l => l.niveau <= n && l.niveau >= Math.max(0, n - 1) && !S.lessen[l.id] && (l.niveau > 0 || n <= 1)) || LESSEN.find(l => l.niveau === n && !S.lessen[l.id]) || null;
}
const sterkte = () => S.sterkte || Math.max(1, Math.min(8, (S.rating ? niveauVan(S.rating) : 1) + 1));

/* =====================================================================
   INSTAPTEST
   ===================================================================== */
const TESTVRAGEN = [
  { v: "Hoe vaak speel je schaak?", o: ["Ik ken enkel de zetten", "Soms, thuis of met vrienden", "Vaak, ook online", "In een schaakclub of op toernooien"], zelf: true },
  { v: "Je koning heeft al eens bewogen, maar staat nu terug op zijn beginveld. Mag je nog rokeren?", o: ["Ja", "Nee", "Alleen met de toren op h1"], j: 1 },
  { v: "Wit speelde net e2–e4. De zwarte pion staat op d4. Wat kan zwart?", fen: "4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 1", o: ["Niets: de pion staat ernaast", "De pion slaan ‘en passant’: dxe3", "De pion slaan op e4"], j: 1 },
  { v: "Je pion bereikt de laatste rij. Wat gebeurt er?", o: ["Hij blijft daar staan", "Hij wordt een dame, toren, loper of paard naar keuze", "Hij gaat terug naar het beginveld"], j: 1 },
  { v: "Zwart staat niet schaak, maar kan geen enkele zet doen. Wie wint?", fen: "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", o: ["Wit wint", "Zwart wint", "Niemand: het is pat (remise)"], j: 2 }
];
function vTest(el) {
  let fase = 0, kennis = 0, zelf = 0, rating = 800, nr = 0; const N = 8, uitslag = [], gezien = new Set();
  el.innerHTML = '<section class="vel"><p class="banner">Instaptest</p><div class="in" id="t-in"></div></section>';
  const inEl = $("t-in");
  function vraag() {
    const q = TESTVRAGEN[fase];
    inEl.innerHTML = '<div class="stappen">' + TESTVRAGEN.map((_, i) => "<i class=\"" + (i < fase ? "ok" : i === fase ? "nu" : "") + "\"></i>").join("") + "</div>" +
      '<h3>Vraag ' + (fase + 1) + " van " + TESTVRAGEN.length + "</h3><p>" + esc(q.v) + "</p>" + (q.fen ? '<div style="max-width:300px"><div id="t-bord"></div></div>' : "") +
      '<div class="keuzes">' + q.o.map((o, i) => '<button type="button" data-i="' + i + '">' + esc(o) + "</button>").join("") + "</div>";
    if (q.fen) new Bord($("t-bord"), { mag: () => false }).zet(new Chess(q.fen));
    inEl.querySelectorAll(".keuzes button").forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (q.zelf) zelf = i; else if (i === q.j) kennis++;
      fase++; if (fase < TESTVRAGEN.length) vraag(); else { rating = [600, 800, 1000, 1250][zelf]; puzzel(); }
    });
  }
  function puzzel() {
    if (nr >= N) return einde();
    const p = kiesPuzzel(rating, x => !gezien.has(x.id) && Math.abs(x.n - niveauVan(rating)) <= 1);
    if (!p) return einde();
    gezien.add(p.id);
    inEl.innerHTML = '<div class="stappen">' + Array.from({ length: N }, (_, i) => "<i class=\"" + (i < nr ? (uitslag[i] ? "ok" : "nok") : i === nr ? "nu" : "") + "\"></i>").join("") + "</div>" +
      '<div class="speel"><div id="t-bord"></div><div class="paneel"><h3>Puzzel ' + (nr + 1) + " van " + N + '</h3><div class="status" id="t-status"></div><p class="hint">Je hebt één kans per puzzel. Neem je tijd.</p><div class="knoppen"><button type="button" class="btn" id="t-verder" hidden>Volgende puzzel</button></div></div></div>';
    puzzelSpel($("t-bord"), $("t-status"), p, { eenKans: true, klaar: s => {
      uitslag.push(s === 1); rating = elo(rating, puzzelRating(p), s === 1 ? 1 : 0, 110); nr++;
      $("t-verder").hidden = false; $("t-verder").onclick = puzzel;
    } });
  }
  function einde() {
    const n = niveauVan(rating), cursus = n === 1 && (kennis < 3 || zelf === 0);
    S.rating = rating; S.test = { datum: nu(), rating, niveau: n, kennis, juist: uitslag.filter(Boolean).length, van: uitslag.length }; S.sterkte = 0;
    /* leerroute voor het CSF-project: ligt vast na de eerste instaptest (de coach kan ze wijzigen in het dashboard) */
    if (!S.route) S.route = zelf === 0 || kennis < 3 || n === 1 ? "A" : n <= 3 ? "B" : "C";
    bewaar();
    inEl.innerHTML = '<div class="niveaukaart"><div class="groot">' + n + '</div><div><h3>Jouw niveau: ' + n + " · " + NIVEAUS[n] + '</h3><p class="hint">Je loste ' + S.test.juist + " van de " + S.test.van + " puzzels op en had " + kennis + " van de 4 regelvragen juist.</p></div></div>" +
      '<p>Jouw leerroute in het CSF-project: <b>' + ROUTES[S.route] + "</b>. Je puzzels groeien gewoon verder mee: zo kan je tot niveau 6 klimmen.</p>" +
      (cursus ? "<p>Begin met de <b>startcursus</b>: vijf korte lessen die je leren nadenken vóór je zet.</p>" : "<p>Vanaf nu krijg je puzzels en lessen van jouw niveau. Elke juiste puzzel brengt je dichter bij het volgende niveau.</p>") +
      '<div class="knoppen"><button type="button" class="btn" id="t-1">' + (cursus ? "Start de startcursus" : "Los puzzels op") + '</button><button type="button" class="btn licht" id="t-2">Naar mijn atelier</button></div>';
    $("t-1").onclick = () => cursus ? ga("les", "s1") : ga("training"); $("t-2").onclick = () => ga("start");
  }
  vraag();
}

/* =====================================================================
   PUZZELTRAINING
   ===================================================================== */
function vTraining(el) {
  if (!S.test) { el.innerHTML = '<section class="vel"><p class="banner">Puzzels</p><div class="in"><p>Doe eerst de instaptest. Dan krijg je puzzels van jouw niveau.</p><button type="button" class="btn" id="tr-test">Start de test</button></div></section>'; $("tr-test").onclick = () => ga("test"); return; }
  el.innerHTML = '<div class="speel"><div id="tr-bord"></div><div class="paneel"><h3 id="tr-titel"></h3><div class="status" id="tr-status"></div><p class="hint" id="tr-info"></p>' +
    '<div class="knoppen"><button type="button" class="btn licht" id="tr-hint">Hint</button><button type="button" class="btn licht" id="tr-opl">Toon de oplossing</button><button type="button" class="btn" id="tr-volg" hidden>Volgende puzzel</button></div>' +
    '<div class="tussen">Vandaag</div><p id="tr-dag"></p><p class="hint">Denk eerst: wat dreigt er, wat staat onbeschermd, welke zetten geven schaak of slaan iets?</p></div></div>';
  let spel = null;
  function nieuw() {
    const p = kiesPuzzel(S.rating); if (!p) { $("tr-status").textContent = "Geen puzzels gevonden."; return; }
    $("tr-titel").textContent = "Puzzel · niveau " + p.n; $("tr-info").textContent = ""; $("tr-volg").hidden = true; $("tr-hint").disabled = $("tr-opl").disabled = false;
    $("tr-dag").textContent = (S.dagen[vandaag()] || 0) + " van de " + DAGDOEL + " puzzels gemaakt.";
    spel = puzzelSpel($("tr-bord"), $("tr-status"), p, { klaar: s => {
      const d = registreer(p, s); $("tr-volg").hidden = false; $("tr-hint").disabled = $("tr-opl").disabled = true;
      $("tr-info").innerHTML = "Rating " + S.rating + " (" + (d >= 0 ? "+" : "") + d + ")" + (p.t && p.t.length ? " · thema: " + p.t.map(themaNaam).join(", ") : "");
      $("tr-dag").textContent = (S.dagen[vandaag()] || 0) + " van de " + DAGDOEL + " puzzels gemaakt.";
    } });
  }
  $("tr-hint").onclick = () => spel && spel.hint(); $("tr-opl").onclick = () => spel && spel.oplossing(); $("tr-volg").onclick = nieuw;
  nieuw();
}
const themaNaam = t => ({ mat1: "mat in één", mat: "mat", hangend: "onbeschermd stuk", vork: "vork", schaak: "schaak", "achterste-rij": "achterste rij", lijn: "penning of spies", stil: "stille zet" })[t] || t;

/* =====================================================================
   LESSEN
   ===================================================================== */
function vLessen(el) {
  const n = S.rating ? niveauVan(S.rating) : 0, groepen = [[0, "Startcursus: van de zetten naar je eerste plan"], [1, "Niveau 1 · Pion"], [2, "Niveau 2 · Paard"], [3, "Niveau 3 · Loper"], [4, "Niveau 4 · Toren"], [5, "Niveau 5 · Dame"], [6, "Niveau 6 · Koning"]];
  el.innerHTML = '<section class="vel"><p class="banner">Lessen</p><div class="in"><p class="hint">Volg de lessen van jouw niveau' + (n ? " (" + n + ")" : "") + ". Lessen van een hoger niveau mag je ook al proberen.</p>" +
    groepen.map(([g, t]) => '<div class="tussen">' + t + (g === n ? " · jouw niveau" : "") + '</div><div class="lessen">' + LESSEN.filter(l => l.niveau === g).map((l, i) =>
      '<button type="button" class="les' + (S.lessen[l.id] ? " gedaan" : "") + '" data-les="' + l.id + '"><span class="nr">' + (S.lessen[l.id] ? "✓" : i + 1) + "</span><span>" + esc(l.titel) + "</span></button>").join("") + "</div>").join("") +
    '<div class="tussen">Voor je eigen bord</div><p><a href="#" id="ls-check">Druk de checklist af</a> en leg ze naast je bord.</p></div></section>';
  el.querySelectorAll("[data-les]").forEach(b => b.onclick = () => ga("les", b.dataset.les));
  $("ls-check").onclick = e => { e.preventDefault(); ga("checklist"); };
}
function vLes(el, id) {
  const les = LESSEN.find(l => l.id === id) || LESSEN[0]; let nr = 0;
  el.innerHTML = '<section class="vel"><p class="banner">' + esc(les.titel) + '</p><div class="in"><div class="lestekst">' + les.tekst + '</div><div class="tussen">Oefen</div><div id="ls-oef"></div>' +
    '<div class="knoppen"><button type="button" class="btn licht" id="ls-terug">Alle lessen</button></div></div></section>';
  $("ls-terug").onclick = () => ga("lessen");
  const vak = $("ls-oef");
  const volgende = () => { nr++; toonOef(); };
  function knopVerder(tekst) { const d = document.createElement("div"); d.className = "knoppen"; d.innerHTML = '<button type="button" class="btn" id="ls-verder">' + (tekst || "Volgende oefening") + "</button>"; vak.appendChild(d); $("ls-verder").onclick = volgende; }
  function toonOef() {
    if (opruimen) { try { opruimen(); } catch (e) {} opruimen = null; }
    const oef = les.oefeningen[nr];
    if (!oef) {
      S.lessen[les.id] = vandaag(); bewaar();
      const vlg = LESSEN[LESSEN.indexOf(les) + 1];
      vak.innerHTML = '<p class="status goed">✓ Les afgewerkt!</p><div class="knoppen">' + (vlg ? '<button type="button" class="btn" id="ls-vlg">Volgende les: ' + esc(vlg.titel) + "</button>" : "") + '<button type="button" class="btn licht" id="ls-puz">Los puzzels op</button></div>';
      if (vlg) $("ls-vlg").onclick = () => ga("les", vlg.id); $("ls-puz").onclick = () => ga(S.test ? "training" : "test");
      return;
    }
    const kop = '<p class="hint">Oefening ' + (nr + 1) + " van " + les.oefeningen.length + "</p>";
    ({ puzzel: oefPuzzel, keuze: oefKeuze, dreiging: oefDreiging, onbeschermd: oefOnbeschermd, eindspel: oefEindspel, sterren: oefSterren, zet: oefZet }[oef.soort] || oefKeuze)(oef, kop);
  }
  function oefPuzzel(oef, kop) {
    const gebruikt = new Set(); let gedaan = 0;
    const een = () => {
      const p = kiesPuzzel((oef.niveau[0] || 1) * 200 + 450, x => oef.niveau.includes(x.n) && (!oef.thema || (x.t || []).includes(oef.thema)) && !gebruikt.has(x.id))
        || kiesPuzzel(oef.niveau[0] * 200 + 450, x => (!oef.thema || (x.t || []).includes(oef.thema)) && !gebruikt.has(x.id));
      if (!p || gedaan >= oef.aantal) return volgende();
      gebruikt.add(p.id);
      vak.innerHTML = kop + '<div class="speel"><div id="ls-bord"></div><div class="paneel"><h3>' + esc(oef.vraag) + '</h3><p class="hint">Puzzel ' + (gedaan + 1) + " van " + oef.aantal + '</p><div class="status" id="ls-status"></div><div class="knoppen"><button type="button" class="btn licht" id="ls-hint">Hint</button><button type="button" class="btn licht" id="ls-opl">Toon de oplossing</button><button type="button" class="btn" id="ls-v" hidden>Verder</button></div></div></div>';
      const sp = puzzelSpel($("ls-bord"), $("ls-status"), p, { vraag: oef.vraag, klaar: s => { gedaan++; $("ls-v").hidden = false; S.puzzels.gezien = (S.puzzels.gezien || []).concat(p.id).slice(-400); bewaar(); } });
      $("ls-hint").onclick = () => sp.hint(); $("ls-opl").onclick = () => sp.oplossing(); $("ls-v").onclick = een;
    };
    een();
  }
  /* ‘pak de sterren’: één stuk op een leeg bord, sterren oprapen in zo weinig mogelijk zetten */
  function oefSterren(oef, kop) {
    const st = new MiniStelling(oef.stuk, oef.van, oef.sterren); let zetten = 0;
    vak.innerHTML = kop + '<div class="speel"><div id="ls-bord"></div><div class="paneel"><h3>' + esc(oef.vraag) + '</h3><p class="hint">' + esc(oef.uitleg || "") + '</p><div class="status" id="ls-status"></div><div class="knoppen"><button type="button" class="btn licht" id="ls-opnieuw">Opnieuw</button></div></div></div>';
    const bord = new Bord($("ls-bord"), { opZet: m => {
      st.move(m); zetten++; bord.zet(st, [m.from, m.to]); bord.markeer("ster", st.sterren);
      if (!st.sterren.length) { $("ls-status").className = "status goed"; $("ls-status").textContent = "✓ Alle sterren in " + zetten + (zetten === 1 ? " zet" : " zetten") + "!" + (oef.best && zetten > oef.best ? " Lukt het ook in " + oef.best + "?" : ""); st.klaar = true; bord.teken(); knopVerder(); }
      else { $("ls-status").className = "status"; $("ls-status").textContent = "Nog " + st.sterren.length + (st.sterren.length === 1 ? " ster" : " sterren") + " · " + zetten + (zetten === 1 ? " zet" : " zetten"); }
    } });
    bord.zet(st); bord.markeer("ster", st.sterren);
    $("ls-status").textContent = "Klik op je stuk en dan op een veld.";
    $("ls-opnieuw").onclick = () => toonOef();
  }
  /* één bepaalde zet spelen (bv. rokeren, en passant, promoveren) */
  function oefZet(oef, kop) {
    const c = new Chess(oef.fen), speler = c.turn(); let klaar = false;
    vak.innerHTML = kop + '<div class="speel"><div id="ls-bord"></div><div class="paneel"><h3>' + esc(oef.vraag) + '</h3><div class="status" id="ls-status"></div></div></div>';
    const bord = new Bord($("ls-bord"), { wit: speler === "w", mag: k => k === speler && !klaar, opZet: async m => {
      const z = c.move(m); if (!z) return bord.teken();
      bord.zet(c, [z.from, z.to]);
      if (oef.oplossing.includes(uciVan(z))) { klaar = true; bord.markeer("goed", [z.to]); $("ls-status").className = "status goed"; $("ls-status").innerHTML = "✓ " + esc(oef.uitleg || "Juist!"); knopVerder(); return; }
      bord.markeer("fout", [z.to]); $("ls-status").className = "status fout"; $("ls-status").textContent = oef.fout || "Dat is een andere zet. Probeer opnieuw.";
      await wacht(800); c.undo(); bord.wis("fout"); bord.zet(c, null);
    } });
    bord.zet(c, oef.vorige ? [oef.vorige.slice(0, 2), oef.vorige.slice(2, 4)] : null);
    $("ls-status").textContent = (speler === "w" ? "Wit" : "Zwart") + " aan zet.";
  }
  function oefKeuze(oef, kop) {
    vak.innerHTML = kop + (oef.fen ? '<div style="max-width:340px;margin-bottom:8px"><div id="ls-bord"></div></div>' : "") + "<p><b>" + esc(oef.vraag) + '</b></p><div class="keuzes">' + oef.opties.map((o, i) => '<button type="button" data-i="' + i + '">' + esc(o) + "</button>").join("") + '</div><p id="ls-uitleg"></p>';
    if (oef.fen) new Bord($("ls-bord"), { mag: () => false, wit: oef.fen.split(" ")[1] === "w" }).zet(new Chess(oef.fen));
    vak.querySelectorAll(".keuzes button").forEach(b => b.onclick = () => {
      const i = +b.dataset.i; b.classList.add(i === oef.juist ? "goed" : "fout");
      if (i !== oef.juist) { $("ls-uitleg").innerHTML = "Niet juist. Probeer opnieuw."; return; }
      vak.querySelectorAll(".keuzes button").forEach(x => x.disabled = true);
      $("ls-uitleg").innerHTML = "✓ " + esc(oef.uitleg || "Juist!"); knopVerder();
    });
  }
  function oefDreiging(oef, kop) {
    const c = new Chess(oef.fen), wit = c.turn() === "w";
    vak.innerHTML = kop + '<div class="speel"><div id="ls-bord"></div><div class="paneel"><h3>' + esc(oef.vraag) + '</h3><div class="status" id="ls-status">De computer zoekt mee …</div></div></div>';
    let antwoord = null;
    const bord = new Bord($("ls-bord"), { wit, klik: sq => {
      if (!antwoord) return;
      if (sq === antwoord.naar) { bord.markeer("goed", [antwoord.van, antwoord.naar]); $("ls-status").className = "status goed"; $("ls-status").innerHTML = "✓ Juist! " + (antwoord.mat ? "Dat zou mat zijn: " : "De dreiging is ") + antwoord.zet + "."; bord.o.klik = null; knopVerder(); }
      else { bord.markeer("fout", [sq]); $("ls-status").className = "status fout"; $("ls-status").textContent = "Dat is het niet. Kijk naar het stuk dat net bewoog."; setTimeout(() => bord.wis("fout"), 700); }
    } });
    bord.zet(c);
    denk(oef.fen, { diepte: 2 }, "dreiging").then(r => { antwoord = r; $("ls-status").className = "status"; $("ls-status").textContent = r ? "Klik op een veld." : "Er dreigt hier niets."; if (!r) knopVerder(); });
  }
  function oefOnbeschermd(oef, kop) {
    const c = new Chess(oef.fen), juist = E.onbeschermd(oef.fen, oef.kleur), gekozen = new Set();
    vak.innerHTML = kop + '<div class="speel"><div id="ls-bord"></div><div class="paneel"><h3>' + esc(oef.vraag) + '</h3><div class="status" id="ls-status"></div><div class="knoppen"><button type="button" class="btn" id="ls-klaar">Klaar</button></div></div></div>';
    const bord = new Bord($("ls-bord"), { wit: oef.kleur === "w", klik: sq => { const s = c.get(sq); if (!s || s.color !== oef.kleur) return; gekozen.has(sq) ? gekozen.delete(sq) : gekozen.add(sq); bord.markeer("mark", [...gekozen]); } });
    bord.zet(c);
    $("ls-klaar").onclick = () => {
      const fout = [...gekozen].filter(x => !juist.includes(x)), gemist = juist.filter(x => !gekozen.has(x));
      if (!fout.length && !gemist.length) { $("ls-status").className = "status goed"; $("ls-status").textContent = juist.length ? "✓ Juist! Die stukken moet je redden." : "✓ Juist! Hier hangt niets."; bord.markeer("goed", juist); bord.o.klik = null; $("ls-klaar").hidden = true; knopVerder(); return; }
      $("ls-status").className = "status fout"; $("ls-status").textContent = gemist.length ? "Je mist er nog " + gemist.length + "." : "Niet elk gekozen stuk hangt. Kijk of het verdedigd wordt.";
    };
  }
  function oefEindspel(oef, kop) {
    vak.innerHTML = kop + "<p><b>" + esc(oef.vraag) + '</b> <a href="#" id="ls-skip" class="hint">Sla deze oefening over</a></p><div id="ls-partij"></div>';
    $("ls-skip").onclick = e => { e.preventDefault(); volgende(); };
    partij($("ls-partij"), { les: true, fen: oef.fen, kleur: oef.fen.split(" ")[1], sterkte: oef.sterkte || 8, doel: oef.doel || "mat", maxZetten: oef.maxZetten, klaar: gelukt => { if (gelukt) knopVerder(); } });
  }
  toonOef();
}

/* =====================================================================
   EEN PARTIJ (tegen de computer of tegen elkaar) + BESPREKING
   ===================================================================== */
function partij(el, o) {
  const c = new Chess(o.fen || undefined), fens = [c.fen()], zetten = []; let bezig = false, gedaan = false, opgegeven = false;
  const mens = k => o.tegenElkaar || k === o.kleur;
  el.innerHTML = '<div class="speel"><div id="pa-bord"></div><div class="paneel"><div class="status" id="pa-status"></div>' +
    '<div class="knoppen"><button type="button" class="btn licht klein" id="pa-terug">Zet terug</button>' + (o.tegenElkaar ? '<button type="button" class="btn licht klein" id="pa-draai">Draai het bord</button>' : '<button type="button" class="btn licht klein" id="pa-op">Geef op</button>') + '<button type="button" class="btn klein" id="pa-bespreek">Bespreking</button></div>' +
    (o.denkhulp ? '<div class="tussen">Denkhulp</div><ol class="hint" style="padding-left:18px;margin:0"><li>Wat dreigt mijn tegenstander?</li><li>Wat staat er onbeschermd?</li><li>Welke zetten geven schaak of slaan iets?</li></ol><div class="knoppen"><button type="button" class="btn licht klein" id="pa-dreig">Toon de dreiging</button><button type="button" class="btn licht klein" id="pa-hang">Toon mijn onbeschermde stukken</button></div>' : "") +
    '<div class="tussen">Zetten</div><div class="zetten" id="pa-zetten"></div><div id="pa-extra"></div><div id="pa-bespreking"></div></div></div>';
  const bord = new Bord($("pa-bord"), { wit: o.tegenElkaar ? true : o.kleur === "w", mag: k => mens(k) && !bezig && !gedaan, opZet: speel });
  bord.zet(c);
  const zeg = (t, kl) => { $("pa-status").className = "status " + (kl || ""); $("pa-status").innerHTML = t; };
  function lijst() {
    $("pa-zetten").innerHTML = zetten.map((z, i) => (i % 2 === 0 ? '<span class="nr">' + (Math.floor(i / 2) + 1 + (fens[0].split(" ")[1] === "b" ? 0 : 0)) + ".</span>" : "") + '<span class="z" data-i="' + i + '">' + esc(z) + "</span>").join(" ");
    $("pa-zetten").scrollTop = 1e6;
  }
  function stand() {
    if (c.isCheckmate()) return einde(c.turn() === "w" ? "0-1" : "1-0", (c.turn() === "w" ? "Zwart" : "Wit") + " zet mat!");
    if (c.isStalemate()) return einde("½-½", "Pat: remise.");
    if (c.isDraw()) return einde("½-½", "Remise.");
    const aan = c.turn() === "w" ? "Wit" : "Zwart";
    zeg(o.tegenElkaar ? aan + " aan zet." + (c.inCheck() ? " Schaak!" : "") : mens(c.turn()) ? "Jij bent aan zet." + (c.inCheck() ? " Schaak!" : "") : "De computer denkt na …");
    if (o.maxZetten && o.doel === "mat" && Math.ceil(zetten.length / 2) >= o.maxZetten && mens(c.turn())) return einde("", "De " + o.maxZetten + " zetten zijn om. Probeer het opnieuw: duw de koning naar de rand.", false);
  }
  function einde(uitslag, tekst, gelukt) {
    gedaan = true;
    const wint = uitslag === (o.kleur === "w" ? "1-0" : "0-1");
    if (gelukt === undefined) gelukt = o.doel === "mat" ? wint : true;
    zeg(tekst + (o.tegenElkaar || !uitslag ? "" : wint ? " Jij wint!" : uitslag === "½-½" ? "" : " De computer wint."), wint || o.tegenElkaar ? "goed" : "");
    if (!o.les) bewaarPartij(uitslag);
    o.klaar && o.klaar(gelukt, uitslag);
    if (o.les === undefined && !o.tegenElkaar && uitslag) {
      if (wint && sterkte() < 8) { S.sterkte = sterkte() + 1; bewaar(); $("pa-extra").innerHTML = '<p class="hint">Proficiat! De computer speelt volgende keer op sterkte ' + S.sterkte + ".</p>"; }
      else if (uitslag !== "½-½" && !wint && sterkte() > 1 && (S.partijen.slice(-2).every(p => p.uitslag !== "½-½" && p.uitslag !== (p.kleur === "w" ? "1-0" : "0-1")))) { S.sterkte = sterkte() - 1; bewaar(); }
    }
  }
  function bewaarPartij(uitslag) {
    S.partijen = (S.partijen || []).concat({ datum: nu(), soort: o.tegenElkaar ? "bord" : "computer", sterkte: o.tegenElkaar ? 0 : o.sterkte, kleur: o.kleur || "w", wit: o.wit || "", zwart: o.zwart || "", uitslag: opgegeven ? (o.kleur === "w" ? "0-1" : "1-0") : uitslag, zetten: zetten.slice() }).slice(-30);
    bewaar();
  }
  async function speel(m) {
    const z = c.move(m); if (!z) { bord.teken(); return; }
    zetten.push(z.san); fens.push(c.fen()); bord.wis(); bord.zet(c, [z.from, z.to]); lijst(); stand();
    if (!gedaan && !mens(c.turn())) await computer();
  }
  async function computer() {
    bezig = true; zeg("De computer denkt na …");
    const opt = Object.assign({}, E.niveau(o.sterkte)); const t0 = Date.now();
    const r = await denk(c.fen(), opt); await wacht(Math.max(0, 350 - (Date.now() - t0)));
    if (gedaan) { bezig = false; return; }
    const z = c.move(r.beste); zetten.push(z.san); fens.push(c.fen()); bezig = false; bord.zet(c, [z.from, z.to]); lijst(); stand();
  }
  $("pa-terug").onclick = () => {
    if (bezig || !zetten.length) return;
    const n = o.tegenElkaar ? 1 : (mens(c.turn()) ? 2 : 1);
    for (let i = 0; i < n && zetten.length; i++) { c.undo(); zetten.pop(); fens.pop(); }
    gedaan = false; bord.wis(); bord.zet(c, null); lijst(); stand();
  };
  if ($("pa-draai")) $("pa-draai").onclick = () => bord.draai();
  if ($("pa-op")) $("pa-op").onclick = () => { if (gedaan) return; opgegeven = true; einde(o.kleur === "w" ? "0-1" : "1-0", "Je gaf op."); };
  if ($("pa-dreig")) $("pa-dreig").onclick = async () => { const r = await denk(c.fen(), { diepte: 2 }, "dreiging"); bord.markeer("mark", r ? [r.van, r.naar] : []); zeg(r ? "Je tegenstander dreigt " + r.zet + "." : "Er is geen directe dreiging."); };
  if ($("pa-hang")) $("pa-hang").onclick = () => { const h = E.onbeschermd(c.fen(), c.turn()); bord.markeer("mark", h); zeg(h.length ? "Deze stukken staan onbeschermd: " + h.join(", ") + "." : "Al je stukken zijn veilig."); };
  $("pa-bespreek").onclick = () => bespreking($("pa-bespreking"), fens, zetten, o.tegenElkaar ? null : o.kleur, bord, c);
  stand();
  if (!mens(c.turn())) computer();
  return { c, zetten, fens, bord };
}
/* bespreking: welke zetten kostten materiaal of misten iets? */
async function bespreking(vak, fens, zetten, kleur, bord, c) {
  if (!zetten.length) { vak.innerHTML = '<p class="hint">Speel eerst een paar zetten.</p>'; return; }
  vak.innerHTML = '<div class="tussen">Bespreking</div><p class="hint" id="bs-voort">De computer bekijkt je zetten …</p><div id="bs-lijst"></div>';
  const items = [];
  for (let i = 0; i < zetten.length; i++) {
    const voor = new Chess(fens[i]); if (kleur && voor.turn() !== kleur) continue;
    $("bs-voort").textContent = "De computer bekijkt zet " + (i + 1) + " van " + zetten.length + " …";
    const best = await denk(fens[i], { diepte: 3 });
    if (!best.beste || best.beste === zetten[i]) continue;
    const na = await denk(fens[i + 1], { diepte: 2 });
    const gespeeld = na.beste ? -na.score : (new Chess(fens[i + 1]).isCheckmate() ? E.MAT : 0);
    const verlies = Math.min(best.score, 5000) - Math.max(gespeeld, -5000);
    if (verlies < 120) continue;
    const wie = voor.turn() === "w" ? "Wit" : "Zwart", nr = Math.floor(i / 2) + 1 + (voor.turn() === "w" ? ". " : "… ");
    let uitleg;
    if (na.beste && na.score > E.MAT - 100) uitleg = "Na deze zet kon de tegenstander mat zetten met " + na.beste + ".";
    else if (best.score > E.MAT - 100) uitleg = "Je miste mat: " + best.beste + ".";
    else if (na.beste && na.beste.includes("x")) { const t = new Chess(fens[i + 1]).move(na.beste); uitleg = "Na deze zet kon de tegenstander je " + STUKNAAM[t.captured] + " op " + t.to + " winnen met " + na.beste + ". Beter was " + best.beste + "."; }
    else if (best.beste.includes("x")) { const t = new Chess(fens[i]).move(best.beste); uitleg = "Je kon een " + STUKNAAM[t.captured] + " winnen met " + best.beste + "."; }
    else uitleg = "Beter was " + best.beste + ".";
    items.push({ i, soort: verlies >= 300 ? "blunder" : "fout", tekst: (kleur ? "" : wie + ": ") + nr + zetten[i] + " — " + uitleg, beter: best.uci });
  }
  $("bs-voort").textContent = items.length ? "Klik op een zet om de stelling te bekijken." : "Geen grote fouten gevonden. Goed gespeeld!";
  $("bs-lijst").innerHTML = items.map((x, k) => '<p><button type="button" class="btn licht klein" data-k="' + k + '">' + (x.soort === "blunder" ? "??" : "?") + "</button> " + esc(x.tekst) + "</p>").join("");
  document.querySelectorAll("#pa-zetten .z").forEach(s => { const it = items.find(x => x.i === +s.dataset.i); if (it) s.classList.add(it.soort); });
  $("bs-lijst").querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
    const x = items[+b.dataset.k], st = new Chess(fens[x.i]);
    bord.o.magOud = bord.o.mag; bord.zet(st, null); bord.markeer("beter", [x.beter.slice(0, 2), x.beter.slice(2, 4)]);
    const knop = document.createElement("button"); knop.type = "button"; knop.className = "btn klein"; knop.textContent = "Terug naar de partij";
    knop.onclick = () => { bord.wis(); bord.zet(c, null); knop.remove(); }; b.parentNode.appendChild(knop);
  });
}

/* ---------- tegen de computer ---------- */
function vSpelen(el) {
  el.innerHTML = '<section class="vel"><p class="banner">Tegen de computer</p><div class="in" id="sp-in">' +
    '<div class="raster"><div><label class="veld">Ik speel met</label><select id="sp-kleur"><option value="w">wit</option><option value="b">zwart</option><option value="r">willekeurig</option></select></div>' +
    '<div><label class="veld" for="sp-sterkte">Sterkte van de computer: <span id="sp-sw">' + sterkte() + '</span> van 8</label><input type="range" id="sp-sterkte" min="1" max="8" value="' + sterkte() + '"><p class="hint">Win je, dan wordt de computer vanzelf sterker.</p></div>' +
    '<div><label class="veld"><input type="checkbox" id="sp-hulp" checked> Denkhulp tonen</label><p class="hint">De drie vragen en knoppen die dreigingen en onbeschermde stukken tonen.</p></div></div>' +
    '<div class="knoppen"><button type="button" class="btn" id="sp-start">Start de partij</button></div></div></section>';
  $("sp-sterkte").oninput = e => { $("sp-sw").textContent = e.target.value; };
  $("sp-start").onclick = () => {
    let k = $("sp-kleur").value; if (k === "r") k = Math.random() < 0.5 ? "w" : "b";
    const st = +$("sp-sterkte").value; if (st !== sterkte()) { S.sterkte = st; bewaar(); }
    $("sp-in").innerHTML = '<div id="sp-partij"></div><div class="knoppen"><button type="button" class="btn licht" id="sp-nieuw">Nieuwe partij</button></div>';
    partij($("sp-partij"), { kleur: k, sterkte: st, denkhulp: $("sp-hulp") ? $("sp-hulp").checked : true });
    $("sp-nieuw").onclick = () => ga("spelen");
  };
}

/* ---------- tegen elkaar (één toestel of een echt bord invoeren) ---------- */
function vElkaar(el) {
  el.innerHTML = '<section class="vel"><p class="banner">Tegen elkaar</p><div class="in" id="ek-in">' +
    "<p>Speel met twee op één toestel, of speel op een echt bord en voer de zetten hier in. Je krijgt een scoreblad en een bespreking van de partij.</p>" +
    '<div class="raster"><div><label class="veld" for="ek-wit">Wit</label><input type="text" id="ek-wit" value="' + esc(S.naam) + '"></div><div><label class="veld" for="ek-zwart">Zwart</label><input type="text" id="ek-zwart" placeholder="Naam van je tegenstander"></div></div>' +
    '<div class="knoppen"><button type="button" class="btn" id="ek-start">Start</button></div></div></section>';
  $("ek-start").onclick = () => {
    const wit = $("ek-wit").value.trim() || "Wit", zwart = $("ek-zwart").value.trim() || "Zwart";
    $("ek-in").innerHTML = '<p><b>' + esc(wit) + "</b> (wit) tegen <b>" + esc(zwart) + '</b> (zwart)</p><div id="ek-partij"></div><div class="knoppen"><span class="hint">Uitslag:</span><button type="button" class="btn licht klein" data-u="1-0">1-0</button><button type="button" class="btn licht klein" data-u="½-½">½-½</button><button type="button" class="btn licht klein" data-u="0-1">0-1</button><button type="button" class="btn" id="ek-print">Druk het scoreblad af</button><button type="button" class="btn licht" id="ek-nieuw">Nieuwe partij</button></div><div id="ek-blad" class="noscreen"></div>';
    let uitslag = "";
    const pa = partij($("ek-partij"), { tegenElkaar: true, wit, zwart, klaar: (g, u) => { uitslag = u; } });
    $("ek-in").querySelectorAll("[data-u]").forEach(b => b.onclick = () => { uitslag = b.dataset.u; $("ek-in").querySelectorAll("[data-u]").forEach(x => x.classList.toggle("turk", x === b)); S.partijen = (S.partijen || []).concat({ datum: nu(), soort: "bord", wit, zwart, uitslag, zetten: pa.zetten.slice() }).slice(-30); bewaar(); });
    $("ek-nieuw").onclick = () => ga("elkaar");
    $("ek-print").onclick = () => {
      const z = pa.zetten, rijen = []; for (let i = 0; i < Math.max(z.length, 60); i += 2) rijen.push("<tr><td>" + (i / 2 + 1) + "</td><td>" + esc(z[i] || "") + "</td><td>" + esc(z[i + 1] || "") + "</td></tr>");
      const half = Math.ceil(rijen.length / 2);
      const w = window.open("", "_blank");
      if (!w) return;
      w.document.write('<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Scoreblad</title><style>body{font-family:Arial,sans-serif;margin:20mm}h1{font-size:20px}table{border-collapse:collapse;width:48%;display:inline-table;vertical-align:top;margin-right:2%}td,th{border:1px solid #999;padding:3px 6px;font-size:12px}td:first-child{width:28px;color:#666}.kop td{border:0;padding:2px 0}</style></head><body><h1>Scoreblad · Campus Lievegem</h1>' +
        '<table class="kop" style="width:100%"><tr><td><b>Wit:</b> ' + esc(wit) + "</td><td><b>Zwart:</b> " + esc(zwart) + "</td><td><b>Datum:</b> " + new Date().toLocaleDateString("nl-BE") + "</td><td><b>Uitslag:</b> " + esc(uitslag || "……") + "</td></tr></table><br>" +
        "<table><tr><th>#</th><th>Wit</th><th>Zwart</th></tr>" + rijen.slice(0, half).join("") + "</table><table><tr><th>#</th><th>Wit</th><th>Zwart</th></tr>" + rijen.slice(half).join("") + "</table></body></html>");
      w.document.close(); w.focus(); w.print();
    };
  };
}

/* ---------- checklist ---------- */
function vChecklist(el) {
  el.innerHTML = '<section class="vel"><p class="banner">Denk vóór je zet</p><div class="in"><p>Leg deze checklist naast je bord. Overloop ze vóór elke zet, ook als je haast hebt.</p><ol class="check">' +
    (window.SCHAAK_CHECKLIST || []).map(x => "<li><div><b>" + esc(x[0]) + "</b>" + esc(x[1]) + "</div></li>").join("") + '</ol>' +
    '<div class="tussen">Wat is elk stuk waard?</div><p>pion 1 · paard 3 · loper 3 · toren 5 · dame 9 · koning: onbetaalbaar</p>' +
    '<div class="tussen">In de opening</div><p>Neem het midden · breng paarden en lopers naar buiten · rokeer vroeg</p>' +
    '<div class="knoppen"><button type="button" class="btn" id="ch-print">Druk af</button></div></div></section>';
  $("ch-print").onclick = () => window.print();
}

/* ---------- coach: niveau van alle spelers ---------- */
async function vCoach(el) {
  el.innerHTML = '<section class="vel"><p class="banner">Leerlingen</p><div class="in"><p class="hint" id="co-st">Laden …</p><div id="co-lijst"></div></div></section>';
  if (!COACH || LOKAAL) { $("co-st").textContent = "Enkel voor coaches."; return; }
  try {
    const qs = await F.getDocs(F.collection(db, "schaak")); const rij = [];
    qs.forEach(d => { const x = d.data(); if (!d.id.startsWith("test--")) rij.push(Object.assign({ id: d.id }, x)); });
    rij.sort((a, b) => String(a.klas || "").localeCompare(String(b.klas || "")) || String(a.naam || "").localeCompare(String(b.naam || ""), "nl"));
    $("co-st").textContent = rij.length + " spelers.";
    $("co-lijst").innerHTML = '<table class="lijst"><thead><tr><th>Naam</th><th>Klas</th><th>Niveau</th><th>Rating</th><th>Puzzels juist</th><th>Lessen</th><th>Partijen</th><th>Laatst actief</th></tr></thead><tbody>' +
      rij.map(x => { const P = x.puzzels || {}; return "<tr><td>" + esc(x.naam || x.id) + "</td><td>" + esc(x.klas || "") + "</td><td>" + (x.rating ? niveauVan(x.rating) + " · " + NIVEAUS[niveauVan(x.rating)] : "nog geen test") + "</td><td>" + (x.rating || "–") + "</td><td>" + (P.juist || 0) + " / " + (P.aantal || 0) + "</td><td>" + Object.keys(x.lessen || {}).length + "</td><td>" + (x.partijen || []).length + "</td><td>" + (x.bijgewerkt ? new Date(x.bijgewerkt).toLocaleDateString("nl-BE") : "") + "</td></tr>"; }).join("") + "</tbody></table>";
  } catch (e) { $("co-st").textContent = "Laden lukte niet. (" + (e.code || e.message) + ")"; }
}

start();
