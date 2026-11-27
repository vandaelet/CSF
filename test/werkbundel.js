/* Test van de digitale werkbundel: invullen, automatisch bewaren, verder werken, coach kijkt mee. */
const { B, context, pagina, fakedb, wacht, aanmelden } = require('./helpers');
let fouten = 0; const ok = (v, t) => { console.log((v ? '  ok   ' : '  FOUT ') + t); if (!v) fouten++; };
const VANDAAG = (d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'))(new Date());
const LL = { uid: 'u1', email: 'jan.peeters@svsl.be', displayName: 'Jan Peeters' }, COACH = { uid: 'c1', email: 'coach.anna@svsl.be', displayName: 'Anna Coach' };
const PID = 'vakoverschrijdend-schaken', SL = 'werkbundels/jan.peeters@svsl.be__' + PID;
const DB = {
  'leerlingen/jan.peeters@svsl.be': { naam: 'Peeters Jan', klas: '1B', coach: 'coach.anna@svsl.be' }, 'coaches/coach.anna@svsl.be': { naam: 'Anna Coach' },
  ['logboeken/jan.peeters@svsl.be__' + PID]: { leerling: 'jan.peeters@svsl.be', naam: 'Peeters Jan', project: PID, projectnaam: 'Schaakatelier', status: 'bezig', opstart: { klas: '1B' }, lessen: [{ nr: 1, datum: VANDAAG, begin: { plan: 'x' } }], kijkers: [] },
  ['resultaten/jan.peeters@svsl.be__' + PID]: { lk_0: true, lk_1: true, lk_2: true, lk_3: true, lk_4: true, lk_5: true }
};
(async () => {
  const { b, ctx } = await context(); const p = await pagina(ctx, DB);
  await aanmelden(p, '#logboek-' + PID, LL); await p.waitForSelector('.lb-ltab');
  ok(await p.locator('.lb-projectlink a[href="#wb-' + PID + '"]').count() === 1, 'logboek: link naar mijn digitale werkbundel');
  await p.goto(B + '#wb-' + PID); await p.waitForSelector('textarea.wb-in');
  const n = await p.locator('textarea.wb-in').count(), k = await p.locator('button.wb-kruis').count();
  ok(n >= 20, 'invulvelden in de werkbundel (' + n + ' tekstvakken, ' + k + ' aankruisvakken)');
  ok(k >= 4, 'aankruisvakken (invalshoek, evaluatie)');
  ok(await p.locator('.kader.leer textarea').count() === 0 && await p.locator('td.lbl textarea').count() === 0, 'geen invulvakken in leerkaarten of labels');
  await p.locator('textarea.wb-in').nth(0).fill('Ik speel soms met mijn opa.');
  await p.locator('textarea.wb-in').nth(3).fill('Niveau 2, rating 820');
  await p.locator('button.wb-kruis').first().click();
  await wacht(1400);
  let d = await fakedb(p);
  ok(d[SL] && Object.values(d[SL].velden).includes('Ik speel soms met mijn opa.') && Object.values(d[SL].velden).includes('x') && d[SL].leerling === 'jan.peeters@svsl.be', 'antwoorden automatisch bewaard');
  ok((await p.textContent('.wb-status')).includes('bewaard'), 'melding ‘alles bewaard’');
  const sleutel = await p.locator('textarea.wb-in').nth(0).getAttribute('data-wb');
  await p.goto(B + '#p-' + PID); await p.goto(B + '#wb-' + PID); await p.waitForSelector('textarea.wb-in'); await wacht(500);
  ok(await p.inputValue('textarea[data-wb="' + sleutel + '"]') === 'Ik speel soms met mijn opa.' && await p.locator('button.wb-kruis.aan').count() === 1, 'volgende les: de antwoorden staan er nog (verder werken)');
  ok(p.fouten.length === 0, 'geen JavaScript-fouten (' + p.fouten.join(' | ') + ')');

  await aanmelden(p, '#dashboard', COACH); await p.waitForSelector('.db-rij[data-ll="jan.peeters@svsl.be"]');
  await p.click('.db-rij[data-ll="jan.peeters@svsl.be"]'); await p.waitForSelector('.lb-proj-acties');
  const href = await p.locator('.lb-proj-acties a', { hasText: 'Digitale werkbundel' }).getAttribute('href');
  ok(href === '#wbd-' + PID + '--jan.peeters%40svsl.be', 'dashboard (logboek van de leerling): link naar de digitale werkbundel');
  await p.goto(B + href); await p.waitForSelector('textarea.wb-in'); await wacht(600);
  ok(await p.inputValue('textarea[data-wb="' + sleutel + '"]') === 'Ik speel soms met mijn opa.' && await p.locator('textarea.wb-in[readonly]').count() === n, 'coach ziet de antwoorden (alleen lezen)');
  ok((await p.textContent('.wb-status')).includes('alleen lezen'), 'melding ‘alleen lezen’');
  d = await fakedb(p); const v = JSON.stringify(d[SL].velden);
  await p.locator('textarea.wb-in').nth(0).fill('coach typt').catch(() => {}); await wacht(1200);
  ok(JSON.stringify((await fakedb(p))[SL].velden) === v, 'coach verandert niets aan de werkbundel');
  await b.close();
  console.log(fouten ? 'ER ZIJN FOUTEN (' + fouten + ')' : 'ALLES OK'); process.exit(fouten ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
