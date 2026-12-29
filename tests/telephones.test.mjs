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
  await tel.waitForSelector('text=Votre spécialité ?'); await tel.click('text=Les volcans'); await tv.waitForFunction(() => G.spec.Morgane === 'Les volcans');
  for (const [i, n] of ['Karim', 'Jules', 'Sofia', 'Tom', 'Inès'].entries()) faux.push(await telephone(base, code, n, auto(i + 1)));
  await tv.waitForFunction(() => G.names.length === 6 && Tel.here().length === 6);
});

const jouer = (kind, extra = {}) => tv.evaluate(([kind, extra]) => {
  if (!G.on) { start(); clearT(); G.inv = 'alien'; Scene.setInv('alien'); Scene.wideTo = 0; Scene.side = 0; Scene.showPeople = 1; G.chef = 'Morgane'; G.mandat = 99; G.solo = null; G.expertAt = []; syncPeople(); }
  window.fin = null; challenge({ kind, cat: 'quiz', risky: false, lv: 1, seul: kind === 'solo' ? ['Karim'] : undefined, ...extra, done: ok => { window.fin = { ok }; } }); C.go();
}, [kind, extra]);

test('quiz : la majorité décide et chacun voit son résultat', { timeout: 60000 }, async () => {
  await jouer('quiz');
  const bonne = await tv.evaluate(() => C.answer);
  assert.ok(!(await tel.content()).includes('"answer"'));
  await tel.waitForFunction(() => document.querySelectorAll('main .col button').length === 4); await tel.locator('main .col button').nth(bonne).click();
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

const boutons = () => tel.locator('.cmds button').allInnerTexts();
test('élection : chacun vote, sauf pour soi, et le chef reçoit la télécommande', { timeout: 40000 }, async () => {
  await tv.evaluate(() => { stopC(); clearT(); G.chef = null; G.chefs = []; G.events = []; G.step = 0; hub(); });
  await tel.waitForSelector('text=Qui voulez-vous comme chef ?');
  assert.ok(!(await tel.locator('main').innerText()).includes('Morgane'), 'on ne vote pas pour soi');
  assert.ok(faux[0].recus.at(-1).o.some(o => o.v === 'Morgane'));
  await tv.evaluate(() => { Tel.ans = Object.fromEntries(Tel.voters().map(n => [n, n === 'Morgane' ? 'Karim' : 'Morgane'])); Tel.decide(); });
  await tv.waitForSelector('.star canvas'); assert.equal(await tv.evaluate(() => G.chef), 'Morgane');
  await tel.waitForSelector('text=Vous êtes chef du groupe'); await tel.waitForSelector('.cmds >> text=En route');
  assert.ok(!faux[0].recus.at(-1).extra.cmd, 'les autres n\'ont pas la télécommande');
});
test('la télécommande fait avancer le jeu, celle des autres est ignorée', { timeout: 40000 }, async () => {
  await faux[0].envoyer('cmd', 'En route'); await new Promise(r => setTimeout(r, 300));
  assert.ok(await tv.locator('.star').count(), 'un autre joueur a pu commander');
  await tel.click('.cmds >> text=En route'); await tv.waitForSelector('.paths');
});
test('épreuve du chef : une seule personne répond', { timeout: 60000 }, async () => {
  await tv.evaluate(() => { clearT(); Tel.idle(); G.solo = 0; hub(); });
  await tel.click('.cmds >> text=J\'y vais');
  await tv.evaluate(() => { stopC(); challenge({ kind: 'quiz', cat: 'quiz', lv: 1, seul: ['Morgane'], solo: 1, titre: 'Morgane en solo', done: ok => { window.fin = { ok }; } }); window.fin = null; });
  await tel.click('.cmds >> text=Lancer le chrono'); await tv.waitForSelector('#cb .opts');
  await new Promise(r => setTimeout(r, 400));
  assert.match(faux[0].recus.at(-1).s, /Morgane/); assert.equal(faux[0].recus.at(-1).t, 'info');
  assert.deepEqual(await tv.evaluate(() => Tel.voters()), ['Morgane']);
  for (let k = 0; k < 2; k++) { const b = await tv.evaluate(() => C.answer); await tel.locator('main .col button').nth(b).click(); await tel.click(k ? '.cmds >> text=Voir le résultat' : '.cmds >> text=Question suivante', { timeout: 8000 }); }
  await tv.waitForFunction(() => window.fin && window.fin.ok);
});
test('expert : la spécialité annoncée est prise en compte, avec l\'avis du groupe', { timeout: 60000 }, async () => {
  await tv.evaluate(() => { stopC(); clearT(); const r = Math.random; Math.random = () => 0.1; G.experts = []; G.themes = []; G.spec = { Morgane: 'Les volcans' }; expert(); Math.random = r; });
  await tv.waitForSelector('text=Les volcans'); await tel.click('.cmds >> text=Passer l\'examen'); await tel.click('.cmds >> text=Lancer le chrono');
  await tel.click('.cmds >> text=Demander l\'avis du groupe');
  await tv.waitForFunction(() => C && C.hold === false && document.querySelector('#cb .tally'), null, { timeout: 12000 });
  await tel.waitForSelector('main .col button'); assert.deepEqual(await tv.evaluate(() => Tel.voters()), ['Morgane']);
  await tv.evaluate(() => stopC());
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

for (const kind of ['riddle', 'code', 'calc', 'anagram', 'quiz', 'estim', 'vrai', 'rebus', 'zoom', 'bombe', 'tele', 'qui', 'chrono', 'dilemma', 'challenge', 'solo', 'mime', 'taboo', 'liste', 'memo', 'intrus', 'maze'])
  test(`${kind} va jusqu'au bout avec des téléphones`, { timeout: 90000 }, async () => {
    await jouer(kind);
    const fin = Date.now() + 80000;
    while (!(await tv.evaluate(() => window.fin))) {
      assert.ok(Date.now() < fin, `${kind} bloqué : ${await tv.locator('#ui').innerText()}`);
      await tel.evaluate(() => { const b = document.querySelector('main .stop, main .col button:not(.on)'); if (b && !document.querySelector('main button.on')) b.click(); const i = document.querySelector('main input[type=text]'); if (i && !i.dataset.f) { i.dataset.f = 1; i.value = '123'; i.form.requestSubmit(); } const g = document.querySelector('main .col button.go, main form button.go, main .z > button.go'); if (g && !i && !g.dataset.f) { g.dataset.f = 1; g.click(); } });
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
  await tv.evaluate(() => { stopC(); G.events = []; G.chef = 'Morgane'; G.mandat = 99; G.solo = null; G.expertAt = []; hub(); }); await tel.waitForSelector('text=on va où');
  await tel.locator('main .col button').first().click(); await tv.waitForFunction(() => Scene.cb || C || UI.querySelector('.arrive'), null, { timeout: 8000 });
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
for (const [n, nom] of [[6, 'court'], [10, 'normal']])
  test(`une partie de ${n} étapes se joue sans toucher à l'ordinateur`, { timeout: 280000 }, async () => {
    const ecran = await nav.newPage({ viewport: { width: 1280, height: 720 } }); ecran.on('pageerror', e => erreurs.push('partie : ' + e.message));
    await ecran.goto(base); await ecran.waitForFunction(() => Tel.room); const salle = await ecran.evaluate(() => Tel.room.code);
    await ecran.evaluate(nom => { conf.names = []; conf.len = nom; conf.level = 'detente'; const s = setTimeout; window.setTimeout = (f, ms) => s(f, Math.min(ms || 0, 40 + (ms || 0) / 12)); Scene.go = (p, cb) => { Scene.place = p; s(cb, 30); };
      window.suivi = { chefs: new Set(), roles: [] }; const e = expert; expert = () => { suivi.roles.push('expert'); e(); }; const so = solo; solo = () => { suivi.roles.push('solo'); so(); }; setup(); }, nom);
    const joueurs = []; let commandes = 0;
    /* chaque joueur répond ; celui qui a la télécommande appuie sur ses boutons */
    const jouer = i => (m, rep) => {
      if (m.t === 'choix' && m.o.length) setTimeout(() => rep(m.o[Math.floor(Math.random() * m.o.length)].v), 90 + i * 25);
      else if (m.t === 'texte') setTimeout(() => rep(m.num ? String(100 + Math.floor(Math.random() * 3)) : ['B4', 'réponse', 'C7'][i % 3]), 90 + i * 25);
      else if (m.t === 'nombre') setTimeout(() => rep((m.min + m.max) / 2), 90 + i * 25);
      else if (m.t === 'stop') setTimeout(() => rep(8000), 90 + i * 25);
      else if (m.t === 'carte' && m.b) setTimeout(() => rep(m.b[0]), 200 + i * 25);
    };
    for (const [i, x] of ['Ana', 'Bob', 'Cléo', 'Dan', 'Eve'].entries()) joueurs.push(await telephone(base, salle, x, jouer(i)));
    const limite = Date.now() + 260000; let fini = false;
    while (!fini) {
      assert.ok(Date.now() < limite, 'partie bloquée : ' + await ecran.locator('#ui').innerText());
      for (const j of joueurs) { const cmd = j.recus.at(-1)?.extra?.cmd; if (!cmd) continue;
        const l = cmd.map(c => c.t).filter(t => !/Retour|Accueil|Quitter|Annuler|Pause|Rejouer|Pris !|Bonus|Passer \(|Moins|Plus|Finalement/.test(t)); if (!l.length) continue;
        commandes++; await j.envoyer('cmd', l[Math.floor(Math.random() * l.length)]); }
      fini = await ecran.evaluate(() => { if (G.chef) suivi.chefs.add(G.chef); if (C && C.running && !C.hold && C.left > 6) C.left -= 5; return !!G.fin; });
      await new Promise(r => setTimeout(r, 130));
    }
    const s = await ecran.evaluate(() => ({ etapes: G.log.length, total: G.total, chefs: suivi.chefs.size, roles: suivi.roles, titres: Object.keys(G.fin.titles).length }));
    console.log(nom, JSON.stringify(s), commandes, 'commandes'); assert.equal(s.titres, 5); if (s.etapes === s.total) assert.equal(s.roles.filter(r => r === 'expert').length, n === 6 ? 1 : 2); if (s.etapes === s.total) assert.ok(s.chefs >= 2, 'un seul chef sur toute la partie');
    joueurs.forEach(j => j.fermer()); await ecran.close();
  });
test('aucune erreur de script', () => assert.deepEqual(erreurs, []));
