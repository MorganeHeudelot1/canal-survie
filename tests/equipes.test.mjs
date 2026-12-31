// Mode deux équipes : tours, duels, sabotages, fantômes, alliance et trahison, avec des téléphones simulés.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { demarrer } from '../scripts/serveur.mjs';
import { telephone } from './outils-telephone.mjs';

let s, base, nav, tv, tel, faux = [];
const erreurs = [], W = ms => new Promise(r => setTimeout(r, ms)), A = ['Morgane', 'Karim', 'Jules'], B = ['Sofia', 'Tom', 'Inès'];
const dernier = n => faux.find(f => f.nom === n).recus.at(-1), envoyer = (n, v) => { const f = faux.find(f => f.nom === n); return f.envoyer(dernier(n).k, v); };
/* le message met un instant à arriver sur le téléphone */
const voit = async (n, k, v) => { const ok = () => v instanceof RegExp ? v.test(dernier(n)?.[k]) : dernier(n)?.[k] === v; for (let i = 0; i < 80 && !ok(); i++) await W(50); assert.ok(ok(), `${n} voit : ${JSON.stringify(dernier(n))}`); };
const photo = async n => { if (process.env.PHOTOS) { await tv.screenshot({ path: `${process.env.PHOTOS}/s${n}.png` }); await tel.screenshot({ path: `${process.env.PHOTOS}/p${n}.png` }); } };
/* une partie fraîche, équipes et tirages connus */
const partie = (extra = '') => tv.evaluate(([A, B, extra]) => {
  stopC(); modal(''); if (G.duo) G.names = roster(); conf.duo = true; conf.level = 'normal'; conf.len = 'normal'; start(); clearT(); G.inv = 'toast'; Scene.setInv('toast'); Scene.wideTo = 0; Scene.showPeople = 1; Scene.side = 0;
  const D = G.duo; D.first = 0; window.vraiProtege ??= protege; protege = () => false; D.annonce = 1; D.plan = [...'S'.repeat(G.total)]; D.teams.forEach((t, i) => Object.assign(t, { hearts: 3, names: [...[A, B][i]], events: [], tributes: [], perso: [], expertAt: [], soloAt: [] })); G.names = [...A, ...B]; new Function('D', extra)(D); hub();
}, [A, B, extra]);
before(async () => {
  s = await demarrer(0, '127.0.0.1'); base = `http://127.0.0.1:${s.address().port}`;
  nav = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  tv = await nav.newPage({ viewport: { width: 1280, height: 720 } }); tv.on('pageerror', e => erreurs.push('télé : ' + e.message));
  await tv.goto(base); await tv.waitForFunction(() => Tel.room); await tv.evaluate(() => { conf.auto = true; Pilote.vite = 0; Tel.DOUBLE = 0; }); const code = await tv.evaluate(() => Tel.room.code);
  tel = await (await nav.newContext({ viewport: { width: 390, height: 780 } })).newPage(); tel.on('pageerror', e => erreurs.push('téléphone : ' + e.message));
  await tv.click('text=Nouvelle partie'); await tel.goto(`${base}/t/${code}`); await tel.fill('#nom', 'Morgane'); await tel.click('text=Rejoindre le groupe'); await tel.click('text=C\'est moi');
  for (const n of [...A.slice(1), ...B]) faux.push(await telephone(base, code, n));
  await tv.waitForFunction(() => Tel.here().length === 6);
});
after(async () => { faux.forEach(f => f.fermer()); await nav.close(); s.closeAllConnections(); s.close(); });

test('réglages, puis composition des équipes', async () => {
  await tv.click('text=Deux équipes'); await photo('01'); assert.ok(await tv.evaluate(() => { const b = UI.querySelector('.body'); return b.scrollHeight - b.clientHeight < 3; }), 'réglages coupés'); await tv.click('text=Lancer l\'invasion'); await tv.waitForSelector('.camps'); await photo('02');
  assert.deepEqual(await tv.evaluate(() => G.duo.teams.map(t => t.names.length)), [3, 3]);
  await tv.locator('.camp.c0 .names button').first().click(); assert.deepEqual(await tv.evaluate(() => G.duo.teams.map(t => t.names.length)), [2, 4]);
  assert.ok(await tv.locator('button:has-text("Équipes prêtes")').isDisabled());
});
test('chacun son tour : seule l\'équipe qui joue peut répondre', { timeout: 20000 }, async () => {
  await partie(); await tv.waitForSelector('text=Au tour des'); await photo('03'); await voit('Sofia', 'q', /Au tour des/);
  await tv.click('text=En route'); await tv.waitForSelector('.paths'); await W(300); await photo('04');
  await voit('Karim', 't', 'choix'); await voit('Sofia', 't', 'info'); assert.deepEqual(await tv.evaluate(() => Tel.voters().sort()), [...A].sort());
  await faux.find(f => f.nom === 'Sofia').envoyer(dernier('Karim').k, 0); await W(200); assert.equal(await tv.evaluate(() => Object.keys(Tel.ans).length), 0);
  await tv.evaluate(() => { result(false, { risky: false }); }); await tv.click('text=Reprendre la route'); await tv.waitForFunction(() => G.duo.cur === 1);
  assert.deepEqual(await tv.evaluate(() => [G.duo.teams[0].hearts, G.hearts, G.step, G.names]), [2, 3, 0, B]);
});
test('duels : les cinq vont au bout, le vainqueur gagne un sabotage', { timeout: 90000 }, async () => {
  let i = 10;
  for (const kind of ['d_quiz', 'd_vf', 'd_estim', 'd_vite', 'd_corde']) {
    await partie(); await tv.evaluate(kind => { G.duo.mises = ['sab']; duel({ kind }); C.go(); }, kind); await W(300); await photo(i++);
    const fin = Date.now() + 25000; let vu = 0;
    while (await tv.evaluate(() => !!C)) {
      assert.ok(Date.now() < fin, kind + ' bloqué');
      const bon = await tv.evaluate(() => { const q = Tel.cur; if (!q || q.type === 'info') return null; if (q.type === 'choix') return { v: q.options[C.answer].v }; if (q.type === 'nombre') return { v: ESTIM.find(x => x[0] === q.q)[1] }; if (q.type === 'carte') return { v: 'Tirer !', x: 4 }; const r = REBUS.find(x => document.querySelector('.emo')?.textContent === x[0]); return { v: r ? r[1] : WORDS.map(w => w[1]).find(w => [...w].sort().join('') === q.q.split(' ').sort().join('')) }; });
      if (bon) { for (let k = 0; k < (bon.x || 1); k++) { for (const n of A.slice(1)) envoyer(n, bon.v); if (!bon.x) for (const n of B) envoyer(n, kind === 'd_vf' ? !bon.v : kind === 'd_estim' ? 0 : 'faux'); await W(90); } await tv.evaluate(() => { if (C && !C.hold && C.o.kind !== 'd_corde' && C.left > 1) C.left = 1; }); }
      if (!vu && await tv.evaluate(() => C && C.hold)) { vu = 1; await photo(i++); }
      await tv.evaluate(() => { const b = document.querySelector('#cf .main:not(:disabled)'); if (b) b.click(); }); await W(120);
    }
    assert.deepEqual(await tv.evaluate(() => [G.duo.teams[0].sab, G.duo.teams[1].sab, G.duo.dueled]), [1, 0, 0], kind);
  }
  await photo(i);
});
test("manche commune : deux enjeux, chacun applique ce qu'il annonce", { timeout: 20000 }, async () => {
  const suite = async (m, w, avant = '') => { await partie(avant); return tv.evaluate(([m, w]) => { const D = G.duo; duel({ kind: 'd_corde' }); stopC(); D.mise = m; duelEnd(w, {}); return D.teams.map(t => [t.hearts, t.tokens, t.sab, t.step]); }, [m, w]); };
  assert.deepEqual(await suite('coeur', 0), [[3, 0, 0, 1], [2, 0, 0, 1]]); assert.deepEqual(await suite('sab', 1), [[3, 0, 0, 1], [3, 0, 1, 1]]);
  assert.deepEqual(await suite('hante', 0, 'D.teams[0].out=true;D.teams[0].hearts=0'), [[0, 0, 0, 1], [2, 0, 0, 1]]);
  assert.deepEqual(await suite('double', 0), [[3, 0, 0, 1], [1, 0, 0, 1]]);
  assert.deepEqual(await tv.evaluate(() => { protege = vraiProtege; const D = G.duo, f = (h, sab, m) => { D.teams.forEach(t => { t.out = false; t.hearts = h; t.sab = sab; }); D.round = 1; D.mises = [m]; return enjeu(); }; return [f(2, 0, 'coeur'), f(3, 0, 'coeur'), f(3, 2, 'sab'), f(3, 1, 'sab')]; }), ['sab', 'coeur', 'coeur', 'sab'], 'ni cœur protégé menacé, ni sabotage promis à une réserve pleine');
  await partie('D.plan=[...\'C\'.repeat(15)];D.mises=[\'coeur\']'); await tv.evaluate(() => { G.duo.teams[1].hearts = 1; C.win = 0; G.duo.mise = 'coeur'; C.end(true); }); await tv.click('text=Continuer'); await tv.waitForSelector('text=Équipe éliminée'); await tv.click('text=Hanter la partie'); await tv.waitForSelector('text=Les fantômes gagnent : les survivants');
});
test('manche commune : sabotages lancés pendant l\'annonce', { timeout: 40000 }, async () => {
  const lancer = async k => { await partie('D.teams[1].sab=1'); await tv.evaluate(k => { G.stats.Jules.good = 9; coups = () => (G.duo.vus = [], [k in SABOTAGE ? k : 'gel', 'banc', 'prix']); duel({ kind: 'd_quiz' }); }, k); await W(200); await voit('Sofia', 'q', /Un sabotage pour cette manche/); await voit('Karim', 't', 'info'); for (const n of B) await envoyer(n, k); await W(200); await tv.click('text=Lancer le chrono'); await W(300); assert.equal(await tv.evaluate(() => G.duo.teams[1].sab), k === 'non' ? 1 : 0); };
  await lancer('gel'); await tv.waitForSelector('.toast'); await photo('61'); await voit('Karim', 'q', /Doigts gelés/); assert.equal(dernier('Sofia').t, 'choix'); await W(5200); await voit('Karim', 't', 'choix');
  for (const k of ['flou', 'envers', 'nuee']) { await lancer(k); await tel.waitForSelector('body.' + k); if (k !== 'flou') await photo('6' + k); assert.equal(dernier('Karim').extra.sab, k); assert.ok(!dernier('Sofia').extra.sab, 'seul le camp visé est touché'); await tv.evaluate(() => { C.win = 0; C.end(true); }); await tel.waitForSelector(`body:not(.${k})`); }
  await lancer('banc'); await voit('Jules', 's', /banc de touche/); assert.deepEqual(await tv.evaluate(() => [phones(0).includes('Jules'), Tel.voters().length]), [false, 5]); await lancer('non');
});
test('sprint final : les deux derniers cœurs sont protégés avant, plus rien ne l\'est après', { timeout: 20000 }, async () => {
  await partie(); const r = await tv.evaluate(() => { protege = vraiProtege; const D = G.duo, T = D.teams, l = [], f = (round, h, m) => { stopC(); everyone(); D.round = round; T.forEach(t => { t.hearts = h; t.out = false; }); D.mise = m; duelEnd(0, { sabs: { 1: 'prix' } }); l.push(T[1].hearts); }; f(3, 2, 'coeur'); f(3, 3, 'coeur'); f(12, 3, 'coeur'); f(14, 4, 'double');
    D.round = 3; T[0].hearts = 2; T[0].step = 3; play(0); result.c = null; result(false, { risky: false }); l.push(G.hearts); return l; });
  assert.deepEqual(r, [2, 2, 1, 1, 2]);
  await partie('D.annonce=0;D.plan=[...\'C\'.repeat(15)];D.round=12;D.dueled=11'); await tv.waitForSelector('text=Le sprint final'); await photo('64'); await tv.click('text=C\'est parti'); await tv.waitForFunction(() => C && C.o.duel);
});
test('programme : les manches communes dominent, les longueurs et les enjeux concordent', async () => {
  const r = await tv.evaluate(() => Object.keys(PLAN).map(k => { const p = PLAN[k], n = x => [...p].filter(y => y === x).length, m = mises(p), fin = [...p].filter((x, i) => x === 'C' && i >= Math.ceil(p.length * SPRINT)).length; return [p.length === DUO[k].n, n('C') >= n('S') * 5, n('C') <= COMMUNES.length, m.length === n('C'), m.at(-1) === 'double', fin >= 2, m.slice(-fin, -1).every(x => x === 'coeur')]; })); for (const l of r) assert.ok(l.every(Boolean), JSON.stringify(r));
});
test('miroir : l\'équipe qui attend joue aussi, et gagne un joker si elle fait mieux', { timeout: 40000 }, async () => {
  const jouer = async (nous, eux, avant = '') => { await partie(avant); await tv.click('text=En route'); await tv.evaluate(() => { challenge({ kind: 'quiz', cat: 'quiz', risky: false, lv: 1, done: ok => result(ok, { risky: false }) }); C.go(); }); await W(250); await voit('Sofia', 'q', await tv.evaluate(() => Tel.cur.q)); assert.match(dernier('Sofia').k, /^mi/);
    const [juste, faux] = await tv.evaluate(() => { const l = Tel.cur.options.map(o => o.v); return [l.find(v => C.bon(v)), l.find(v => !C.bon(v))]; }); for (const n of B) await envoyer(n, nous ? juste : faux); for (const n of ['Karim', 'Jules']) await envoyer(n, eux ? juste : faux); await W(250); await tv.evaluate(() => C.end(true)); await photo('62'); return tv.evaluate(() => G.duo.teams[1].tokens); };
  assert.equal(await jouer(true, false), 1); await tv.waitForSelector('text=gagnent un joker'); assert.equal(await jouer(false, true), 0); await tv.waitForSelector('text=pas fait mieux'); assert.equal(await jouer(true, false, 'D.teams[1].tokens=1'), 1, 'jamais plus d\'un joker');
  assert.ok(await tv.evaluate(() => { for (let i = 0; i < 60; i++) if (!['enigme', 'quiz', 'perso'].every(c => MIROIR.includes(kindOf(c)))) return false; return true; }), 'tout tour se joue à deux camps');
});
test('tournée des deux camps : un seul écran, et personne n\'est obligé', { timeout: 20000 }, async () => {
  await partie('D.plan=[\'T\',...\'C\'.repeat(14)]'); await tv.waitForSelector('text=La tournée des deux camps'); await W(200); await tel.click('button:has-text("Pas cette fois")'); for (const n of ['Karim', 'Jules']) await envoyer(n, 1); for (const n of B) await envoyer(n, 0);
  await tv.waitForSelector('text=Un sabotage gagné'); await photo('63'); await tv.waitForSelector('text=Pas assez de volontaires'); assert.deepEqual(await tv.evaluate(() => [G.duo.teams.map(t => t.sab), G.duo.teams.map(t => t.hearts), G.stats.Morgane.drinks]), [[1, 0], [3, 3], 0]); await tv.click('text=C\'est bu'); await tv.waitForFunction(() => C && C.o.duel);
});
test('sabotage : l\'équipe choisit, la victime le subit une seule fois', { timeout: 30000 }, async () => {
  await partie('D.teams[1].sab=1'); await tv.waitForSelector('text=Sabotage !'); await W(200); await photo('30'); await voit('Sofia', 't', 'choix'); await voit('Karim', 't', 'info');
  await tv.evaluate(() => { G.stats.Jules.good = 9; turn(0, 'banc'); }); await tv.waitForSelector('text=Banc de touche'); await tv.click('text=En route');
  const epreuve = () => tv.evaluate(() => { challenge({ kind: 'quiz', cat: 'quiz', risky: false, lv: 1, done: ok => result(ok, { risky: false }) }); C.go(); });
  await epreuve(); assert.deepEqual((await tv.evaluate(() => Tel.voters())).sort(), ['Karim', 'Morgane']); await tv.evaluate(() => C.end(true)); await epreuve(); assert.equal(await tv.evaluate(() => Tel.voters().length), 3);
  await partie(); await tv.evaluate(() => turn(0, 'prix')); await epreuve(); await tv.evaluate(() => C.end(false)); assert.deepEqual(await tv.evaluate(() => [G.hearts, G.mods.sab]), [1, undefined]);
  await partie(); await tv.evaluate(() => turn(0, 'envers')); await epreuve(); await tel.waitForSelector('body.envers'); await tv.evaluate(() => C.end(true)); await tel.waitForSelector('body:not(.envers)');
});
test('équipe éliminée : elle sabote et hante l\'autre', { timeout: 40000 }, async () => {
  await partie('D.teams[1].hearts=1;D.first=1'); await tv.click('text=En route'); await tv.evaluate(() => result(false, { risky: false })); await tv.click('text=Voir la suite');
  await tv.waitForSelector('text=Équipe éliminée'); await photo('40'); await tv.click('text=Hanter la partie'); await tv.waitForSelector('text=Les fantômes complotent'); for (const n of B) await voit(n, 't', 'choix');
  for (const n of B) await envoyer(n, dernier(n).o[0].v); await tv.waitForSelector('text=Au tour des'); await tv.click('text=En route');
  await tv.evaluate(() => { stopC(); G.mods = {}; challenge({ kind: 'quiz', cat: 'quiz', risky: false, lv: 1, done: ok => result(ok, { risky: false }) }); C.go(); }); await tv.waitForSelector('#haunt'); await W(200);
  const avant = await tv.evaluate(() => C.left); await voit('Tom', 'q', /Hantez/);
  for (let k = 0; k < 13; k++) { for (const n of B) envoyer(n, 'Hanter !'); await W(90); }
  await tv.waitForSelector('.spook'); await W(900); await photo('41'); assert.ok(avant - await tv.evaluate(() => C.left) > 5);
  await tv.evaluate(() => C.end(true)); assert.equal(await tv.locator('#haunt').count(), 0);
});
const voter = async (a, b) => { await partie('D.round=G.total;D.teams.forEach(t=>{t.step=G.total;t.hearts=2})'); await tv.waitForSelector('text=Alliance ou trahison'); if (a === 'a' && b === 'a') await photo('50'); await tv.click('text=Passer au vote'); await tv.waitForFunction(() => Tel.cur); await W(150);
  await tv.evaluate(([A, a, b]) => { Tel.ans = Object.fromEntries(Tel.voters().map(n => [n, A.includes(n) ? a : b])); Tel.decide(); }, [A, a, b]); assert.ok(!/Karim|Sofia/.test(await tv.locator('#ui').innerText())); await tv.waitForSelector('.foot .main', { timeout: 9000 }); };
test('double alliance : combat final tous ensemble', { timeout: 30000 }, async () => {
  await voter('a', 'a'); await photo('51'); await tv.click('text=Au combat, ensemble'); await tv.waitForSelector('text=Dernière ligne droite'); assert.deepEqual(await tv.evaluate(() => [G.names.length, G.hearts, G.duo.ally]), [6, 2, 1]);
  await tv.evaluate(() => { stopC(); finish(true); }); await tv.waitForSelector('text=Sauvés ensemble'); await photo('52');
});
test('trahison : un point d\'avance, les perdants hantent le combat final', { timeout: 40000 }, async () => {
  await voter('a', 't'); await photo('53'); await tv.click('text=Que le duel commence'); assert.deepEqual(await tv.evaluate(() => C.pts), [0, 1]); await photo('54');
  await tv.evaluate(() => { C.win = 1; C.end(true); }); await tv.waitForSelector('text=La trahison a payé'); await photo('55'); await tv.click('text=Vers le combat final'); await tv.waitForSelector('text=Dernière ligne droite');
  assert.deepEqual(await tv.evaluate(() => [G.names, G.hearts, G.duo.teams[0].out]), [B, 3, true]); await tv.click('.foot .main'); await tv.waitForFunction(() => C); await W(200); await voit('Karim', 'q', /Hantez/);
  await tv.evaluate(() => { stopC(); finish(false); }); await tv.waitForSelector('text=Les fantômes gagnent'); await W(200); await voit('Karim', 'q', 'Vengeance réussie !'); await voit('Sofia', 'q', 'La Terre est envahie'); await photo('56');
});
test('reprendre une partie, ajouter un retardataire, garder trois personnes par équipe', { timeout: 20000 }, async () => {
  await partie(); await tv.click('text=En route'); const r = await tv.evaluate(() => { const d = JSON.parse(localStorage.getItem('canal-survie-partie')); halt(); resume(d); addGuest('Zoé'); G.stats['Zoé'] = { caught: 0, drinks: 0, picked: 0 }; return [G.duo.cur, G.names.length, roster().length, canDrop('Sofia'), canDrop('Zoé')]; });
  assert.deepEqual(r, [0, 4, 7, false, true]); await tv.evaluate(() => { dropGuest('Zoé'); });
});
for (const kind of ['d_ordre', 'd_temoin', 'd_fils', 'd_accord', 'd_pareil', 'd_liste', 'd_dessin', 'd_mime', 'd_mytho', 'd_reflexe', 'd_experts', 'd_chefs', 'd_galerie'])
  test(`${kind} : se joue jusqu'au bout au téléphone et tient à l'écran`, { timeout: 60000 }, async () => {
    await partie(); await tv.evaluate(kind => { G.duo.mises = ['sab']; duel({ kind }); }, kind); await W(100); await tv.click('.foot .main'); const fin = Date.now() + 50000, trop = new Set(); let tour = 0;
    while (await tv.evaluate(() => !!C)) {
      assert.ok(Date.now() < fin, kind + ' bloqué'); tour++;
      const d = await tv.evaluate(() => { const b = UI.querySelector('.body'); if (b && b.scrollHeight - b.clientHeight > 3) return { trop: UI.innerText.slice(0, 90) + ' +' + (b.scrollHeight - b.clientHeight) }; const q = Tel.cur; if (!q || q.fini) return {}; const mot = q.prive && Object.values(q.prive)[0]; return { t: q.type, bon: q.type === 'tri' ? C.answer : typeof C.answer === 'number' && q.options ? q.options[C.answer].v : mot ? mot.type === 'dessin' ? mot.q.split(' : ')[1] : (mot.lines || [])[0] : null, prive: Object.keys(q.prive || {}) }; });
      if (d.trop) trop.add(d.trop);
      for (const [i, n] of [...A.slice(1), ...B].entries()) { const m = dernier(n); if (!m || !m.k) continue; if (m.t === 'choix') envoyer(n, B.includes(n) || d.bon == null ? m.o[(i + tour) % m.o.length].v : d.bon); else if (m.t === 'tri') envoyer(n, B.includes(n) ? 'BADC' : d.bon); else if (m.t === 'dessin') envoyer(n, '~10,10;50,50'); else if (m.t === 'stop') envoyer(n, 7000 + i * 900); else if (m.t === 'carte' && m.b?.length) envoyer(n, m.b[0]); else if (m.t === 'texte') envoyer(n, tour > 2 && d.bon && !B.includes(n) ? d.bon : ['pomme', 'poire', 'pomme', 'chat', 'chien'][i] + (kind === 'd_liste' ? tour : '')); }
      await W(130); await tv.evaluate(k => { if (C && C.running && !C.hold && C.left > 3 && k !== 'd_reflexe') C.left = Math.max(2, C.left - 6); const b = document.querySelector('#cf .main:not(:disabled)'); if (b) b.click(); }, kind); await W(100);
    }
    assert.deepEqual([...trop], [], 'déborde'); assert.equal(await tv.evaluate(() => G.duo.dueled), 0); assert.ok(await tv.locator('h1.verdict').count());
  });
test('galerie : tout le monde dessine, deux prix, puis les dessins ressurgissent partout', { timeout: 60000 }, async () => {
  await partie(); await tv.evaluate(() => { G.duo.mises = ['sab']; duel({ kind: 'd_galerie' }); }); await W(100); await tv.click('.foot .main'); await W(250); await photo('70');
  await tel.waitForSelector('.toile'); const b = await tel.locator('.toile').boundingBox(); await tel.mouse.move(b.x + 30, b.y + 30); await tel.mouse.down(); for (let i = 1; i < 14; i++) { await tel.mouse.move(b.x + 30 + i * 15, b.y + 30 + (i % 4) * 25); await W(25); } await tel.mouse.up(); await W(300); await tel.click('text=J\'ai fini'); await tel.waitForSelector('text=C\'est dans la boîte');
  for (const [i, n] of [...A.slice(1), ...B].entries()) { await envoyer(n, `~${10 + i * 9},10;${20 + i * 9},60;${15 + i * 9},80;50,50;20,30`); await W(110); await envoyer(n, 'J\'ai fini'); }
  await tv.waitForSelector('.expo'); assert.equal(await tv.locator('.expo img').count(), 6); assert.ok(!/Morgane|Karim|Sofia/.test(await tv.locator('#cb').innerText()), 'dessins anonymes'); await photo('71');
  await voit('Karim', 't', 'choix'); assert.equal(dernier('Karim').o.length, 5); assert.ok(!dernier('Karim').o.some(o => o.v === 'Karim'), 'pas son propre dessin');
  for (let tour = 0; tour < 2; tour++) { await tel.click('.col button >> nth=0'); const g = tour ? 'Tom' : 'Sofia'; for (const n of [...A.slice(1), ...B]) await envoyer(n, n === g ? 'Karim' : g); await tv.waitForSelector('.laureat'); assert.match(await tv.locator('.laureat').innerText(), new RegExp(g)); if (!tour) await photo('72'); await tv.click('#cf .main'); await W(250); }
  await tv.waitForSelector('h1.verdict'); assert.deepEqual(await tv.evaluate(() => [G.album.length, G.album.filter(d => d.prix).map(d => d.n).sort(), G.duo.teams[1].sab]), [6, ['Sofia', 'Tom'], 1]);
  assert.ok(await tv.evaluate(() => { clinT = -1e9; clinN = 9; clin(); return new Promise(r => setTimeout(() => r(!document.querySelector('#clin')), 1200)); }), 'pas de rappel juste après');
  await tv.evaluate(() => { G.nch++; clinT = -1e9; clinN = 9; clin(); }); await tv.waitForSelector('#clin img', { timeout: 4000 }); await photo('73'); assert.ok(!/\{|undefined/.test(await tv.locator('#clin').innerText()));
  await tv.evaluate(() => { duel({ kind: 'd_reflexe' }); C.go(); }); assert.equal(await tv.locator('#clin').count(), 0, 'rien par-dessus une épreuve'); assert.equal(await tv.evaluate(() => intrusDessin(3).length), 3); await tv.evaluate(() => stopC());
  const q = await tv.evaluate(() => { memo('« Qui ? » Qui avez-vous désigné ?', 'Karim'); memo('Vrai ?', true, [{ v: true, t: 'Vraie' }, { v: false, t: 'Inventée' }]); return questionsSoir().map(x => [x.opts.some(o => o.v === x.good), new Set(x.opts.map(o => o.v)).size === x.opts.length]); }); assert.equal(q.length, 4); assert.ok(q.flat().every(Boolean));
  await tv.evaluate(() => { G.duo.gal = 1; G.duo.round = G.total - 3; G.duo.teams.forEach(t => t.step = G.total - 3); G.duo.plan = [...'C'.repeat(G.total)]; hub(); }); assert.equal(await tv.evaluate(() => C.o.kind), 'd_souvenir'); await tv.click('.foot .main'); await W(200); await photo('74'); await tv.evaluate(() => { stopC(); G.duo.teams[0].out = true; G.duo.teams[1].out = true; everyone(); finish(false); });
  await tv.click('text=Voir l\'album'); assert.equal(await tv.locator('#modal .expo img').count(), 6); await photo('75'); await tv.click('text=Fermer l\'album');
});
test('une partie à deux équipes se joue sans toucher à l\'ordinateur', { timeout: 280000 }, async () => {
  const e = await nav.newPage({ viewport: { width: 1280, height: 720 } }); e.on('pageerror', x => erreurs.push('partie : ' + x.message)); await e.goto(base); await e.waitForFunction(() => Tel.room); const salle = await e.evaluate(() => Tel.room.code);
  await e.evaluate(() => { conf.names = []; conf.len = 'court'; conf.duo = true; conf.level = 'detente'; const s = setTimeout; window.setTimeout = (f, ms) => s(f, Math.min(ms || 0, 40 + (ms || 0) / 12)); Scene.go = (p, cb) => { Scene.place = p; s(cb, 30); }; window.vus = []; const d = duel; duel = o => { d(o); vus.push(C.o.kind); }; setup(); });
  const jouer = i => (m, rep) => { const d = 90 + i * 25;
    if (m.t === 'choix' && m.o.length) setTimeout(() => rep(m.o[Math.floor(Math.random() * m.o.length)].v), d); else if (m.t === 'texte') setTimeout(() => rep(m.num ? '12' + i % 3 : ['B4', 'réponse', 'C7'][i % 3]), d); else if (m.t === 'nombre') setTimeout(() => rep(m.min + i * m.pas), d); else if (m.t === 'tri') setTimeout(() => rep('BADC'), d); else if (m.t === 'dessin') setTimeout(() => rep('~10,10;50,50'), d); else if (m.t === 'stop') setTimeout(() => rep(8000), d); else if (m.t === 'carte' && m.b?.length) for (let k = 0; k < 8; k++) setTimeout(() => rep(m.b[0]), d + k * 100); };
  const js = []; for (const [i, n] of ['Ana', 'Bob', 'Cléo', 'Dan', 'Eve', 'Fay', 'Gus'].entries()) js.push(await telephone(base, salle, n, jouer(i)));
  const limite = Date.now() + 260000; let fini = false;
  while (!fini) {
    assert.ok(Date.now() < limite, 'partie bloquée : ' + await e.locator('#ui').innerText());
    for (const j of js) { const l = (j.recus.at(-1)?.extra?.cmd || []).map(c => c.t).filter(t => !/Retour|Accueil|Quitter|Annuler|Pause|Rejouer|Pris !|Jouer le joker|Passer \(|Mélanger|Moins|Plus|Finalement/.test(t)); if (l.length) await j.envoyer('cmd', l[Math.floor(Math.random() * l.length)]); }
    fini = await e.evaluate(() => { if (C && C.running && !C.hold && C.left > 6) C.left -= 5; return !!G.fin; }); await W(130);
  }
  const r = await e.evaluate(() => ({ fin: G.duo.end, vus, titres: Object.keys(G.fin.titles).length, h1: UI.querySelector('h1').textContent })); console.log(JSON.stringify(r)); assert.equal(r.titres, 7); js.forEach(j => j.fermer()); await e.close();
});
test('aucune erreur de script', () => assert.deepEqual(erreurs, []));
