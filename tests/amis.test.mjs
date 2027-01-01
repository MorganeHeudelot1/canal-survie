// Épreuves entre amis : deux vrais téléphones, cinq simulés, le vrai serveur. Outil de dessin, et chaque épreuve jusqu'au bout.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { demarrer } from '../scripts/serveur.mjs';
import { telephone } from './outils-telephone.mjs';

let s, base, nav, tv, grand, petit, faux = [];
const erreurs = [], W = ms => new Promise(r => setTimeout(r, ms)), SIMULES = ['Jules', 'Sofia', 'Tom', 'Inès', 'Zoé'], A = ['Morgane', 'Jules', 'Sofia', 'Tom'], B = ['Karim', 'Inès', 'Zoé'];
const photo = async (p, n) => { if (process.env.PHOTOS) await p.screenshot({ path: `${process.env.PHOTOS}/${n}.png` }); };
const PHRASES = ['Un pingouin en retard au bureau', 'Une vache qui danse sur une table', 'Mon oncle déguisé en homard', 'Le chat a mangé le wifi', 'Une raclette en plein désert'];
const faire = i => (m, rep) => { const d = 250 + i * 110;
  if (m.t === 'dessin') { setTimeout(() => rep(`~${i + 2}.1.1|20,30;${30 + i * 8},70;80,30;20,30`), d); setTimeout(() => rep('J\'ai fini'), d + 500); }
  else if (m.t === 'textes') setTimeout(() => rep(['J\'ai vécu dans un phare', 'Je déteste le fromage', 'J\'ai gagné un concours de cri de mouette'].join('\n')), d);
  else if (m.t === 'texte') setTimeout(() => rep(PHRASES[i]), d);
  else if (m.t === 'choix' && m.o.length) setTimeout(() => rep(m.o[i % 2 ? 0 : i % m.o.length].v), d);
  else if (m.t === 'nombre') setTimeout(() => rep(Math.min(m.max, 3)), d); };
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

const lancer = (kind, duo) => tv.evaluate(([kind, duo, A, B]) => {
  stopC(); modal(''); if (G.duo) G.names = roster(); conf.duo = duo; conf.amis = true; conf.level = 'normal'; conf.len = 'normal'; start(); clearT(); G.inv = 'toast'; Scene.setInv('toast'); Scene.wideTo = 0; Scene.showPeople = 1; Scene.side = 0; window.fin = null;
  if (duo) { const D = G.duo; D.teams.forEach((t, i) => Object.assign(t, { hearts: 3, names: [...[A, B][i]] })); G.names = [...A, ...B]; D.mises = ['sab']; duel({ kind: 'd_' + kind }); C.go(); }
  else challenge({ kind, cat: 'perso', risky: false, lv: 1, done: ok => { window.fin = { ok }; } }), C.go();
}, [kind, duo, A, B]);
const glisser = async (p, l) => { const b = await p.locator('.toile').boundingBox(), xy = ([x, y]) => [b.x + b.width * x / 100, b.y + b.height * y / 100]; await p.mouse.move(...xy(l[0])); await p.mouse.down(); for (const q of l.slice(1)) { await p.mouse.move(...xy(q), { steps: 4 }); await W(30); } await p.mouse.up(); await W(320); };

test('dessin : couleurs, tailles, gomme, annuler, tout effacer, et la télé montre la même chose', { timeout: 60000 }, async () => {
  faux.forEach(f => f.muet = true);
  await lancer('galerie', false); await grand.waitForSelector('.toile');
  const recu = () => tv.evaluate(() => Trait.alleger(S_).map(s => [s.c, s.w]));
  await tv.evaluate(() => { window.S_ = []; const r = Trait.recevoir; Trait.recevoir = function (S, v) { const x = r.call(this, S, v); window.S_ = S; return x; }; });
  await grand.click('[aria-label="Rouge"]'); await grand.click('[aria-label="Trait épais"]'); await glisser(grand, [[10, 10], [60, 20], [80, 70]]);
  await grand.click('[aria-label="Bleu"]'); await grand.click('[aria-label="Trait fin"]'); await glisser(grand, [[20, 80], [50, 60], [90, 80]]);
  assert.deepEqual(await recu(), [[3, 2], [8, 0]]);
  await grand.click('text=Annuler'); await W(400); assert.deepEqual(await recu(), [[3, 2]], 'annuler retire tout le dernier trait');
  await grand.click('text=Gomme'); await grand.click('[aria-label="Trait moyen"]'); await glisser(grand, [[30, 5], [40, 40]]); assert.deepEqual(await recu(), [[3, 2], [12, 1]]);
  /* ce que voit la télé est ce que voit la personne qui dessine */
  const pix = await grand.evaluate(() => { const g = document.querySelector('.toile').getContext('2d'); return [[60, 20], [35, 22], [5, 95]].map(([x, y]) => [...g.getImageData(x * 6, y * 4.2, 1, 1).data].slice(0, 3)); });
  const pixTv = await tv.evaluate(() => { const c = document.createElement('canvas'); c.width = 600; c.height = 420; const g = c.getContext('2d'); Trait.toile(g, S_, 600, 420); return [[60, 20], [35, 22], [5, 95]].map(([x, y]) => [...g.getImageData(x * 6, y * 4.2, 1, 1).data].slice(0, 3)); });
  assert.deepEqual(pix, pixTv); assert.deepEqual(pix[0], [232, 32, 47]); assert.deepEqual(pix[1], [255, 255, 255], 'gommé');
  await photo(grand, 'dessin-390'); await photo(petit, 'dessin-320');
  await grand.click('text=Tout effacer'); await W(200); assert.equal((await recu()).length, 2, 'il faut confirmer'); await grand.click('text=Sûr ?'); await W(400); assert.deepEqual(await recu(), []);
  await grand.click('text=J\'ai fini'); await grand.waitForSelector('text=Dessinez un peu plus'); await glisser(grand, [[10, 10], [50, 50], [90, 10]]); await grand.click('text=J\'ai fini'); await grand.waitForSelector('text=C\'est dans la boîte', { timeout: 5000 }).catch(async e => { await photo(grand, 'echec'); throw e; });
  faux.forEach(f => f.muet = false);
});
for (const p of [[320, 568], [390, 844], [844, 390]]) test(`l'outil de dessin tient sur un écran de ${p.join('x')}`, { timeout: 30000 }, async () => {
  const avant = petit.viewportSize(); await petit.setViewportSize({ width: p[0], height: p[1] }); await lancer('galerie', false); await W(400); await petit.waitForSelector('.toile');
  assert.equal(await petit.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'déborde en largeur');
  for (const b of await petit.locator('.pal button, .outils button').all()) { const r = await b.boundingBox(); assert.ok(r.height >= 36 && r.width >= 36, JSON.stringify(r)); }
  if (p[1] > p[0]) assert.ok(await petit.evaluate(() => { const t = document.querySelector('.outils').getBoundingClientRect(); return t.bottom + scrollY <= document.documentElement.scrollHeight && document.querySelector('.toile').getBoundingClientRect().height > 150; }));
  await photo(petit, 'outil-' + p.join('x')); await petit.setViewportSize(avant);
});
test('un texte écrit mais pas envoyé part tout seul à la fin du temps', { timeout: 30000 }, async () => {
  faux.forEach(f => f.muet = true); await tv.evaluate(() => { stopC(); modal(''); challenge({ kind: 'anecdote', cat: 'perso', risky: false, lv: 1, done() {} }); C.left = 7; C.go(); });
  await grand.waitForSelector('textarea'); await grand.fill('textarea', 'J\'ai passé une nuit dans une bibliothèque.');
  await grand.waitForSelector('text=C\'est envoyé', { timeout: 9000 }); faux.forEach(f => f.muet = false); await tv.evaluate(() => stopC());
});

/* les deux vrais téléphones jouent comme des gens */
const humain = async p => { if (await p.locator('.toile').count()) { if (await p.evaluate(() => !document.querySelector('.toile').dataset.f && (document.querySelector('.toile').dataset.f = 1))) { await p.click('[aria-label="Vert"]'); await glisser(p, [[20, 20], [50, 80], [80, 20]]); await p.click('[aria-label="Rouge"]'); await glisser(p, [[30, 50], [70, 50]]); await p.click('text=J\'ai fini', { timeout: 1500 }).catch(() => {}); } return; }
  await p.evaluate(() => { const l = [...document.querySelectorAll('main form input, main form textarea')]; if (l.length) { if (l[0].dataset.f) return; l.forEach((i, k) => { i.dataset.f = 1; i.value = ['Un souvenir de vacances au ski', 'Une histoire de canard', 'Un faux diplôme'][k]; }); const n = document.querySelector('main form button.go, main button.go'); return l.length > 1 ? n.click() : l[0].form.requestSubmit(); }
    const b = [...document.querySelectorAll('main .col button')]; if (b.length && !b.some(x => x.classList.contains('on'))) b[0].click(); const g = document.querySelector('main button.go'); if (g && !b.length && !g.dataset.f) { g.dataset.f = 1; g.click(); } }); };
for (const duo of [false, true]) for (const kind of ['telephone', 'faussaire', 'portrait', 'creature', 'anecdote', 'verites', 'combien', 'replique', 'reflet', 'proces'])
  test(`${kind}${duo ? ', à deux équipes' : ''} : se joue jusqu'au bout et tient à l'écran`, { timeout: 90000 }, async () => {
    await lancer(kind, duo); const t0 = Date.now(), trop = new Set(), phases = new Set(), nom = (duo ? 'd_' : '') + kind;
    while (await tv.evaluate(() => !!C && !C.over)) {
      assert.ok(Date.now() - t0 < 80000, `${nom} bloqué : ${await tv.locator('#ui').innerText()}`);
      const e = await tv.evaluate(() => { const b = UI.querySelector('.body'); return { trop: b ? b.scrollHeight - b.clientHeight : 0, ph: C ? C.ph + (C.hold ? '+' : '') : '', bad: /undefined|NaN|\[object|\bnull\b/.exec(UI.innerText) }; });
      assert.equal(e.bad, null, nom); if (e.trop > 3) trop.add(e.ph + ' +' + e.trop);
      await Promise.all([humain(grand), humain(petit)]);
      if (!phases.has(e.ph)) { phases.add(e.ph); await W(120); await photo(tv, `tv-${nom}-${phases.size}`); if (!duo) { await photo(petit, `tel-${nom}-${phases.size}`); } assert.equal(await petit.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'téléphone trop large'); }
      if (await tv.evaluate(() => C && C.hold)) await W(350);
      await tv.evaluate(() => { const b = document.querySelector('#cf .main:not(:disabled)'); if (b && C && (C.hold || C.ph === 'montre' || C.ph === 'defense')) b.click(); }); await W(150);
    }
    assert.deepEqual([...trop], [], 'déborde'); assert.ok(duo ? await tv.evaluate(() => G.duo && UI.querySelector('.verdict')) !== null : true);
  });
test('les dessins et les réponses nourrissent l\'album et le quiz de la soirée', { timeout: 60000 }, async () => {
  const r = await tv.evaluate(() => { stopC(); G.album = []; G.memo = []; for (const n of roster()) garder(n, 'Essai', [{ c: 3, w: 1, d: 1, p: [[1, 1], [50, 50], [90, 10], [3, 90], [8, 9]] }]); garder('Tout le monde', 'Jean-Canard', [{ c: 3, w: 1, d: 1, p: [[1, 1], [50, 50], [90, 10], [3, 90], [8, 9]] }]); return { n: G.album.length, auteurs: [...Array(30)].flatMap(() => questionsSoir().map(q => q.good)) }; });
  assert.ok(r.n >= 7); assert.ok(!r.auteurs.includes('Tout le monde'), 'une œuvre collective n\'a pas d\'auteur à deviner');
  const img = await tv.evaluate(() => mini([{ c: 3, w: 1, d: 1, p: [[1, 1], [50, 50]] }]).length); assert.ok(img < 20000, 'image légère');
});
test('aucune erreur JavaScript', () => assert.deepEqual(erreurs, []));
