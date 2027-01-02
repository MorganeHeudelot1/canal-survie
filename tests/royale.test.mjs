// Battle Royale : deux vrais téléphones, cinq simulés, le vrai serveur. Menu, épreuves, fantômes, duel, couronnement.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { demarrer } from '../scripts/serveur.mjs';
import { telephone } from './outils-telephone.mjs';

let s, base, nav, tv, grand, petit, faux = [];
const erreurs = [], W = ms => new Promise(r => setTimeout(r, ms)), SIMULES = ['Jules', 'Sofia', 'Tom', 'Inès', 'Zoé'];
const photo = async (p, n) => { if (process.env.PHOTOS) await p.screenshot({ path: `${process.env.PHOTOS}/${n}.png` }); };
const faire = i => (m, rep) => { const d = 250 + i * 90;
  if (m.t === 'dessin') { setTimeout(() => rep(`~${i + 2}.1.1|20,30;${30 + i * 8},70;80,30;20,30`), d); setTimeout(() => rep('J\'ai fini'), d + 400); }
  else if (m.t === 'texte') setTimeout(() => rep(['Une vache qui danse', 'Mon oncle', 'Un homard ému', 'Le wifi', 'Une raclette'][i]), d);
  else if (m.t === 'choix' && m.o.length) setTimeout(() => rep(m.o[i % m.o.length].v), d);
  else if (m.t === 'tri') setTimeout(() => rep('BADC'), d); else if (m.t === 'stop') setTimeout(() => rep(6000 + i * 900), d);
  else if (m.t === 'carte' && m.feu) for (let k = 0; k < 9; k++) setTimeout(() => rep(m.b[0]), d + k * 110);
  else if (m.t === 'nombre') setTimeout(() => rep(Math.round(m.min + (m.max - m.min) * .1 * i)), d); };
before(async () => {
  s = await demarrer(0, '127.0.0.1'); base = `http://127.0.0.1:${s.address().port}`;
  nav = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  tv = await nav.newPage({ viewport: { width: 1280, height: 720 } }); tv.on('pageerror', e => erreurs.push('télé : ' + e.message));
  await tv.goto(base); await tv.waitForFunction(() => Tel.room); await tv.evaluate(() => { conf.auto = false; Tel.DOUBLE = 0; }); const code = await tv.evaluate(() => Tel.room.code); await tv.click('text=Nouvelle partie');
  const ouvrir = async (nom, width, height) => { const p = await (await nav.newContext({ viewport: { width, height }, hasTouch: true })).newPage(); p.on('pageerror', e => erreurs.push('téléphone : ' + e.message)); await p.goto(`${base}/t/${code}`); await p.fill('#nom', nom); await p.click('text=Rejoindre le groupe'); await p.click('text=C\'est moi'); return p; };
  grand = await ouvrir('Morgane', 390, 844); petit = await ouvrir('Karim', 320, 568);
  for (const [i, n] of SIMULES.entries()) faux.push(await telephone(base, code, n, faire(i)));
  await tv.waitForFunction(() => Tel.here().length === 7);
});
after(async () => { faux.forEach(f => f.fermer()); await nav.close(); s.closeAllConnections(); s.close(); });
const tient = () => tv.evaluate(() => { const b = UI.querySelector('.body'); return b.scrollHeight - b.clientHeight; });

test('le menu s\'adapte au mode, tient à l\'écran et se lit vite', { timeout: 30000 }, async () => {
  const mots = () => tv.evaluate(() => UI.querySelector('.modes').textContent.length + UI.querySelector('.opt').textContent.length + UI.querySelector('.mode').textContent.length);
  for (const [m, nom, difficulte] of [['groupe', 'Ensemble', true], ['duo', 'Deux équipes', true], ['br', 'Battle Royale', false]]) {
    await tv.click(`.modes button:has-text("${nom}")`); await photo(tv, 'menu-' + m);
    assert.equal(await tv.evaluate(() => modeDe(conf)), m); assert.ok(await tient() < 4, nom + ' déborde'); assert.equal(await tv.locator('.opt >> text=Difficulté').count() > 0, difficulte); assert.ok(await mots() < 190, `${nom} : trop de texte`);
  }
  await tv.click('#bp'); await photo(tv, 'pause-accueil'); await tv.click('text=Règles'); await photo(tv, 'regles'); await tv.click('text=Retour au menu'); await tv.click('text=Son et options'); await photo(tv, 'son'); await tv.click('text=Retour au menu'); await tv.click('text=Fermer');
});

/* les deux vrais téléphones jouent comme des gens */
const humain = p => p.evaluate(() => { const M = document.querySelector('main'), l = [...M.querySelectorAll('form input, form textarea')]; if (l.length) { if (l[0].dataset.f) return; l[0].dataset.f = 1; l[0].value = 'Un canard'; return l[0].form.requestSubmit(); }
  const t = M.querySelector('.toile'); if (t) { if (t.dataset.f) return; t.dataset.f = 1; const r = t.getBoundingClientRect(), e = (n, x, y) => t.dispatchEvent(new PointerEvent(n, { pointerId: 1, bubbles: true, clientX: r.x + r.width * x, clientY: r.y + r.height * y })); e('pointerdown', .2, .2); for (let i = 0; i < 12; i++) e('pointermove', .2 + i * .05, .2 + (i % 4) * .15); e('pointerup', .8, .8); setTimeout(() => [...M.querySelectorAll('button')].find(b => b.textContent === 'J\'ai fini')?.click(), 500); return; }
  const stop = M.querySelector('button.stop'); if (stop) return stop.click(); const b = [...M.querySelectorAll('.col button')]; if (b.length && !b.some(x => x.classList.contains('on'))) return b[Math.floor(Math.random() * b.length)].click();
  const g = M.querySelector('button.go'); if (g && !g.closest('.cmd') && !g.dataset.f) { g.dataset.f = 1; g.click(); } });
const verifier = async quoi => { const e = await tv.evaluate(() => { const b = UI.querySelector('.body'); return { trop: b ? b.scrollHeight - b.clientHeight : 0, bad: /undefined|NaN|\[object|\bnull\b/.exec(UI.innerText) }; }); assert.equal(e.bad, null, quoi); assert.ok(e.trop < 4, `${quoi} déborde de ${e.trop}`); for (const p of [grand, petit]) { assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, quoi + ' : téléphone trop large'); assert.doesNotMatch(await p.innerText('body'), /undefined|NaN|\[object/, quoi); } };

const EPREUVES = ['b_quiz', 'b_vf', 'b_estim', 'b_vite', 'b_ordre', 'b_temoin', 'b_chrono', 'b_pareil', 'b_portes', 'b_pouce', 'b_reflexe', 'b_replique', 'b_dessin', 'b_tribunal', 'b_plaidoyer'];
/* Morgane est vivante et piégée, Karim est un fantôme */
const poser = (kind, final) => tv.evaluate(([kind, final]) => { stopC(); modal(''); Tel.idle(); G.names = roster(); conf.duo = false; conf.br = true; conf.len = 'normal'; start(); clearT(); G.inv = 'toast'; Scene.setInv('toast'); Scene.wideTo = 0; Scene.showPeople = 1; Scene.side = 0; const B = G.br; for (const n of final ? G.names.filter(n => n !== 'Morgane' && n !== 'Jules') : ['Karim', 'Zoé']) { B.v[n] = 0; B.morts.push(n); } B.r = 3; B.res = 1; if (final) B.fin = { p: { Morgane: 1, Jules: 1 } }; syncPeople(); hud();
  B.pret = { kind, pieges: { Morgane: [{ k: 'bras', n: 'Karim' }], Jules: [{ k: 'envers', n: 'Zoé' }, { k: 'gel', n: 'Karim' }] }, anges: { Tom: ['Zoé'] }, pare: { Tom: ['Zoé'] } }; epreuveBR(); }, [kind, final]);
for (const kind of EPREUVES) test(`${kind} : se joue jusqu'au bout, les points tombent, l'écran tient`, { timeout: 90000 }, async () => {
  const final = kind === 'b_plaidoyer'; await poser(kind, final); await W(250); await verifier(kind + ' (règle)'); await photo(tv, `${kind}-0`); await tv.evaluate(() => { C.time = C.left = Math.min(C.time, 16); C.prep ? C.prep() : C.go(); });
  const t0 = Date.now(), vus = new Set(); while (await tv.evaluate(() => !!C && !C.over)) {
    assert.ok(Date.now() - t0 < 80000, `${kind} bloqué : ${await tv.locator('#ui').innerText()}`); const ph = await tv.evaluate(() => C ? (C.ph || '') + (C.hold ? '+' : '') : ''); if (!vus.has(ph)) { vus.add(ph); await W(250); await photo(tv, `${kind}-${vus.size}`); await photo(petit, `${kind}-fantome-${vus.size}`); await photo(grand, `${kind}-vivant-${vus.size}`); }
    await verifier(kind); await Promise.all([humain(grand), humain(petit)]); if (await tv.evaluate(() => C && C.hold)) { await W(300); await tv.evaluate(() => document.querySelector('#cf .main')?.click()); }
    if (kind === 'b_vite') await tv.evaluate(() => { if (C && !C.hold && C.left > 6) C.left = 6; });
    if (final) await tv.evaluate(() => { if (C && /^p/.test(C.ph)) document.querySelector('#cf .main')?.click(); }); await W(140); }
  await W(200); await photo(tv, `${kind}-fin`); await verifier(kind + ' (résultat)');
  const r = await tv.evaluate(() => ({ coeurs: Object.values(G.br.v).reduce((a, b) => a + b, 0), vivants: vivants().length, t: UI.textContent, fin: G.br.fin })); if (final) assert.ok(Object.values(r.fin.p).includes(2) && r.vivants === 1); else assert.ok(r.coeurs < 10 && r.coeurs >= 8, 'un ou deux cœurs perdus : ' + r.coeurs);
});
test('pièges : sur le bon téléphone, pendant l\'épreuve seulement ; un fantôme ne joue pas à la place des vivants', { timeout: 40000 }, async () => {
  faux.forEach(f => f.muet = true); await poser('b_quiz', false); await tv.evaluate(() => { G.br.pret.pieges = { Morgane: [{ k: 'flou', n: 'Karim' }, { k: 'gel', n: 'Karim' }] }; C.pg = G.br.pret.pieges; C.go(); });
  await grand.waitForSelector('text=Doigts gelés'); assert.ok(await grand.evaluate(() => document.body.classList.contains('flou'))); await petit.waitForSelector('text=Qui va perdre un cœur'); await photo(petit, 'fantome-pari'); await photo(grand, 'gele');
  await petit.click('.col button'); await petit.waitForSelector('text=Vous pariez sur'); assert.equal(await tv.evaluate(() => C.rendus.size), 0); await grand.waitForSelector('.col button', { timeout: 8000 }); await grand.click('.col button'); await grand.waitForSelector('text=C\'est envoyé'); assert.equal(await tv.evaluate(() => C.rendus.size), 1);
  await tv.evaluate(() => stopC()); faux.forEach(f => f.muet = false);
});
test('conseil des fantômes : vote de l\'épreuve, piège, victime ; deux pièges au plus par personne', { timeout: 40000 }, async () => {
  await poser('b_quiz', false); await tv.evaluate(() => { stopC(); G.br.pret = null; hub(); }); await petit.waitForSelector('text=Quelle épreuve'); await photo(tv, 'conseil'); await photo(petit, 'conseil-1'); await photo(grand, 'conseil-vivant'); await petit.click('.col button'); await petit.waitForSelector('text=Votre pouvoir'); await photo(petit, 'conseil-2'); await petit.click('.col button'); await petit.waitForSelector('text=pour qui'); await photo(petit, 'conseil-3'); await petit.click('.col button');
  await tv.waitForFunction(() => C && !C.running && G.br.pret, null, { timeout: 15000 }); const r = await tv.evaluate(() => ({ p: fiche('Karim').pieges, k: G.br.pret.kind, max: Math.max(...Object.values(G.br.pret.pieges).map(l => l.length)) })); assert.equal(r.p, 1); assert.ok(r.max <= 2); await photo(tv, 'pieges-annonces'); await verifier('annonce des pièges');
});
test('une partie entière, du menu au couronnement, puis un retardataire devient fantôme', { timeout: 420000 }, async () => {
  await tv.evaluate(() => { stopC(); clearT(); modal(''); Tel.idle(); G.names = roster(); conf.br = true; conf.len = 'court'; store.set('deja', 1); start(); }); const t0 = Date.now(); let tard = false, res = false, conseils = 0, annonce = 0, mem = '';
  while (!await tv.evaluate(() => !!G.fin)) {
    assert.ok(Date.now() - t0 < 400000, 'trop long : ' + await tv.locator('#ui').innerText()); const e = await tv.evaluate(() => ({ h: (UI.querySelector('h2,h1') || {}).textContent, r: G.br && G.br.r, c: !!C, run: !!(C && C.running) })); if (e.h !== mem) { mem = e.h; await verifier(e.h); if (/conseil/.test(e.h)) conseils++; if (/Un seul/.test(e.h)) { annonce++; await photo(tv, 'annonce'); } if (/résurrection/.test(e.h)) { res = true; await photo(tv, 'resurrection'); } if (/Duel pour/.test(e.h)) await photo(tv, 'duel'); if (/quitt/.test(e.h)) await photo(tv, 'elimination'); }
    if (e.r >= 2 && !tard) { tard = true; faux.push(await telephone(base, await tv.evaluate(() => Tel.room.code), 'Nora', faire(2))); await tv.waitForFunction(() => G.names.includes('Nora')); }
    await Promise.all([humain(grand), humain(petit)]); await tv.evaluate(() => { if (C && C.running && !C.hold) { if (C.left > 9) C.left = 9; if (/^p\d/.test(C.ph || '')) document.querySelector('#cf .main')?.click(); return; } const b = [...UI.querySelectorAll('.foot .main, .hero .main')].find(b => !b.disabled); b && !Scene.cb && b.click(); }); await W(160); }
  await W(500); await photo(tv, 'couronnement'); await photo(grand, 'fin-390'); await photo(petit, 'fin-320'); await verifier('fin'); assert.ok(annonce && conseils > 2 && res, JSON.stringify([annonce, conseils, res]));
  const r = await tv.evaluate(() => ({ v: vivants().length, t: Object.values(G.fin.titles), n: G.names.length, nora: vies('Nora') })); assert.equal(r.v, 1); assert.equal(r.t.length, r.n); assert.equal(new Set(r.t).size, r.n, 'titres tous différents'); await grand.waitForSelector('.titre'); await petit.waitForSelector('.titre');
});
test('reprise après un rechargement : mêmes cœurs, mêmes fantômes', { timeout: 30000 }, async () => {
  await poser('b_quiz', false); await tv.evaluate(() => save()); const avant = await tv.evaluate(() => JSON.stringify(G.br.v)); await tv.reload(); await tv.waitForSelector('text=Reprendre la partie'); await tv.waitForFunction(() => Tel.la().length > 6); await tv.click('text=Reprendre la partie'); await W(500); assert.equal(await tv.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(G.br.v).filter(([n]) => n !== 'Nora')))), avant.replace(/,?"Nora":\d/, '')); await verifier('reprise');
});
test('aucune erreur JavaScript', () => assert.deepEqual(erreurs, []));
