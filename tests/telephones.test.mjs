// La télé, un vrai téléphone (navigateur) et cinq téléphones simulés jouent ensemble.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { demarrer } from '../scripts/serveur.mjs';
import { telephone } from './outils-telephone.mjs';

let s, base, nav, tv, code, tel, faux = [];
const erreurs = [];
/* chaque type de question reçoit une réponse plausible */
const auto = i => (m, rep) => {
  const d = 180 + i * 60;
  if (m.t === 'choix' && m.o.length) setTimeout(() => rep(m.o[m.q.startsWith('Qui de vous') || m.q.startsWith('Pensez') ? 0 : (i % 3 === 0 ? 1 : 0) % m.o.length].v), d);
  if (m.t === 'texte') setTimeout(() => rep(m.num ? '123' : 'réponse ' + i), d);
  if (m.t === 'nombre') setTimeout(() => rep(m.min + (m.max - m.min) * i / 6), d);
  if (m.t === 'tri') setTimeout(() => rep('BADC'), d);
  if (m.t === 'stop') setTimeout(() => rep(6000 + i * 100), d);
};
before(async () => {
  s = await demarrer(0, '127.0.0.1'); base = `http://127.0.0.1:${s.address().port}`;
  nav = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  tv = await nav.newPage({ viewport: { width: 1280, height: 720 } }); tv.on('pageerror', e => erreurs.push('télé : ' + e.message));
  await tv.goto(base); await tv.waitForFunction(() => Tel.room); await tv.evaluate(() => { conf.auto = true; Pilote.vite = 0; Tel.DOUBLE = 0; }); code = await tv.evaluate(() => Tel.room.code);
  tel = await (await nav.newContext({ viewport: { width: 390, height: 844 } })).newPage(); tel.on('pageerror', e => erreurs.push('téléphone : ' + e.message));
});
after(async () => { faux.forEach(f => f.fermer()); await nav.close(); s.closeAllConnections(); s.close(); });

test('les invités apparaissent à la télé en rejoignant', async () => {
  await tv.click('text=Nouvelle partie'); await tv.waitForSelector('#qrbox svg');
  await tel.goto(`${base}/t/${code}`); await tel.fill('#nom', 'Morgane'); await tel.click('text=Rejoindre le groupe');
  await tel.waitForSelector('.at'); await tel.click('button:has-text("Chapeau")'); await tel.click('button[title="Canard"]'); await tv.waitForFunction(() => G.sprites.Morgane && Avatar.lire(G.sprites.Morgane.av).chapeau === 13); await tel.click('text=C\'est moi'); await tel.waitForSelector('text=Votre spécialité ?'); await tel.click('text=Les pigeons'); await tv.waitForFunction(() => G.spec.Morgane === 'Les pigeons');
  for (const [i, n] of ['Karim', 'Jules', 'Sofia', 'Tom', 'Inès'].entries()) faux.push(await telephone(base, code, n, auto(i + 1)));
  await tv.waitForFunction(() => G.names.length === 6 && Tel.here().length === 6);
});

const jouer = (kind, extra = {}) => tv.evaluate(([kind, extra]) => {
  if (!G.on) { start(); clearT(); G.inv = 'alien'; Scene.setInv('alien'); Scene.wideTo = 0; Scene.side = 0; Scene.showPeople = 1; G.soloAt = []; G.jokAt = []; G.expertAt = []; G.tributes = []; G.perso = []; syncPeople(); }
  window.fin = null; challenge({ kind, cat: 'quiz', risky: false, lv: 1, seul: kind === 'solo' ? ['Karim'] : undefined, ...extra, done: ok => { window.fin = { ok }; } }); (C.prep || C.go)();
}, [kind, extra]);

test('quiz : chacun voit son résultat', { timeout: 60000 }, async () => {
  await jouer('quiz');
  const bonne = await tv.evaluate(() => C.answer);
  assert.ok(!(await tel.content()).includes('"answer"'));
  await tel.waitForFunction(() => document.querySelectorAll('main .col button').length === 4); await tel.locator('main .col button').nth(bonne).click();
  await tv.waitForSelector('#ui .good', { timeout: 8000 });
  await tel.waitForSelector('text=Bien vu !');
  assert.equal(await tv.evaluate(() => G.stats.Morgane.good), 1);
});

test('quiz : la réponse la plus donnée ne suffit plus, il faut la moitié du groupe', { timeout: 30000 }, async () => {
  for (const [justes, attendu] of [[2, 'k'], [3, 'g']]) {
    await tv.evaluate(() => { stopC(); G.level = 'normal'; }); await jouer('quiz'); await tel.waitForSelector('.tps i');
    await tv.evaluate(justes => { const o = Tel.cur.options, bon = o[C.answer].v, faux = o.filter(x => x.v !== bon); Tel.ans = Object.fromEntries(Tel.voters().map((n, i) => [n, i < justes ? bon : faux[i % 3].v])); Tel.decide(); }, justes);
    assert.equal(await tv.locator('#cb .pips i').first().getAttribute('class'), attendu); assert.match(await tv.locator('#cb .hint').first().innerText(), /il en fallait 3/);
    assert.equal(await tv.evaluate(() => Object.keys(C.fautes).length), 6 - justes);
  }
  await tv.evaluate(() => { stopC(); show(''); });
});
test('mots interdits : le mot reste secret et la bonne réponse écrite compte', { timeout: 30000 }, async () => {
  await jouer('taboo');
  const { mot, qui } = await tv.evaluate(() => ({ mot: Object.values(Tel.cur.prive)[0].q.split(' : ')[1], qui: Object.keys(Tel.cur.prive)[0] }));
  assert.ok(!(await tv.locator('#ui').innerText()).includes(mot), 'le mot est visible à la télé');
  await new Promise(r => setTimeout(r, 900));
  const autre = faux.find(f => f.nom !== qui); await autre.envoyer(autre.recus.at(-1).k, mot.toLowerCase());
  await tv.waitForFunction(() => document.querySelectorAll('#ui .pips .g').length === 1);
});

test('la liste : doublons refusés', async () => {
  await jouer('liste'); await new Promise(r => setTimeout(r, 900));
  const [a, b] = faux; await a.envoyer(a.recus.at(-1).k, 'Le Chat'); await b.envoyer(b.recus.at(-1).k, 'chat');
  await new Promise(r => setTimeout(r, 300));
  assert.equal(await tv.evaluate(() => C.items.filter(x => norm(x.v) === 'chat').length), 1);
});

test('appuyer sur « suivante » avant l\'enchaînement automatique ne saute aucune question', { timeout: 30000 }, async () => {
  await jouer('quiz'); await tv.evaluate(() => { C.pick(document.querySelectorAll('.opts button')[C.answer].textContent.slice(1)); }); await tv.waitForSelector('#cf .main');
  await tv.click('#cf .main'); await new Promise(r => setTimeout(r, 4200)); assert.equal(await tv.locator('#cb .pips .g, #cb .pips .k').count(), 1);
  await tv.evaluate(() => { stopC(); show(''); });
});
test('énigme écrite : le jeu vérifie seul, personne n\'a aucun bouton pour valider', { timeout: 40000 }, async () => {
  await jouer('riddle'); await tel.waitForSelector('main input'); const bon = await tv.evaluate(() => RIDDLES.find(r => document.querySelector('#cb .q').textContent.replace(/\u00a0/g, ' ') === r[1])).then(r => r[2]);
  const mot = await tv.evaluate(b => (ACCEPT[b] || [b])[0], bon);
  assert.ok(!/Réussi|Raté|Révéler/.test(await tv.locator('#cf').innerText()));
  await tv.evaluate(m => { Tel.ans = Object.fromEntries(Tel.voters().map((n, i) => [n, i < 4 ? m : 'patate'])); Tel.decide(); }, mot);
  await tv.waitForFunction(() => window.fin && window.fin.ok, null, { timeout: 9000 });
});
test('défi : deux tiers de votes anonymes, sinon c\'est raté', { timeout: 60000 }, async () => {
  for (const [oui, attendu] of [[3, false], [4, true]]) {
    await jouer('solo'); await new Promise(r => setTimeout(r, 200)); assert.ok(!/Réussi|Raté/.test(await tv.locator('#cf').innerText()));
    await tv.evaluate(oui => { const v = Tel.voters(); Tel.ans = Object.fromEntries(v.map((n, i) => [n, i < oui ? 'ok' : 'ko'])); Tel.decide(); }, oui);
    assert.ok(!/Karim|Jules|Sofia/.test(await tv.locator('.tally').innerText()), 'les noms des votants sont visibles');
    await tv.waitForFunction(() => window.fin, null, { timeout: 9000 }); assert.equal(await tv.evaluate(() => window.fin.ok), attendu);
  }
});
test('tournée : personne n\'est désigné, le total est réparti entre volontaires', { timeout: 40000 }, async () => {
  await tv.evaluate(() => { stopC(); G.alc = true; tribute(); }); await tel.waitForSelector('text=Pas cette fois');
  await tv.evaluate(() => { Tel.ans = { Morgane: 0, Karim: 2, Jules: 1, Sofia: 0, Tom: 0, 'Inès': 0 }; Tel.decide(); });
  await tv.waitForSelector('.glasses'); const t = await tv.locator('#ui').innerText(); assert.ok(t.includes('Karim') && t.includes('Jules') && !/Morgane|Sofia|Tom/.test(t), t);
  await tv.click('text=C\'est bu'); assert.deepEqual(await tv.evaluate(() => [G.stats.Karim.drinks, G.stats.Jules.drinks, G.stats.Morgane.drinks]), [2, 1, 0]);
  await tv.evaluate(() => tribute()); await tv.evaluate(() => { Tel.ans = Object.fromEntries(Tel.voters().map(n => [n, 0])); Tel.decide(); });
  await tv.waitForSelector('text=Il manque encore 3'); await tv.waitForSelector('button:has-text("Relever une épreuve")'); await tv.evaluate(() => { Tel.ans = Object.fromEntries(Tel.voters().map(n => [n, 0])); Tel.decide(); }); await tv.waitForFunction(() => C && C.o.swap);
  await tv.evaluate(() => { stopC(); show(''); });
});
test('le dessin : ce que trace le doigt arrive à la télé', { timeout: 40000 }, async () => {
  await tv.evaluate(() => { for (const n of G.names) G.stats[n].picked = 5; G.stats.Morgane.picked = -9; }); await jouer('dessin');
  await tel.waitForSelector('.toile'); const b = await tel.locator('.toile').boundingBox();
  await tel.mouse.move(b.x + 30, b.y + 30); await tel.mouse.down(); for (let i = 1; i < 12; i++) { await tel.mouse.move(b.x + 30 + i * 18, b.y + 30 + i * 9); await new Promise(r => setTimeout(r, 30)); } await tel.mouse.up();
  await tv.waitForFunction(() => C.strokes().flatMap(x => x.p).length > 6); assert.ok(await tv.evaluate(() => { const c = document.querySelector('#dz'), d = c.getContext('2d').getImageData(0, 0, 460, 320).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] < 90 && d[i + 3] > 0; return n > 400; }));
  await tv.evaluate(() => { stopC(); show(''); G.stats.Morgane.picked = 5; });
});

const boutons = () => tel.locator('.cmds button').allInnerTexts();
test('vote : personne ne vote pour soi, et seul l\'hôte reçoit la télécommande', { timeout: 40000 }, async () => {
  await tv.evaluate(() => { stopC(); clearT(); G.events = []; G.step = 0; vote({ titre: 'Essai', texte: '', q: 'Qui part devant ?', noms: G.names, cb: n => portrait(n, 'est parti', '', btn('En route', hub, 'main')) }); });
  await tel.waitForSelector('text=Qui part devant ?');
  assert.ok(!(await tel.locator('main').innerText()).includes('Morgane'), 'on ne vote pas pour soi');
  assert.ok(faux[0].recus.at(-1).o.some(o => o.v === 'Morgane'));
  await tv.evaluate(() => { Tel.ans = Object.fromEntries(Tel.voters().map(n => [n, n === 'Morgane' ? 'Karim' : 'Morgane'])); Tel.decide(); });
  await tv.waitForSelector('.star canvas'); await tel.waitForSelector('text=Vous êtes l\'hôte'); await tel.waitForSelector('.cmds >> text=En route');
  assert.ok(!faux[0].recus.at(-1).extra.cmd, 'les autres n\'ont pas la télécommande');
});
test('la télécommande fait avancer le jeu, celle des autres est ignorée', { timeout: 40000 }, async () => {
  await faux[0].envoyer('cmd', 'En route'); await new Promise(r => setTimeout(r, 300));
  assert.ok(await tv.locator('.star').count(), 'un autre joueur a pu commander');
  await tel.click('.cmds >> text=En route'); await tv.waitForSelector('.paths');
});
test('épreuve en solo : une seule personne répond', { timeout: 60000 }, async () => {
  await tv.evaluate(() => { clearT(); Tel.idle(); G.soloAt = [0]; hub(); });
  await tel.click('.cmds >> text=J\'y vais');
  await tv.evaluate(() => { stopC(); challenge({ kind: 'quiz', cat: 'quiz', lv: 1, seul: ['Morgane'], solo: 1, titre: 'Morgane en solo', done: ok => { window.fin = { ok }; } }); window.fin = null; });
  await tel.click('.cmds >> text=Lancer le chrono'); await tv.waitForSelector('#cb .opts');
  await new Promise(r => setTimeout(r, 400));
  assert.match(faux[0].recus.at(-1).s, /Morgane/); assert.equal(faux[0].recus.at(-1).t, 'info');
  assert.deepEqual(await tv.evaluate(() => Tel.voters()), ['Morgane']);
  for (let k = 0; k < 2; k++) { await tv.waitForFunction(k => document.querySelectorAll('#cb .pips .g').length === k && !C.hold, k); await tel.waitForFunction(() => document.querySelectorAll('main .col button').length === 4); const b = await tv.evaluate(() => C.answer); await tel.locator('main .col button').nth(b).click(); await tv.waitForFunction(k => window.fin || document.querySelectorAll('#cb .pips .g').length > k, k); }
  await tv.waitForFunction(() => window.fin && window.fin.ok);
});
test('expert : la spécialité annoncée est prise en compte, avec l\'avis du groupe', { timeout: 60000 }, async () => {
  await tv.evaluate(() => { stopC(); clearT(); const r = Math.random; Math.random = () => 0.1; G.experts = []; G.themes = []; G.xp = false; G.spec = { Morgane: 'Les pigeons' }; expert(); Math.random = r; });
  await tv.waitForSelector('text=Les pigeons'); await tel.click('.cmds >> text=Passer l\'examen'); await tel.click('.cmds >> text=Lancer le chrono');
  await tel.click('.cmds >> text=Demander l\'avis du groupe');
  await tv.waitForFunction(() => C && C.hold === false && document.querySelector('#cb .tally'), null, { timeout: 12000 });
  await tel.waitForSelector('main .col button'); assert.deepEqual(await tv.evaluate(() => Tel.voters()), ['Morgane']);
  await tv.evaluate(() => stopC());
});
test('exposé de l\'expert : ses mots restent secrets, le groupe les écrit', { timeout: 40000 }, async () => {
  await tv.evaluate(() => { stopC(); clearT(); G.experts = []; G.themes = []; G.xp = true; G.spec = { Morgane: 'Les pigeons' }; const r = Math.random; Math.random = () => 0.1; expert(); Math.random = r; });
  await tel.click('.cmds >> text=Commencer l\'exposé'); await tel.click('.cmds >> text=Lancer le chrono'); await tel.waitForSelector('text=Faites deviner');
  for (let k = 0; k < 4; k++) { const mot = await tv.evaluate(() => Tel.cur.prive.Morgane.q.split(' : ')[1]); assert.ok(!(await tv.locator('#ui').innerText()).includes(mot)); await new Promise(r => setTimeout(r, 300)); const f = faux[0]; await f.envoyer(f.recus.at(-1).k, mot); await tv.waitForFunction(k => !C || document.querySelectorAll('#cb .pips .g').length > k, k); }
  await tv.waitForSelector('.star'); assert.equal(await tv.evaluate(() => G.stats.Morgane.expert), 1);
});
test('mission secrète : le groupe vote sans les noms, et l\'agent ne vote pas', { timeout: 40000 }, async () => {
  for (const [oui, titre] of [[3, 'Mission ratée'], [4, 'Mission accomplie']]) {
    await tv.evaluate(() => { stopC(); clearT(); G.tokens = 0; G.mission = { who: 'Morgane', txt: 'Mission test', end: 0 }; missionEnd(); });
    assert.equal(await tv.evaluate(() => Tel.voters().includes('Morgane')), false);
    await tv.evaluate(oui => { Tel.ans = Object.fromEntries(Tel.voters().map((n, i) => [n, i < oui ? 'ok' : 'ko'])); Tel.decide(); }, oui);
    assert.ok(!/Karim|Jules/.test(await tv.locator('.tally').innerText())); await tv.waitForSelector(`h2:has-text("${titre}")`, { timeout: 8000 });
  }
});
const voix = m => tv.evaluate(m => { Tel.ans = m; Tel.decide(); }, m);
test('grand déballage : votes secrets, anecdote de la personne la plus citée, droit de passer, casier', { timeout: 40000 }, async () => {
  await tv.evaluate(() => { stopC(); G.casier = []; G.caught = []; }); await jouer('dossier');
  for (let k = 0; k < 3; k++) {
    await tv.waitForFunction(k => Tel.cur && Tel.cur.type === 'choix' && Tel.cur.key.endsWith('-v' + k), k); await new Promise(r => setTimeout(r, 200));
    if (!k) { assert.ok(!(await tel.locator('main').innerText()).includes('Morgane'), 'on ne vote pas pour soi'); assert.ok(faux[0].recus.at(-1).o.some(o => o.v === 'Morgane')); }
    await voix(k < 2 ? { Karim: 'Morgane', Jules: 'Morgane', Sofia: 'Morgane', Tom: 'Karim', 'Inès': 'Karim', Morgane: 'Karim' } : { Karim: 'Jules', Jules: 'Tom', Sofia: 'Tom', Tom: 'Sofia', 'Inès': 'Morgane', Morgane: 'Inès' });
    await tv.waitForSelector('.tally'); const t = await tv.locator('#cb').innerText(); assert.ok(!/Sofia.*Sofia/s.test(t)); await tv.click('#cf .main');
  }
  await tv.waitForSelector('text=à la barre'); const qui = await tv.evaluate(() => Tel.cur.pour[0]); assert.ok(['Morgane', 'Karim'].includes(qui));
  await tv.evaluate(n => Tel.cur.on(n, 'Je passe'), qui); const autre = await tv.evaluate(() => Tel.cur.pour[0]); assert.notEqual(autre, qui);
  await tv.evaluate(n => Tel.cur.on(n, 'J\'ai fini'), autre); await tv.waitForFunction(() => window.fin); assert.equal(await tv.evaluate(() => window.fin.ok), true);
  assert.equal(await tv.evaluate(() => G.casier.length), 2); assert.match(await tv.locator('#tk').innerText(), /Dernière minute/i);
});
test('vérité ou mytho : la vérité reste secrète jusqu\'au vote, la majorité doit voir juste', { timeout: 40000 }, async () => {
  for (const [justes, ok] of [[2, false], [3, true]]) {
    await tv.evaluate(() => { stopC(); for (const n of G.names) G.stats[n].picked = 5; G.stats.Morgane.picked = -9; }); await jouer('mytho');
    await tel.waitForSelector('text=Quelle histoire'); await tel.locator('main .col button').nth(1).click(); await tel.waitForSelector('text=inventez tout');
    assert.ok(!/invent/i.test(await tv.locator('#cb').innerText())); assert.ok(!JSON.stringify(faux.map(f => f.recus.at(-1))).includes('inventez'));
    await tel.click('text=J\'ai fini'); await tv.waitForFunction(() => Tel.cur && Tel.cur.type === 'choix' && !Tel.cur.pour.includes('Morgane'));
    await tv.evaluate(j => { Tel.ans = Object.fromEntries(Tel.voters().map((n, i) => [n, i >= j])); Tel.decide(); }, justes);
    await tv.waitForSelector('text=Tout était inventé'); await tv.click('#cf .main'); await tv.waitForFunction(() => window.fin); assert.equal(await tv.evaluate(() => window.fin.ok), ok);
  }
  assert.equal(await tv.evaluate(() => G.stats.Morgane.mytho), 1); await tv.evaluate(() => { G.stats.Morgane.picked = 5; });
});
test('qui a écrit ça : les textes sont affichés sans auteur, et le vote de l\'auteur ne compte pas', { timeout: 40000 }, async () => {
  await tv.evaluate(() => stopC()); await jouer('auteur'); await tel.waitForSelector('main input'); assert.equal(await tel.locator('main input').getAttribute('maxlength'), '80');
  await voix(Object.fromEntries(['Morgane', 'Karim', 'Jules', 'Sofia', 'Tom', 'Inès'].map(n => [n, '<b>aveu</b> de ' + [...n].reverse().join('')])));
  for (let k = 0; k < 3; k++) {
    await tv.waitForFunction(k => Tel.cur && Tel.cur.key.endsWith('-d' + k), k); const t = await tv.locator('#cb').innerText(); assert.ok(t.includes('<b>aveu</b>')); const auteur = [...t.match(/de (\S+)/g).at(-1).slice(3)].reverse().join('');
    await tv.evaluate(([n, k]) => { const m = G.names.find(x => x === n) || G.names.find(x => x.normalize('NFC') === n.normalize('NFC')), autre = G.names.find(x => x !== m); Tel.ans = Object.fromEntries(G.names.map((x, i) => [x, x === m ? autre : k === 2 ? autre : i % 3 ? m : autre])); Tel.decide(); }, [auteur, k]);
    await tv.waitForSelector('#cb .ans'); await tv.click('#cf .main');
  }
  await tv.waitForFunction(() => window.fin); assert.equal(await tv.evaluate(() => window.fin.ok), true);
});
test('attaque éclair : chacun ne touche que son ennemi', { timeout: 40000 }, async () => {
  await tv.evaluate(() => { clearT(); G.events = []; swarm(); }); await tel.waitForSelector('.stop');
  const avant = await tv.evaluate(() => { const n = [...document.querySelectorAll('.swarm span')].map(x => x.textContent); return { n, moi: n.includes('Morgane') }; });
  assert.equal(new Set(avant.n).size, 4);
  await tel.click('.stop'); await new Promise(r => setTimeout(r, 400));
  assert.equal(await tv.locator('#sw').innerText(), avant.moi ? '1 / 12' : '0 / 12');
  await tv.evaluate(() => { stopC(); show(''); });
});
test('la saisie en cours survit à l\'arrivée des autres réponses', { timeout: 20000 }, async () => {
  await jouer('riddle'); await tel.waitForSelector('main input'); await tel.fill('main input', 'une réponse en cou');
  await new Promise(r => setTimeout(r, 1200)); assert.equal(await tel.locator('main input').inputValue(), 'une réponse en cou');
});

for (const kind of ['riddle', 'code', 'calc', 'anagram', 'quiz', 'estim', 'vrai', 'rebus', 'zoom', 'bombe', 'tele', 'dossier', 'mytho', 'auteur', 'chrono', 'temoin', 'ordre', 'indice', 'tete', 'dessin', 'galerie', 'fragments', 'dilemma', 'challenge', 'solo', 'mime', 'taboo', 'liste', 'memo', 'intrus', 'maze'])
  test(`${kind} va jusqu'au bout avec des téléphones`, { timeout: 90000 }, async () => {
    await jouer(kind);
    const fin = Date.now() + 80000;
    while (!(await tv.evaluate(() => window.fin))) {
      assert.ok(Date.now() < fin, `${kind} bloqué : ${await tv.locator('#ui').innerText()}`);
      await tel.evaluate(() => { const b = document.querySelector('main .stop, main .col button:not(.on)'); if (b && !document.querySelector('main button.on')) b.click(); const i = document.querySelector('main input[type=text]'); if (i && !i.dataset.f) { i.dataset.f = 1; i.value = '123'; i.form.requestSubmit(); } const g = document.querySelector('main .col button.go, main form button.go, main .z > button.go'); if (g && !i && !g.dataset.f) { g.dataset.f = 1; g.click(); } });
      await tv.evaluate(() => { if (!C) return; if (C.running && C.left > 12 && ['memo', 'intrus', 'maze', 'anagram', 'liste', 'taboo', 'mime', 'dessin', 'ordre', 'temoin', 'tete', 'dossier', 'mytho', 'auteur', 'galerie'].includes(C.o.kind)) C.left = 3; const b = document.querySelector('#cf .main:not(:disabled), #cf .ok'); if (b && !(Tel.cur && Tel.cur.fini)) b.click(); });
      await new Promise(r => setTimeout(r, 400));
    }
  });

test('coffre : une égalité déclenche un second vote', { timeout: 40000 }, async () => {
  await tel.reload(); await tv.waitForFunction(() => Tel.has('Morgane'));
  await jouer('code');
  await tel.fill('main input', '12'); await tel.click('text=Envoyer'); await tel.waitForSelector('text=Il faut 3 chiffres.');
  const code = await tv.evaluate(() => C.answer), autre = code === '456' ? '789' : '456';
  await tel.fill('main input', code); await tel.click('text=Envoyer');
  // les faux téléphones ont tous répondu 123 : on les répartit pour créer l'égalité
  await tv.evaluate(([code, autre]) => { const n = Tel.voters(); Tel.ans = Object.fromEntries(n.map((x, i) => [x, i % 2 ? autre : code])); Tel.decide(); }, [code, autre]);
  await tel.waitForSelector('text=Quel code essaie-t-on ?', { timeout: 8000 });
  assert.equal(await tel.locator('main .col button').count(), 2);
  assert.equal(await tv.evaluate(() => C.hold), false);
  await tv.evaluate(code => { Tel.ans = Object.fromEntries(Tel.voters().map(n => [n, code])); Tel.decide(); }, code);
  await tv.waitForFunction(() => window.fin && window.fin.ok, null, { timeout: 8000 });
});

test('le chemin se vote et la mission secrète arrive en privé', { timeout: 40000 }, async () => {
  await tv.evaluate(() => { stopC(); G.events = []; G.soloAt = []; G.jokAt = []; G.expertAt = []; G.tributes = []; G.perso = []; hub(); }); await tel.waitForSelector('text=on va où');
  await tel.locator('main .col button').first().click(); await tv.waitForFunction(() => Scene.cb || C || UI.querySelector('.arrive'), null, { timeout: 8000 });
  await tv.evaluate(() => { Scene.cb = null; Scene.walk = 0; stopC(); G.mission = { who: 'Morgane', txt: 'Mission cachée', end: 99 }; hub(); });
  await tel.waitForSelector('text=Ma mission secrète');
  assert.ok(!faux.some(f => JSON.stringify(f.recus).includes('Mission cachée')));
});

test('un téléphone qui recharge la page retrouve sa place', async () => {
  await tel.reload(); await tel.waitForSelector('text=on va où'); await tv.waitForFunction(() => Tel.has('Morgane'));
  assert.equal(await tel.locator('#me').innerText(), 'Morgane');
});
test('à la fin, chacun voit son titre sur son téléphone', async () => {
  await tv.evaluate(() => { G.mission = null; stopC(); show('<p>transition</p>'); finish(true); });
  await tel.waitForSelector('text=Vous êtes sauvés !'); await tel.waitForSelector('text=Votre titre');
  const titre = await tel.locator('.titre strong').innerText();
  const plat = x => x.replace(/\u00a0/g, ' '); assert.ok(plat(await tv.locator('.credits').innerText()).includes(plat(titre)), titre);
});
for (const [n, nom] of [[6, 'court'], [10, 'normal']])
  test(`une partie de ${n} étapes se joue sans toucher à l'ordinateur`, { timeout: 280000 }, async () => {
    const ecran = await nav.newPage({ viewport: { width: 1280, height: 720 } }); ecran.on('pageerror', e => erreurs.push('partie : ' + e.message));
    await ecran.goto(base); await ecran.waitForFunction(() => Tel.room); const salle = await ecran.evaluate(() => Tel.room.code);
    await ecran.evaluate(nom => { conf.names = []; conf.len = nom; conf.level = 'detente'; const s = setTimeout; window.setTimeout = (f, ms) => s(f, Math.min(ms || 0, 40 + (ms || 0) / 12)); Scene.go = (p, cb) => { Scene.place = p; s(cb, 30); };
      window.suivi = { roles: [] }; const e = expert; expert = () => { suivi.roles.push('expert'); e(); }; const so = solo; solo = () => { suivi.roles.push('solo'); so(); }; setup(); }, nom);
    const joueurs = []; let commandes = 0;
    /* chaque joueur répond ; celui qui a la télécommande appuie sur ses boutons */
    const jouer = i => (m, rep) => {
      if (m.t === 'choix' && m.o.length) setTimeout(() => rep(m.o[Math.floor(Math.random() * m.o.length)].v), 90 + i * 25);
      else if (m.t === 'texte') setTimeout(() => rep(m.num ? String(100 + Math.floor(Math.random() * 3)) : ['B4', 'réponse', 'C7'][i % 3]), 90 + i * 25);
      else if (m.t === 'nombre') setTimeout(() => rep((m.min + m.max) / 2), 90 + i * 25);
      else if (m.t === 'tri') setTimeout(() => rep(['ABCD', 'BADC'][i % 2]), 90 + i * 25);
      else if (m.t === 'dessin') setTimeout(() => rep('~10,10;50,50;90,20'), 90);
      else if (m.t === 'stop') setTimeout(() => rep(8000), 90 + i * 25);
      else if (m.t === 'carte' && m.b?.length) setTimeout(() => rep(m.b[0]), 200 + i * 25);
    };
    for (const [i, x] of ['Ana', 'Bob', 'Cléo', 'Dan', 'Eve'].entries()) joueurs.push(await telephone(base, salle, x, jouer(i)));
    const limite = Date.now() + 260000; let fini = false;
    while (!fini) {
      assert.ok(Date.now() < limite, 'partie bloquée : ' + await ecran.locator('#ui').innerText());
      for (const j of joueurs) { const cmd = j.recus.at(-1)?.extra?.cmd; if (!cmd) continue;
        const l = cmd.map(c => c.t).filter(t => !/Retour|Accueil|Quitter|Annuler|Pause|Rejouer|Pris !|Jouer le joker|Passer \(|Moins|Plus|Finalement/.test(t)); if (!l.length) continue;
        commandes++; await j.envoyer('cmd', l[Math.floor(Math.random() * l.length)]); }
      fini = await ecran.evaluate(() => { if (C && C.running && !C.hold && C.left > 6) C.left -= 5; return !!G.fin; });
      await new Promise(r => setTimeout(r, 130));
    }
    const s = await ecran.evaluate(() => ({ etapes: G.log.length, total: G.total, roles: suivi.roles, titres: Object.keys(G.fin.titles).length }));
    console.log(nom, JSON.stringify(s), commandes, 'commandes'); assert.equal(s.titres, 5); if (s.etapes === s.total) assert.equal(s.roles.filter(r => r === 'expert').length, n === 6 ? 1 : 2); if (s.etapes === s.total) assert.equal(s.roles.filter(r => r === 'solo').length, n === 6 ? 0 : 1);
    joueurs.forEach(j => j.fermer()); await ecran.close();
  });
test('hôte : fixé au départ, lui seul lance la suite, et le jeu attend', { timeout: 40000 }, async () => {
  await tv.evaluate(() => { stopC(); clearT(); if (!G.on) { start(); clearT(); G.inv = 'toast'; } conf.auto = false; G.hote = 'Karim'; conf.hote = 'Jules'; hud(); Tel.push(); });
  await new Promise(r => setTimeout(r, 300)); const f = n => faux.find(f => f.nom === n), x = n => f(n).recus.at(-1).extra;
  assert.deepEqual([x('Karim').hote, x('Jules').hote], [true, false], 'le réglage ne change plus rien en cours de partie'); assert.equal(await tv.evaluate(() => canDrop('Karim')), false); assert.ok(!x('Jules').cmd);
  await tv.evaluate(() => { stopC(); G.mods = {}; challenge({ kind: 'quiz', cat: 'quiz', lv: 1, risky: false, done() {} }); C.go(); Tel.ans = Object.fromEntries(Tel.voters().map(n => [n, Tel.cur.options[0].v])); Tel.decide(); });
  const passees = () => tv.locator('#cb .pips .g, #cb .pips .k').count(), attend = () => tv.evaluate(() => !!C && C.hold);
  await new Promise(r => setTimeout(r, 6000)); assert.deepEqual([await passees(), await attend()], [1, true], 'le jeu a avancé sans l\'hôte');
  await f('Jules').envoyer('cmd', 'Question suivante'); await new Promise(r => setTimeout(r, 300)); assert.equal(await attend(), true, 'un autre a pu avancer');
  await f('Karim').envoyer('cmd', 'Question suivante'); await tv.waitForFunction(() => C && !C.hold);
  await tv.evaluate(() => { stopC(); show(''); conf.auto = true; conf.hote = G.hote = 'Morgane'; Tel.push(); });
});
test('pilote automatique : la partie se termine même si l\'hôte n\'appuie sur rien', { timeout: 280000 }, async () => {
  const e = await nav.newPage({ viewport: { width: 1280, height: 720 } }); e.on('pageerror', x => erreurs.push('pilote : ' + x.message)); await e.goto(base); await e.waitForFunction(() => Tel.room); const salle = await e.evaluate(() => Tel.room.code);
  await e.evaluate(() => { conf.names = []; conf.len = 'court'; conf.level = 'detente'; conf.auto = true; conf.duo = false; conf.alc = false; Pilote.vite = 12; const s = setTimeout; window.setTimeout = (f, ms) => s(f, Math.min(ms || 0, 40 + (ms || 0) / 12)); Scene.go = (p, cb) => { Scene.place = p; s(cb, 30); }; window.autos = 0; const c = HTMLElement.prototype.click; HTMLElement.prototype.click = function () { autos++; return c.call(this); }; setup(); });
  const repondre = i => (m, rep) => { const d = 90 + i * 25; if (m.t === 'choix' && m.o.length) setTimeout(() => rep(m.o[Math.floor(Math.random() * m.o.length)].v), d); else if (m.t === 'texte') setTimeout(() => rep(m.num ? '12' + i : ['B4', 'réponse', 'C7'][i % 3]), d); else if (m.t === 'nombre') setTimeout(() => rep(m.min), d); else if (m.t === 'tri') setTimeout(() => rep('BADC'), d); else if (m.t === 'dessin') setTimeout(() => rep('~10,10;50,50'), d); else if (m.t === 'stop') setTimeout(() => rep(8000), d); else if (m.t === 'carte' && m.b?.length) setTimeout(() => rep(m.b[0]), d); };
  const js = []; for (const [i, n] of ['Ana', 'Bob', 'Cléo', 'Dan', 'Eve'].entries()) js.push(await telephone(base, salle, n, repondre(i)));
  await e.waitForFunction(() => Tel.here().length === 5); await e.click('text=Lancer l\'invasion');
  const limite = Date.now() + 260000; let fini = false, relais = 0;
  while (!fini) {
    assert.ok(Date.now() < limite, 'partie bloquée : ' + await e.locator('#ui').innerText()); const hote = await e.evaluate(() => Tel.remote());
    // personne ne touche la télécommande de l'hôte ; les autres n'agissent que lorsque le jeu le leur propose
    const j = js.find(j => j.nom !== hote && j.recus.at(-1)?.extra?.tous); if (j) { const l = j.recus.at(-1).extra.cmd.map(c => c.t).filter(t => !/Retour|Accueil|Quitter|Annuler|Pause|Pris !|Attendre|Finalement/.test(t)); if (l.length) { relais++; await j.envoyer('cmd', l[Math.floor(Math.random() * l.length)]); } }
    fini = await e.evaluate(() => { if (C && C.running && !C.hold && C.left > 6) C.left -= 5; return !!G.fin; }); await new Promise(r => setTimeout(r, 130));
  }
  const autos = await e.evaluate(() => window.autos); console.log('pilote', autos, 'avances', relais, 'relais'); assert.ok(autos > 15); js.forEach(j => j.fermer()); await e.close();
});
test('pilote automatique : on ne boit jamais à la place de quelqu\'un, et l\'hôte peut faire attendre', { timeout: 40000 }, async () => {
  const r = await tv.evaluate(() => { stopC(); clearT(); G = G && G.on ? G : (start(), clearT(), G); G.inv = 'toast'; Pilote.vite = 1; const l = [];
    show(`<div class="foot">${btn('C\'est bu', () => {}, 'main')}</div>`); l.push(Pilote.cible()); show(`<div class="foot">${btn('J\'y vais', () => {}, 'main')}${btn('Je désigne quelqu\'un', () => {})}</div>`); l.push(Pilote.cible());
    window.clics = 0; show(`<div class="foot">${btn('Continuer', () => { clics++; }, 'main')}</div>`); return [...l, !!Pilote.cible()]; });
  assert.deepEqual(r, [null, null, true]); await tel.click('.cmds >> text=Attendre un peu'); await new Promise(r => setTimeout(r, 7500)); assert.equal(await tv.evaluate(() => clics), 0);
  await tv.evaluate(() => { Pilote.vite = 0; show(''); });
});
test('aucune erreur de script', () => assert.deepEqual(erreurs, []));
