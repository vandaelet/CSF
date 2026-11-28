/* Test van het schaakatelier (schaakatelier/): de schaakcomputer, de puzzels, de lessen en het atelier in de browser.
   Gebruik: test/serve.sh && node test/schaak.js */
const { B, context, pagina, fakedb, wacht, aanmelden } = require('./helpers');
require('../schaakatelier/vendor/chess.js');
const E = require('../schaakatelier/engine.js');
const vm = require('vm'), fs = require('fs');
const VANDAAG = (d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'))(new Date());
let fouten = 0; const ok = (v, t) => { console.log((v ? '  ok   ' : '  FOUT ') + t); if (!v) fouten++; };
const ctx0 = { window: {} }; vm.createContext(ctx0);
vm.runInContext(fs.readFileSync(__dirname + '/../schaakatelier/puzzels.js', 'utf8'), ctx0);
vm.runInContext(fs.readFileSync(__dirname + '/../schaakatelier/lessen.js', 'utf8'), ctx0);
const PUZ = ctx0.window.SCHAAK_PUZZELS, LESSEN = ctx0.window.SCHAAK_LESSEN;

console.log('1. De schaakcomputer');
ok(E.zoek('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', { diepte: 3 }).beste === 'Rd8#', 'ziet mat in één (achterste rij)');
ok(E.zoek('rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', { diepte: 3 }).beste === 'Nxh4', 'slaat een hangende dame');
ok(E.zoek('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', { diepte: 2 }).beste === null, 'pat: geen zet');
{ const t = Date.now(); const r = E.zoek('r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP1N1PPP/R1BQ1RK1 w - - 0 8', E.niveau(8)); ok(r.beste && Date.now() - t < 6000, 'sterkte 8 antwoordt binnen de tijd (' + (Date.now() - t) + ' ms, diepte ' + r.diepte + ')'); }
ok(JSON.stringify(E.onbeschermd('rnbqkb1r/ppp2ppp/3p1n2/4p3/2B1P1Q1/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4', 'w')) === '["g4"]', 'vindt onbeschermde stukken');
ok((E.dreiging('r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3') || {}).naar === 'f7', 'ziet de dreiging (Dxf7#)');

console.log('2. De puzzels');
const per = [1, 2, 3, 4, 5, 6].map(n => PUZ.filter(p => p.n === n).length);
ok(PUZ.length >= 150 && per.every(n => n >= 8), PUZ.length + ' puzzels, per niveau ' + per.join('/'));
let slecht = [];
for (const p of PUZ) {
  const c = new Chess(p.fen); let legaal = true;
  for (const u of p.z) { try { c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch (e) { legaal = false; break; } }
  if (!legaal || p.z.length % 2 === 0) { slecht.push(p.id + ' (zetten)'); continue; }
  const r = E.zoek(p.fen, { diepte: p.z.length > 1 ? 4 : 3, alle: true });
  const eerste = r.zetten[0], tweede = r.zetten[1];
  const matIn1 = p.z.length === 1 && c.isCheckmate();
  if (!matIn1 && (eerste.uci !== p.z[0] && !(eerste.score > E.MAT - 100 && p.t.includes('mat')))) slecht.push(p.id + ' (niet de beste zet: ' + eerste.san + ')');
}
ok(slecht.length <= PUZ.length * 0.03, 'oplossingen legaal en de beste zet volgens de computer (' + slecht.length + ' twijfelgevallen' + (slecht.length ? ': ' + slecht.slice(0, 5).join(', ') : '') + ')');
ok(new Set(PUZ.map(p => p.fen)).size === PUZ.length, 'geen dubbele puzzels');

console.log('3. De lessen');
for (const l of LESSEN) for (const o of l.oefeningen) {
  if (o.soort === 'puzzel') { const n = PUZ.filter(p => o.niveau.includes(p.n) && (!o.thema || p.t.includes(o.thema))).length; if (n < o.aantal) ok(false, l.id + ': te weinig puzzels voor thema ‘' + o.thema + '’ (' + n + ' < ' + o.aantal + ')'); }
  if (o.soort === 'dreiging') ok(!!E.dreiging(o.fen, 2), l.id + ': er is een dreiging in de stelling');
  if (o.fen) { try { new Chess(o.fen); } catch (e) { ok(false, l.id + ': ongeldige stelling'); } }
  if (o.soort === 'keuze') ok(o.juist >= 0 && o.juist < o.opties.length, l.id + ': meerkeuzevraag klopt');
}
ok(LESSEN.filter(l => l.niveau === 0).length === 6 && LESSEN[0].id === 's0', 'startcursus: eerst ‘De zetten’, daarna 5 lessen');

(async () => {
  console.log('4. Het atelier in de browser');
  const { b, ctx } = await context();
  const LL = { uid: 'u1', email: 'jan.peeters@svsl.be', displayName: 'Jan Peeters' }, COACH = { uid: 'c1', email: 'coach.anna@svsl.be', displayName: 'Anna Coach' };
  const p = await pagina(ctx, { 'leerlingen/jan.peeters@svsl.be': { naam: 'Peeters Jan', klas: '1B', coach: 'coach.anna@svsl.be' }, 'coaches/coach.anna@svsl.be': { naam: 'Anna Coach' },
    'logboeken/jan.peeters@svsl.be__vakoverschrijdend-schaken': { leerling: 'jan.peeters@svsl.be', naam: 'Peeters Jan', project: 'vakoverschrijdend-schaken', projectnaam: 'Schaakatelier', status: 'bezig', opstart: { klas: '1B' }, lessen: [{ nr: 1, datum: VANDAAG, begin: { weet: 'x' } }], kijkers: [] } });
  const klik = async sq => { await p.locator('.bord [data-sq="' + sq + '"]').first().dispatchEvent('pointerdown', { clientX: 0, clientY: 0 }); await wacht(60); };
  const zet = async u => { await klik(u.slice(0, 2)); await klik(u.slice(2, 4)); if (u[4]) { await wacht(100); await p.click('.promo [data-t="' + u[4] + '"]', { force: true }).catch(() => {}); } };
  async function losOp(goed) {
    const puz = await p.evaluate(() => window.SCHAAK_HUIDIG);
    if (!goed) { const c = new Chess(puz.fen); const fout = c.moves({ verbose: true }).find(m => m.from + m.to !== puz.z[0]); await zet(fout.from + fout.to); await wacht(900); return; }
    for (let i = 0; i < puz.z.length; i += 2) { await zet(puz.z[i]); await wacht(i + 1 < puz.z.length ? 800 : 200); }
  }
  await p.goto(B + 'schaakatelier/'); await p.waitForSelector('#loginBtn');
  await p.evaluate(u => { window.__nextUser = u; }, LL); await p.click('#loginBtn'); await p.waitForSelector('#app:not([hidden])');
  ok(await p.isVisible('#st-test') && await p.isVisible('#st-cursus'), 'eerste keer: instaptest of startcursus');
  ok((await p.textContent('#k-naam')).includes('Peeters Jan'), 'naam uit de CSF-lijst');
  await p.click('#st-test');
  for (const i of [1, 1, 1, 1, 2]) { await p.click('.keuzes button[data-i="' + i + '"]'); await wacht(80); }
  await p.waitForSelector('#t-bord .vk');
  for (let n = 0; n < 8; n++) { await losOp(n < 6); await p.waitForSelector('#t-verder:not([hidden])'); await p.click('#t-verder'); await wacht(150); }
  await p.waitForSelector('.niveaukaart'); await wacht(900);
  let d = await fakedb(p); const S = d['schaak/jan.peeters@svsl.be'];
  ok(S && S.test && S.test.van === 8 && S.test.juist === 6 && S.test.kennis === 4 && S.rating > 0 && S.niveau >= 1, 'instaptest bewaard: niveau ' + (S && S.niveau) + ', rating ' + (S && S.rating));
  ok(await p.isVisible('#k-niveau'), 'niveau in de kop');
  ok(['A', 'B', 'C'].includes(S.route) && (await p.textContent('#t-in')).includes('leerroute'), 'leerroute voor het CSF-project bepaald: ' + S.route);
  const route1 = S.route;

  await p.click('nav [data-view="training"]'); await p.waitForSelector('#tr-bord .vk');
  await wacht(900); const r0 = (await fakedb(p))['schaak/jan.peeters@svsl.be'].rating;
  await losOp(true); await p.waitForSelector('#tr-volg:not([hidden])'); await wacht(900);
  d = await fakedb(p);
  ok(d['schaak/jan.peeters@svsl.be'].puzzels.aantal === 1 && d['schaak/jan.peeters@svsl.be'].puzzels.juist === 1 && d['schaak/jan.peeters@svsl.be'].rating > r0, 'puzzel opgelost: rating stijgt (' + r0 + ' → ' + d['schaak/jan.peeters@svsl.be'].rating + ')');
  await p.click('#tr-volg'); await wacht(200); await losOp(false);
  await p.waitForFunction(() => /Probeer opnieuw/.test(document.querySelector('#tr-status').textContent), null, { timeout: 15000 });
  { const t = await p.textContent('#tr-status'); ok(t.includes('Niet juist') && /slaat|mat|kans|sterkere|pat|terug/.test(t), 'foute zet: met een reden (' + t.replace(/\s+/g, ' ').slice(0, 110) + ')'); }
  await p.click('#tr-opl'); await p.waitForSelector('#tr-volg:not([hidden])'); await wacht(1500);
  d = await fakedb(p); ok(d['schaak/jan.peeters@svsl.be'].puzzels.aantal === 2 && d['schaak/jan.peeters@svsl.be'].puzzels.juist === 1, 'oplossing bekeken telt als fout');

  await p.click('nav [data-view="lessen"]'); await p.waitForSelector('[data-les="s4"]');
  ok(await p.locator('.les').count() === LESSEN.length, 'lessenoverzicht met alle lessen');
  await p.click('[data-les="s4"]'); await p.waitForSelector('#ls-klaar');
  await p.click('#ls-klaar'); await p.waitForSelector('#ls-verder');
  ok((await p.textContent('#ls-status')).includes('Hier hangt niets'), 'oefening onbeschermd (niets aan de hand)');
  await p.click('#ls-verder'); await p.waitForSelector('#ls-klaar');
  await klik('g4'); await p.click('#ls-klaar'); await p.waitForSelector('#ls-verder');
  ok((await p.textContent('#ls-status')).includes('Juist'), 'oefening onbeschermd: de dame op g4');
  await p.click('#ls-verder'); await p.waitForSelector('#ls-bord .vk');
  for (let k = 0; k < 3; k++) { await losOp(true); await p.waitForSelector('#ls-v:not([hidden])'); await p.click('#ls-v'); await wacht(200); }
  await p.waitForSelector('.status.goed'); await wacht(900);
  d = await fakedb(p); ok(!!d['schaak/jan.peeters@svsl.be'].lessen.s4, 'les afgewerkt en bewaard');
  console.log('   les ‘De zetten’');
  await p.click('nav [data-view="lessen"]'); await p.click('[data-les="s0"]'); await p.waitForSelector('.keuzes');
  for (let k = 0; k < 3; k++) { await p.click('.keuzes button[data-i="0"]'); await p.waitForSelector('#ls-verder'); if (k === 0) { const kl = await p.evaluate(() => ['a1', 'h1', 'd1', 'd8'].map(v => document.querySelector('.bord [data-sq="' + v + '"]').classList.contains('d'))); ok(JSON.stringify(kl) === '[true,false,false,true]', 'bordkleuren kloppen: a1 donker, h1 licht, witte dame op licht, zwarte dame op donker'); } await p.click('#ls-verder'); await wacht(150); }
  ok(true, 'vragen over de beginopstelling');
  const pad = [['a1', 'a5', 'e5', 'e8'], ['c1', 'e3', 'g5', 'd8'], ['d1', 'd5', 'h5', 'h1', 'a8'], ['e1', 'e2', 'e3', 'f4', 'g3'], ['g1', 'f3', 'e5', 'c6'], ['e2', 'e4', 'e5', 'e6']];
  for (const w of pad) { for (let i = 1; i < w.length; i++) { await klik(w[i - 1]); await klik(w[i]); } await p.waitForSelector('#ls-verder'); await p.click('#ls-verder'); await wacht(150); }
  ok(true, 'sterren pakken met toren, loper, dame, koning, paard en pion');
  await zet('e1g1'); await p.waitForSelector('#ls-verder'); ok((await p.textContent('#ls-status')).includes('rokeer'), 'korte rokade'); await p.click('#ls-verder'); await wacht(150);
  await zet('e1g1'); await wacht(300); ok((await p.textContent('#ls-status')).includes('c1'), 'lange rokade: verkeerde zet wordt teruggezet'); await wacht(700);
  await zet('e1c1'); await p.waitForSelector('#ls-verder'); await p.click('#ls-verder'); await wacht(150);
  await p.click('.keuzes button[data-i="1"]'); await p.waitForSelector('#ls-verder'); await p.click('#ls-verder'); await wacht(150);
  await zet('e5d6'); await p.waitForSelector('#ls-verder'); ok((await p.textContent('#ls-status')).includes('En passant'), 'en passant'); await p.click('#ls-verder'); await wacht(150);
  await zet('a7a8q'); await p.waitForSelector('#ls-verder'); ok((await p.textContent('#ls-status')).includes('Promotie'), 'promotie tot dame'); await p.click('#ls-verder'); await wacht(150);
  await p.click('.keuzes button[data-i="1"]'); await p.waitForSelector('#ls-verder'); await p.click('#ls-verder'); await p.waitForSelector('.status.goed'); await wacht(900);
  d = await fakedb(p); ok(!!d['schaak/jan.peeters@svsl.be'].lessen.s0, 'les ‘De zetten’ afgewerkt');
  await p.click('nav [data-view="lessen"]'); await p.click('[data-les="s1"]'); await p.waitForSelector('#ls-status');
  await p.waitForFunction(() => document.querySelector('#ls-status').textContent.includes('Klik'));
  await klik('f7'); await p.waitForSelector('#ls-verder'); ok((await p.textContent('#ls-status')).includes('mat'), 'oefening ‘wat dreigt er?’ (Dxf7#)');

  await p.click('nav [data-view="spelen"]'); await p.selectOption('#sp-kleur', 'w'); await p.fill('#sp-sterkte', '1').catch(() => {});
  await p.evaluate(() => { const s = document.querySelector('#sp-sterkte'); s.value = '1'; s.dispatchEvent(new Event('input')); });
  await p.click('#sp-start'); await p.waitForSelector('#pa-bord .vk');
  await zet('e2e4'); await p.waitForFunction(() => document.querySelectorAll('#pa-zetten .z').length === 2, null, { timeout: 15000 });
  ok(true, 'partij tegen de computer: de computer antwoordt');
  await p.click('#pa-hang'); ok((await p.textContent('#pa-status')).length > 5, 'denkhulp: onbeschermde stukken');
  await p.click('#pa-dreig'); await wacht(800); ok((await p.textContent('#pa-status')).length > 5, 'denkhulp: dreiging');
  await p.click('#pa-op'); await wacht(900);
  d = await fakedb(p); const pa = d['schaak/jan.peeters@svsl.be'].partijen;
  ok(pa.length === 1 && pa[0].soort === 'computer' && pa[0].uitslag === '0-1' && pa[0].zetten[0] === 'e4', 'partij bewaard (opgegeven)');
  await p.click('#pa-bespreek'); await p.waitForFunction(() => /Klik op een zet|Geen grote fouten/.test((document.querySelector('#bs-voort') || {}).textContent || ''), null, { timeout: 20000 });
  ok(true, 'bespreking van de partij');

  await p.click('nav [data-view="elkaar"]'); await p.fill('#ek-zwart', 'Lies'); await p.click('#ek-start'); await p.waitForSelector('#pa-bord .vk');
  await zet('e2e4'); await zet('e7e5'); await zet('g1f3');
  ok(await p.locator('#pa-zetten .z').count() === 3, 'tegen elkaar: beide kanten zetten op één toestel');
  await p.click('[data-u="1-0"]'); await wacht(900);
  d = await fakedb(p); ok(d['schaak/jan.peeters@svsl.be'].partijen.some(x => x.soort === 'bord' && x.zwart === 'Lies' && x.uitslag === '1-0'), 'uitslag en scoreblad-gegevens bewaard');

  for (const [w, h] of [[1280, 650], [390, 760]]) {
    await p.setViewportSize({ width: w, height: h }); await p.click('nav [data-view="training"]'); await wacht(900);
    const r = await p.evaluate(() => { const b = document.querySelector('.bord').getBoundingClientRect(), k = document.querySelector('header.kop').getBoundingClientRect(); return b.top >= k.bottom - 1 && b.bottom <= innerHeight + 1; });
    ok(r, 'het bord staat volledig in beeld (' + w + 'x' + h + ')');
  }
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.click('nav [data-view="checklist"]'); ok(await p.locator('.check li').count() === 5, 'checklist met 5 punten');
  ok(p.fouten.length === 0, 'geen JavaScript-fouten (' + p.fouten.join(' | ') + ')');

  console.log('5. Leerroute in het CSF-project');
  await aanmelden(p, '#logboek', LL); await wacht(800); await p.goto(B + '#p-vakoverschrijdend-schaken'); await p.waitForSelector('.ptabs'); await wacht(1200);
  ok((await p.textContent('#app')).includes('Jouw leerroute') && (await p.textContent('#app')).includes('Route ' + route1), 'projectpagina: de leerkaarten van route ' + route1);
  const titels = await p.locator('.lk summary, .leerkaart summary, details.lk > summary').allTextContents();
  console.log('   leerkaarten:', titels.slice(0, 6).join(' | '));
  await p.evaluate(() => { sessionStorage.removeItem('fake_user'); sessionStorage.removeItem('csf-routes'); });

  console.log('6. Coach');
  await p.evaluate(() => sessionStorage.removeItem('fake_user')); await p.goto(B + 'schaakatelier/'); await p.reload(); await p.waitForSelector('#loginBtn');
  await p.evaluate(u => { window.__nextUser = u; }, COACH); await p.click('#loginBtn'); await p.waitForSelector('#app:not([hidden])');
  ok(await p.isVisible('#tab-coach'), 'coach ziet het tabblad Leerlingen');
  await p.click('#tab-coach'); await p.waitForSelector('table.lijst');
  ok((await p.textContent('table.lijst')).includes('Peeters Jan'), 'coach ziet het niveau van de leerling');
  await aanmelden(p, '#dashboard', COACH); await p.waitForSelector('.db-rij[data-ll="jan.peeters@svsl.be"]');
  await p.click('.db-rij[data-ll="jan.peeters@svsl.be"]'); await p.waitForSelector('.lb-schaak');
  ok((await p.textContent('.lb-schaak')).includes('niveau'), 'dashboard: niveau uit het schaakatelier bij de leerling');
  await p.waitForSelector('#lb-route'); ok(await p.inputValue('#lb-route') === route1, 'dashboard: leerroute uit de instaptest');
  const ander = route1 === 'A' ? 'C' : 'A'; await p.selectOption('#lb-route', ander); await wacht(500);
  d = await fakedb(p); ok(d['logboeken/jan.peeters@svsl.be__vakoverschrijdend-schaken'].route === ander, 'coach wijzigt de leerroute naar ' + ander);
  await p.evaluate(() => { sessionStorage.removeItem('fake_user'); sessionStorage.removeItem('csf-routes'); });
  await aanmelden(p, '#logboek', LL); await wacht(800); await p.goto(B + '#p-vakoverschrijdend-schaken'); await p.waitForSelector('.ptabs'); await wacht(1200);
  ok((await p.textContent('#app')).includes('Route ' + ander), 'leerling ziet nu de leerkaarten van route ' + ander);

  console.log('7. Zonder Firebase-koppeling');
  const z = await context({ zonderPortaal: true }); const q = await pagina(z.ctx, {});
  await q.goto(B + 'schaakatelier/'); await q.waitForSelector('#st-test');
  ok(q.fouten.length === 0, 'het atelier werkt lokaal');
  await z.b.close(); await b.close();
  console.log(fouten ? 'ER ZIJN FOUTEN (' + fouten + ')' : 'ALLES OK'); process.exit(fouten ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
