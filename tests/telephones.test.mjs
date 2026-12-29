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
  if (m.t === 'choix') setTimeout(() => rep(m.o[m.q.startsWith('Qui de vous') || m.q.startsWith('Pensez') ? 0 : (i % 3 === 0 ? 1 : 0) % m.o.length].v), d);
  if (m.t === 'texte') setTimeout(() => rep(m.num ? '123' : 'réponse ' + i), d);
  if (m.t === 'nombre') setTimeout(() => rep(m.min + (m.max - m.min) * i / 6), d);
  if (m.t === 'stop') setTimeout(() => rep(6000 + i * 100), d);
};
before(async () => {
  s = await demarrer(0, '127.0.0.1'); base = `http://127.0.0.1:${s.address().port}`;
  nav = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  tv = await nav.newPage({ viewport: { width: 1280, height: 720 } }); tv.on('pageerror', e => erreurs.push('télé : ' + e.message));
  await tv.goto(base); await tv.waitForFunction(() => Tel.room); code = await tv.evaluate(() => Tel.room.code);
  tel = await (await nav.newContext({ viewport: { width: 390, height: 844 } })).newPage(); tel.on('pageerror', e => erreurs.push('téléphone : ' + e.message));
});
after(async () => { faux.forEach(f => f.fermer()); await nav.close(); s.closeAllConnections(); s.close(); });

test('les invités apparaissent à la télé en rejoignant', async () => {
  await tv.click('text=Nouvelle partie'); await tv.waitForSelector('#qrbox svg');
  await tel.goto(`${base}/t/${code}`); await tel.fill('#nom', 'Morgane'); await tel.click('text=Rejoindre le groupe');
  await tel.waitForSelector('text=Regardez la télé');
  for (const [i, n] of ['Karim', 'Jules', 'Sofia', 'Tom', 'Inès'].entries()) faux.push(await telephone(base, code, n, auto(i + 1)));
  await tv.waitForFunction(() => G.names.length === 6 && Tel.here().length === 6);
});

const jouer = (kind, extra = {}) => tv.evaluate(([kind, extra]) => {
  if (!G.on) { start(); clearT(); G.inv = 'alien'; Scene.setInv('alien'); Scene.wideTo = 0; Scene.side = 0; Scene.showPeople = 1; syncPeople(); }
  window.fin = null; challenge({ kind, cat: 'quiz', risky: false, lv: 1, ...extra, done: ok => { window.fin = { ok }; } }); C.go();
}, [kind, extra]);

test('quiz : la majorité décide et chacun voit son résultat', { timeout: 60000 }, async () => {
  await jouer('quiz');
  const bonne = await tv.evaluate(() => C.answer);
  assert.ok(!(await tel.content()).includes('"answer"'));
  await tel.locator('main button').nth(bonne).click();
  await tv.waitForSelector('.tally div');
  await tv.waitForSelector('#ui .good', { timeout: 8000 });
  await tel.waitForSelector('text=Bien vu !');
  assert.equal(await tv.evaluate(() => G.stats.Morgane.good), 1);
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

for (const kind of ['riddle', 'code', 'calc', 'anagram', 'quiz', 'estim', 'vrai', 'rebus', 'zoom', 'bombe', 'tele', 'qui', 'chrono', 'dilemma', 'challenge', 'mime', 'taboo', 'liste', 'memo', 'intrus', 'maze'])
  test(`${kind} va jusqu'au bout avec des téléphones`, { timeout: 90000 }, async () => {
    await jouer(kind);
    const fin = Date.now() + 80000;
    while (!(await tv.evaluate(() => window.fin))) {
      assert.ok(Date.now() < fin, `${kind} bloqué : ${await tv.locator('#ui').innerText()}`);
      await tel.evaluate(() => { const b = document.querySelector('main .stop, main .col button:not(.on)'); if (b && !document.querySelector('main button.on')) b.click(); const i = document.querySelector('main input[type=text]'); if (i && !i.dataset.f) { i.dataset.f = 1; i.value = '123'; i.form.requestSubmit(); } const g = document.querySelector('main button.go'); if (g && !i && !g.dataset.f) { g.dataset.f = 1; g.click(); } });
      await tv.evaluate(() => { if (!C) return; if (C.running && C.left > 12 && ['memo', 'intrus', 'maze', 'anagram', 'liste', 'taboo', 'mime'].includes(C.o.kind)) C.left = 3; const b = document.querySelector('#cf .main:not(:disabled), #cf .ok'); if (b && !(Tel.cur && Tel.cur.fini)) b.click(); });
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
  await tv.evaluate(() => { stopC(); G.events = []; hub(); }); await tel.waitForSelector('text=on va où');
  await tel.locator('main button').first().click(); await tv.waitForFunction(() => Scene.cb || C || UI.querySelector('.arrive'), null, { timeout: 8000 });
  await tv.evaluate(() => { Scene.cb = null; Scene.walk = 0; stopC(); G.mission = { who: 'Morgane', txt: 'Mission test', end: 99 }; hub(); });
  await tel.waitForSelector('text=Ma mission secrète');
  assert.ok(!faux.some(f => JSON.stringify(f.recus).includes('Mission test')));
});

test('un téléphone qui recharge la page retrouve sa place', async () => {
  await tel.reload(); await tel.waitForSelector('text=on va où'); await tv.waitForFunction(() => Tel.has('Morgane'));
  assert.equal(await tel.locator('#me').innerText(), 'Morgane');
});
test('à la fin, chacun voit son titre sur son téléphone', async () => {
  await tv.evaluate(() => { G.mission = null; stopC(); show('<p>transition</p>'); finish(true); });
  await tel.waitForSelector('text=Vous êtes sauvés !'); await tel.waitForSelector('text=Votre titre');
  const titre = await tel.locator('.titre strong').innerText();
  assert.ok((await tv.locator('.credits').innerText()).includes(titre));
});
test('aucune erreur de script', () => assert.deepEqual(erreurs, []));
