// Un robot joue des parties entières dans un vrai navigateur.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { construire } from '../scripts/build.mjs';

const page = new URL('../dist/index.html', import.meta.url).href;
let nav;
before(async () => { construire(); nav = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] }); });
after(() => nav?.close());

const lire = f => readFileSync(new URL(f, import.meta.url), 'utf8');
/* une page sans serveur, avec un faux téléphone par prénom de conf.names */
const ouvrir = async (options) => {
  const p = await nav.newPage(options); await p.goto(page);
  await p.evaluate(() => { Tel.dispo = true; Tel.push = () => {}; const s = setup; setup = () => { Tel.players = conf.names.map((n, id) => ({ id, name: n, nom: n, la: true })); s(); }; });
  return p;
};

const PARTIES = [
  { ecran: [1920, 1080], n: 8, len: 'long', alc: true, level: 'cauchemar' },
  { ecran: [1280, 720], n: 3, len: 'normal' },
  { ecran: [1366, 768], n: 12, len: 'long', alc: true, level: 'feroce' },
  { ecran: [1280, 720], n: 8, len: 'normal', alc: true, duo: true },
  { ecran: [1366, 768], n: 12, len: 'long', duo: true },
  { ecran: [1280, 720], n: 6, len: 'court', duo: true, level: 'cauchemar' },
  { ecran: [1280, 720], n: 6, len: 'court', alc: true, level: 'detente' },
  { ecran: [1280, 720], n: 8, len: 'normal', alc: true, amis: true },
  { ecran: [1280, 720], n: 9, len: 'normal', duo: true, amis: true },
  { ecran: [1280, 720], n: 3, len: 'normal', amis: true },
  { ecran: [1280, 720], n: 16, len: 'long', amis: true, chaos: true, pieges: true },
  { ecran: [1280, 720], n: 8, len: 'normal', br: true },
  { ecran: [1280, 720], n: 4, len: 'normal', br: true },
  { ecran: [1280, 720], n: 20, len: 'court', br: true, alc: true },
  { ecran: [1280, 720], n: 12, len: 'long', br: true, chaos: true, pieges: true },
  { ecran: [1280, 720], n: 10, len: 'normal', alc: true, chaos: true },
  { ecran: [1280, 720], n: 10, len: 'normal', duo: true, chaos: true },
  { ecran: [1280, 720], n: 10, len: 'normal', alc: true, pieges: true },
  { ecran: [1280, 720], n: 10, len: 'normal', duo: true, pieges: true },
];
for (const { ecran: [width, height], n, len, alc, level = 'normal', duo, chaos, pieges, amis, br } of PARTIES) {
  test(`cinq parties ${duo ? 'à deux équipes ' : ''}${len}, ${n} invités, ${level}, ${width}x${height}, ${alc ? 'avec' : 'sans'} tournées${br ? ', Battle Royale' : ''}${amis ? ', entre amis' : ''}${chaos ? ', avec des pannes' : ''}${pieges ? ', avec des réponses piégées' : ''}`, { timeout: 240000 }, async () => {
    const p = await (await nav.newContext({ viewport: { width, height } })).newPage(), erreurs = []; p.on('pageerror', e => erreurs.push(e.message));
    await p.addInitScript(lire('./simulateur.js').split('/* Exécuté')[0]); await p.goto(page); await p.evaluate(lire('./simulateur.js').split('faux téléphones, à une vitesse humaine. */')[1]);
    const r = await p.evaluate(c => jouerParties(c), { games: 5, n, len, level, alc, duo, chaos, pieges, amis, br });
    assert.deepEqual(erreurs, []);
    for (const x of r) { assert.ok(x.fini, `partie bloquée : ${x.bloque}`); assert.equal(x.etat, ''); }
    assert.deepEqual(Object.assign({}, ...r.map(x => x.over)), {}, 'écrans coupés');
    await p.close();
  });
}

test('sans serveur, l\'accueil explique comment lancer le jeu et ne propose pas de partie', async () => {
  const p = await nav.newPage(); await p.goto(page); await p.waitForSelector('text=Lancer-le-jeu');
  assert.equal(await p.locator('text=Nouvelle partie').count(), 0); assert.equal(await p.locator('text=Reprendre').count(), 0); await p.close();
});

test('téléphone perdu : le jeu attend si la suite en dépend, puis repart tout seul', async () => {
  const p = await ouvrir({ viewport: { width: 1280, height: 720 } });
  const la = (n, v) => p.evaluate(([n, v]) => { Tel.players.find(x => x.name === n).la = v; }, [n, v]);
  const A = await p.evaluate(() => { Perdu.DELAI = 200; conf.hote = 'Inès'; conf.names = ['Léa', 'Karim', 'Jules', 'Sofia', 'Tom', 'Inès']; conf.duo = false; setup(); start(); clearT(); G.inv = 'toast'; challenge({ kind: 'mime', cat: 'defi', lv: 1, risky: false, done() {} }); C.go(); return C.T[0]; });
  const autre = ['Léa', 'Karim'].find(n => n !== A); await la(autre, false); await p.waitForTimeout(1200); assert.equal(await p.locator('#perdu').count(), 0, 'un spectateur absent ne bloque rien');
  await la(autre, true); await la(A, false); await p.waitForSelector('#perdu'); assert.ok(await p.evaluate(() => C.paused)); assert.match(await p.locator('#perdu').textContent(), new RegExp(A));
  await la(A, true); await p.waitForSelector('#perdu', { state: 'detached' }); assert.equal(await p.evaluate(() => C.paused), false);
  await la(A, false); await p.click('text=Choisir quelqu\'un d\'autre'); assert.notEqual(await p.evaluate(() => C.T[0]), A); assert.equal(await p.evaluate(() => C.o.kind), 'mime');
  await p.close();
});


test('hôte perdu : le jeu l\'attend, ou continue à la souris', async () => {
  const p = await ouvrir({ viewport: { width: 1280, height: 720 } });
  await p.evaluate(() => { Perdu.DELAI = 200; conf.names = ['Léa', 'Karim', 'Jules', 'Sofia']; conf.duo = false; conf.auto = false; conf.hote = 'Karim'; setup(); start(); clearT(); show('<p>pause</p>'); Tel.players[1].la = false; });
  assert.equal(await p.evaluate(() => Tel.remote()), 'Karim'); await p.waitForSelector('#perdu'); await p.click('text=Continuer à la souris'); await p.waitForTimeout(1200); assert.equal(await p.locator('#perdu').count(), 0);
  await p.close();
});

test('les cœurs restants aident au combat final, en Détente seulement', async () => {
  const p = await ouvrir({ viewport: { width: 1280, height: 720 } });
  const r = await p.evaluate(() => {
    const perdre = () => C.end(false), essai = (niveau, coeurs) => {
      conf.names = ['Léa', 'Karim', 'Jules']; conf.level = niveau; setup(); start(); clearT(); G.inv = 'toast'; G.hearts = coeurs; G.step = G.total;
      bossIntro(); bossNext(); perdre(); const s = [G.boss.lose, !!G.boss.used]; bossNext(); perdre(); return [...s, G.boss.lose];
    };
    return [essai('detente', 3), essai('detente', 1), essai('normal', 3)];
  });
  assert.deepEqual(r, [[0, true, 1], [1, false, 2], [1, false, 2]]);
  await p.close();
});

test('la difficulté change les cœurs, les chronos et le nombre de questions', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => ['detente', 'normal', 'cauchemar'].map(l => { conf.names = ['Léa', 'Karim', 'Jules']; conf.level = l; setup(); start(); clearT(); G.inv = 'toast'; challenge({ kind: 'quiz', cat: 'quiz', lv: 1, done() {} }); C.go(); return [G.hearts, C.time, document.querySelectorAll('#cb .pips i').length]; }));
  assert.deepEqual(r, [[4, 21, 3], [3, 15, 4], [2, 11, 4]]);
  await p.close();
});

test('chrono par question : une question ratée au temps ne termine pas le quiz', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(async () => { conf.names = ['Léa', 'Karim', 'Jules']; conf.duo = false; conf.level = 'normal'; setup(); start(); clearT(); G.inv = 'toast'; challenge({ kind: 'quiz', cat: 'quiz', lv: 2, risky: false, done() {} }); C.go(); const t = C.time; C.left = .05;
    await new Promise(r => setTimeout(r, 400)); const apres = [!!C, document.querySelectorAll('#cb .pips .k').length]; C.left = 3; document.querySelector('#cf .main').click(); return [...apres, C.left === t, C.hold]; });
  assert.deepEqual(r, [true, 1, true, false]); await p.close();
});
test('les défis physiques gardent leur durée, même en cauchemar', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules']; conf.level = 'cauchemar'; setup(); start(); clearT(); G.inv = 'toast'; let ok = true; for (let i = 0; i < 40; i++) { challenge({ kind: 'challenge', cat: 'defi', lv: 2, risky: false, done() {} }); ok = ok && CHALLENGES.some(x => x[2] === C.time && UI.textContent.includes(x[0].slice(0, 6))); } return ok; });
  assert.ok(r); await p.close();
});
test('passage obligé : le dossier arrive sans choix de chemin', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Tom']; conf.duo = false; conf.len = 'normal'; conf.level = 'normal'; setup(); start(); clearT(); Object.assign(G, { inv: 'toast', events: [], tributes: [], expertAt: [], perso: [2], soloAt: [], jokAt: [], step: 1, gal: 1 }); Scene.wideTo = 0; Scene.go = (p, cb) => cb();
    hub(); const l = [document.querySelectorAll('.path').length]; G.step = 2; hub(); return [...l, C.o.kind in KINDS.perso, G.perso.length, G.lastCat]; });
  assert.deepEqual(r, [2, true, 0, 'perso']); await p.close();
});
test('procès à trois, avec une personne en prison : chacun garde quelqu\'un à désigner', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Tom']; conf.duo = false; setup(); start(); clearT(); G.inv = 'toast'; G.caught = ['Tom']; challenge({ kind: 'proces', cat: 'perso', risky: false, lv: 1, done() {} }); C.go(); const o = [];
    for (let i = 0; i < 2; i++) { const l = Tel.cur.options.map(x => x.v); o.push(Math.min(...['Léa', 'Karim', 'Tom'].map(n => l.filter(v => v !== n).length))); Tel.cur.done(null, { Karim: l[0], Tom: l[0] }); C.timeout(); C.timeout(); const b = document.querySelector('#cf .main'); b && b.click(); } return o; });
  assert.ok(r.every(n => n > 0), r.join()); await p.close();
});
test('prison : ni défi ni attaque, mais les questions restent ouvertes, et pas de prison à deux équipes', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { const N = ['Léa', 'Karim', 'Jules', 'Tom']; Tel.dispo = true; Tel.room = { code: 'ABCD', cle: 'x' }; Tel.api = () => 'data:,'; Tel.players = N.map((x, i) => ({ id: i, name: x, nom: x, la: true })); conf.names = N; conf.hote = 'Léa'; conf.duo = false; conf.level = 'normal'; setup(); start(); clearT(); G.inv = 'toast'; G.caught = ['Tom']; const o = { vus: [], questions: [], designe: 0 };
    const lancer = kind => { Tel.idle(); challenge({ kind, cat: 'x', risky: true, lv: 2, done() {} }); C.go(); };
    for (const k of ['mime', 'taboo', 'tele', 'indice', 'dessin']) for (let i = 0; i < 6; i++) { lancer(k); if (Tel.voters().includes('Tom') || Object.keys(Tel.cur?.prive || {}).includes('Tom')) o.vus.push(k); }
    for (let i = 0; i < 80; i++) { lancer('challenge'); if (C.T.includes('Tom')) o.designe++; }
    o.vote = Tel.voters().includes('Tom'); for (const k of ['quiz', 'riddle', 'vrai', 'code']) { lancer(k); if (Tel.voters().includes('Tom')) o.questions.push(k); }
    stopC(); Tel.idle(); swarm(); o.attaque = Tel.voters().includes('Tom') || [...document.querySelectorAll('.swarm span')].some(s => s.textContent === 'Tom');
    G.caught = []; o.seul = canCatch(); G.duo = {}; o.duo = canCatch(); G.duo = null; return o; });
  assert.deepEqual(r, { vus: [], questions: ['quiz', 'riddle', 'vrai', 'code'], designe: 0, vote: true, attaque: false, seul: true, duo: false }); await p.close();
});
test('coffre : un seul code possible, cinq indices, et un essai raté aide', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Tom']; conf.duo = false; conf.level = 'normal'; setup(); start(); clearT(); G.inv = 'toast'; const tous = [...Array(1000)].map((_, i) => String(i).padStart(3, '0')).filter(s => new Set(s).size === 3), fb = (g, s) => [0, 1, 2].map(i => g[i] === s[i] ? 'g' : s.includes(g[i]) ? 'o' : '').sort().join('');
    let mauvais = 0; const lire = () => { const d = document.createElement('div'); d.innerHTML = C.view(); const v = [...d.querySelectorAll('.clue span')].map(x => 'g'.repeat(x.querySelectorAll('em.g').length) + 'o'.repeat(x.querySelectorAll('em.o').length)); return [...d.querySelectorAll('.clue b')].map((b, i) => [b.textContent, v[i]]); };
    for (let t = 0; t < 150; t++) { challenge({ kind: 'code', cat: 'enigme', risky: false, lv: 1 + t % 2, done() {} }); const l = lire(), ok = tous.filter(s => l.every(([g, v]) => fb(g, s) === v)); if (l.length !== 5 || ok.length !== 1 || ok[0] !== C.answer) mauvais++; C.go(); C.submit(tous.find(x => x !== C.answer && !l.some(y => y[0] === x))); if (lire().length !== 6) mauvais++; }
    return mauvais; });
  assert.equal(r, 0); await p.close();
});
test('exemples : chaque épreuve et chaque défi en a un, sans dévoiler une vraie réponse', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { const ecrit = norm(Object.values(EXEMPLES).map(String).join(' ')), mots = [...WORDS.map(x => x[1]), ...MIMES.map(x => x[1])].map(norm).filter(m => m.length > 3);
    return [Object.keys(KIND).filter(k => !EXEMPLES[k] && !['challenge', 'solo', 'rescue'].includes(k)), [...CHALLENGES, ...SOLOS].map(x => x[0]).filter(t => !EX_DEFIS[t]), mots.filter(m => new RegExp('\\b' + m.replace(/[^a-z0-9 ]/g, '.') + '\\b').test(ecrit))]; });
  assert.deepEqual(r, [[], [], []]); await p.close();
});
test('capture : c\'est la personne qui s\'est le plus trompée', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Tom']; conf.level = 'normal'; setup(); start(); clearT(); G.inv = 'toast'; return [...Array(20)].every(() => { G.caught = []; for (const n in G.stats) G.stats[n].caught = 0; return capture({ fautes: { Karim: 1, Tom: 3 } }) === 'Tom'; }); });
  assert.ok(r); await p.close();
});
test('variété : un seul quiz classique, pas deux épreuves de la même famille à la suite', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Tom']; conf.duo = false; conf.level = 'normal'; setup(); start(); clearT(); G.inv = 'toast'; let suite = 0; const cats = ['enigme', 'defi', 'enigme', 'quiz', 'enigme'];
    for (let i = 0; i < 200; i++) { const avant = G.fam, kind = kindOf(cats[i % 5]); if (FAMILY[kind] && FAMILY[kind] === avant) suite++; G.last = kind; challenge({ kind, cat: cats[i % 5], risky: false, lv: 1, done() {} }); }
    return [suite, G.quizN]; });
  assert.deepEqual(r, [0, 1]); await p.close();
});
test('calendrier : les rendez-vous changent, sans jamais tomber le même jour', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => [6, 10, 16].map(n => { const vus = new Set(); let choc = 0, hors = 0; for (let i = 0; i < 300; i++) { const c = calendar(n), l = [...c.tributes, ...c.expertAt, ...c.soloAt]; vus.add(l.join()); if (new Set(l).size < l.length) choc++; if (l.some(x => x < 1 || x >= n)) hors++; } return [vus.size > 3, choc, hors]; }));
  for (const x of r) assert.deepEqual(x, [true, 0, 0]); await p.close();
});

test('joker : un seul en réserve, gagné sur les chemins qui l\'annoncent, jamais quand on en a déjà un', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules']; conf.level = 'normal'; conf.len = 'normal'; conf.duo = false; setup(); start(); clearT(); Object.assign(G, { inv: 'toast', events: [], tributes: [], perso: [], expertAt: [], soloAt: [], jokAt: [1, 5], hearts: 2 });
    const l = []; for (const [step, tokens] of [[0, 0], [1, 0], [2, 0], [5, 1], [6, 0]]) { G.step = step; G.tokens = tokens; G.next = null; hub(); l.push(G.next.opts.filter(o => o.j).length); }
    G.tokens = 0; for (let i = 0; i < 4; i++) { gain(); l.push(G.tokens + '/' + G.hearts); }
    result.c = null; G.tokens = 0; result(true, { risky: true, cat: 'quiz' }); l.push(G.tokens); result.c = null; result(true, { risky: true, j: 1, cat: 'quiz' }); l.push(G.tokens); return l; });
  assert.deepEqual(r, [0, 1, 0, 0, 1, '1/2', '1/3', '1/3', '1/3', 0, 1]);
  await p.close();
});

test('tournée : le total est pour le groupe, avec une limite par personne', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Tom', 'Inès', 'Zoé']; conf.level = 'normal'; conf.alc = true; setup(); start(); clearT(); G.inv = 'toast'; tribute();
    ['Léa', 'Karim', 'Jules', 'Tom', 'Inès', 'Zoé'].forEach((n, i) => Tel.recv({ id: i, k: Tel.cur.key, v: { 0: 2, 3: 1 }[i] || 0 })); UI.querySelector('.main').click();
    return { bus: G.names.map(n => G.stats[n].drinks), reste: room('Léa'), quota: quota() }; });
  assert.deepEqual(r, { bus: [2, 0, 0, 1, 0, 0], reste: 1, quota: 3 });
  await p.close();
});

test('réponses écrites : les fautes passent, les mauvaises réponses non', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => ({
    oui: [['un secre', 'Un secret'], ['harry poter', 'Harry Potter'], ['ET', 'E.T.'], ['roi lion', 'Le Roi lion'], ['ca', 'Ça'], ['remede de cheval', 'Un remède de cheval'], ['une boite de conserves', 'Une boîte de conserve']].filter(([v, a]) => !written(v, a)).map(String),
    non: [['lion', 'Le Roi lion'], ['une carte', 'Un secret'], ['cheval', 'Un remède de cheval'], ['', 'Titanic'], ['oeuf', 'Un œuf dur']].filter(([v, a]) => written(v, a)).map(String),
    enigmes: RIDDLES.filter(x => ACCEPT[x[2]] !== false && !written((ACCEPT[x[2]] || [x[2]])[0], x[2], .6, ACCEPT[x[2]])).map(x => x[2]),
    nombres: written('48', 'Le 47e jour', .6, ACCEPT['Le 47e jour']),
    rebus: REBUS.filter(x => !written(x[1], x[1])).map(x => x[1]), mimes: MIMES.filter(x => !written(x[1], x[1], .5)).map(x => x[1]) }));
  assert.deepEqual(r, { oui: [], non: [], enigmes: [], nombres: false, rebus: [], mimes: [] });
  await p.close();
});

test('le son coupé et le volume survivent au rechargement', async () => {
  const p = await ouvrir();
  await p.click('#bp'); await p.click('text=Son et options'); await p.locator('#vol').fill('40'); await p.locator('#vol').dispatchEvent('change'); await p.click('text=Voix du présentateur'); await p.click('text=Retour au menu'); await p.click('text=Fermer'); await p.click('#bm');
  await p.reload();
  assert.deepEqual(await p.evaluate(() => [Snd.muted, Snd.voice, Snd.vol]), [true, false, 0.4]);
  await p.close();
});


test('bombe et labyrinthe corsés : solvables, et vraiment plus durs', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { conf.names = ['A', 'B', 'C', 'D']; conf.duo = false; const o = {}; for (const lv of ['detente', 'normal']) { conf.level = lv; setup(); start(); clearT(); let menteurs = 0, long = 0; for (let i = 0; i < 150; i++) { const c = { lv: level().lv[1], o: {} }; KIND.bombe(c); if (c.faux) menteurs++; const m = { lv: level().lv[1], o: {} }; KIND.maze(m); if (m.path.length > 26) long++; } o[lv] = [menteurs, long === 150]; } return o; });
  assert.deepEqual([r.detente[0], r.normal], [0, [150, true]]);
  await p.close();
});

test('écran de fin : tout tient, et la star a sa propre case', async () => {
  for (const [w, h] of [[1280, 720], [1920, 1080]]) for (const [duo, win, n] of [[true, false, 12], [true, true, 12], [false, false, 20], [false, true, 4]]) {
    const p = await ouvrir({ viewport: { width: w, height: h } });
    const r = await p.evaluate(([duo, win, n]) => { conf.names = Array.from({ length: n }, (_, i) => 'Maximilien' + i); conf.duo = duo; setup(); start(); clearT(); G.inv = 'raclette'; for (const x of roster()) G.stats[x] = { good: 3, drinks: 1, caught: 1, picked: 2, chef: 1, solo: 1 }; if (G.duo) { G.duo.teams[0].out = true; G.duo.teams[1].out = !win; } G.names = roster(); finish(win); const b = UI.querySelector('.body'); return [b.scrollHeight - b.clientHeight < 3, UI.querySelectorAll('.recap > div').length, UI.querySelectorAll('.credits > div').length]; }, [duo, win, n]);
    assert.deepEqual(r, [true, duo ? 3 : 2, n], `${w} duo=${duo} victoire=${win}`); await p.close();
  }
});

test('avatars : chaque option se dessine, et chaque prénom a un personnage stable', async () => {
  const p = await ouvrir();
  const r = await p.evaluate(() => { const q = document.createElement('canvas'); q.width = q.height = 120; const base = Avatar.lire('0'.repeat(Avatar.N)), neutre = { ...base, cheveux: 1 }, pareils = [];
    for (const [k, , l] of Avatar.CATS) { const vus = new Set(); l.forEach((x, i) => { Avatar.vignette(q, { ...neutre, [k]: i }, { ink: '#000', entier: true }); vus.add(q.toDataURL()); }); if (vus.size !== l.length) pareils.push(k); }
    const v = Avatar.graine('Léa'); return { pareils, stable: v === Avatar.graine('Léa') && v !== Avatar.graine('Tom'), code: Avatar.valide(v) && Avatar.ecrire(Avatar.lire(v)) === v, faux: Avatar.valide('zz') || Avatar.valide('<'.repeat(16)) }; });
  assert.deepEqual(r, { pareils: [], stable: true, code: true, faux: false }); await p.close();
});
