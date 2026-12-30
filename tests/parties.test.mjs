// Un robot joue des parties entières dans un vrai navigateur.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { construire } from '../scripts/build.mjs';

const page = new URL('../dist/index.html', import.meta.url).href;
let nav;
before(async () => { construire(); nav = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] }); });
after(() => nav?.close());

/* Exécuté dans la page : clique jusqu'à l'écran de fin. */
const robot = async({names,len,alc,skill,level,duo})=>{const W=ms=>new Promise(r=>setTimeout(r,ms));Snd.init=()=>{};Scene.go=(pl,cb)=>{Scene.oldPlace=Scene.place;Scene.place=pl;setTimeout(cb,20)};const later0=setTimeout;window.setTimeout=(f,ms)=>later0(f,Math.min(ms||0,ms/25));
 conf.names=names;conf.len=len;conf.level=level;conf.alc=alc;conf.duo=!!duo;const seq=[],evs=[];const T0=travel;travel=o=>{T0(o);seq.push(G.last)};const E0=event;event=()=>{E0();evs.push(UI.querySelector('h2').textContent)};setup();document.querySelector('#ui .main').click();const over={},kinds={};let n=0,maxC=0,bon=0,stuck=0,prev='';
 while(n++<4000){await W(100/25);const t=UI.textContent;if(/Rejouer avec/.test(t))break;
  const bd=UI.querySelector('.body');if(bd&&bd.scrollHeight>bd.clientHeight+3){const k=(UI.querySelector('h2')||UI.querySelector('h1')).textContent+(UI.querySelector('#cb')?'':' (intro)');over[k]=Math.max(over[k]||0,bd.scrollHeight-bd.clientHeight)}
  if(G){maxC=Math.max(maxC,G.caught.length);if(G.on&&(G.hearts<0||G.hearts>G.max||G.tokens<0||isNaN(G.hearts)))throw Error('etat '+JSON.stringify(G))}
  const sw=UI.querySelector('.swarm button:not(.hit)');if(sw){if(Math.random()<.7)sw.dispatchEvent(new PointerEvent('pointerdown',{cancelable:true}));await W(8);continue}if(G&&G.curse&&!MO.innerHTML&&Math.random()<.02)document.querySelector('#curse button')?.click();const root=MO.innerHTML?MO:UI;let bs=[...root.querySelectorAll('[data-a]:not(:disabled)')].filter(b=>!/Annuler|Retour|Accueil|Quitter/.test(b.textContent));
  if(C&&C.o&&!MO.innerHTML){kinds[C.o.kind]=(kinds[C.o.kind]||0)+1;const good=Math.random()<skill;
   if(good&&C.answer!==undefined&&!C.hold&&UI.querySelector('#cb')){const k=C.o.kind;
     if(k==='code'||k==='calc'){for(const d of C.answer){[...UI.querySelectorAll('.pad button')].find(x=>x.textContent===d)?.click()}[...UI.querySelectorAll('.pad button')].find(x=>x.textContent==='OK')?.click();continue}
     if(k==='intrus'){UI.querySelectorAll('.grid button')[C.answer]?.click();continue}
     if(k==='maze'){for(let q=1;q<C?.path.length;q++){const d=C.path[q]-C.path[q-1];C.key(d===1?'right':d===-1?'left':d>0?'down':'up')}continue}if(k==='bombe'){UI.querySelectorAll('.wires button')[C.answer]?.click();continue}if(k==='vrai'){UI.querySelectorAll('.opts button')[C.answer?0:1]?.click();continue}if(k==='quiz'){UI.querySelectorAll('.opts button')[C.answer]?.click();continue}}
   if(good){const y=bs.find(b=>/^(Réussi|Trouvé|Unanimes)/.test(b.textContent));if(y){y.click();continue}}}
  if(Math.random()<.93&&!MO.innerHTML)bs=bs.filter(b=>!/Bonus/.test(b.textContent));
  if(!bs.length)continue;const x=bs[Math.floor(Math.random()*bs.length)];if(/Bonus/.test(x.textContent))bon++;x.click()}
 return{fini:/Rejouer avec/.test(UI.textContent),n,win:/Sauvés/.test(UI.textContent),steps:G.log.length,total:G.total,hearts:G.hearts,maxC,bon,over,fin:G.duo&&G.duo.end,titre:UI.querySelector('h1').textContent,duels:G.duo&&G.duo.dueled,types:new Set(seq).size+'/'+seq.length,evs:evs.join('|'),ev2:evs.length}};

const PRENOMS = ['Léa', 'Karim', 'Jules', 'Sofia', 'Tom', 'Inès', 'Maxime', 'Zoé', 'Paul', 'Nora', 'Yanis', 'Alexandrine', 'Bob', 'Chloé', 'Hugo', 'Emma', 'Louis', 'Jade', 'Adam', 'Rose'];
const PARTIES = [
  { ecran: [1920, 1080], n: 8, len: 'long', alc: true, level: 'cauchemar' },
  { ecran: [1280, 720], n: 3, len: 'normal', alc: false },
  { ecran: [1366, 768], n: 20, len: 'long', alc: true, level: 'feroce' },
  { ecran: [1280, 720], n: 8, len: 'normal', alc: true, duo: true },
  { ecran: [1366, 768], n: 20, len: 'long', alc: false, duo: true, skill: 0.6 },
  { ecran: [1280, 720], n: 6, len: 'court', alc: false, duo: true, level: 'cauchemar', skill: 0.8 },
  { ecran: [390, 844], n: 6, len: 'court', alc: true, level: 'detente' },
];
for (const { ecran: [width, height], n, len, alc, level = 'normal', duo, skill = 0.95 } of PARTIES) {
  test(`partie ${duo ? 'à deux équipes ' : ''}${len}, ${n} invités, ${level}, ${width}x${height}, ${alc ? 'avec' : 'sans'} tournées`, { timeout: 120000 }, async () => {
    const p = await nav.newPage({ viewport: { width, height } });
    const erreurs = []; p.on('pageerror', e => erreurs.push(e.message));
    await p.goto(page);
    const r = await p.evaluate(robot, { names: PRENOMS.slice(0, n), len, alc, skill, level, duo });
    assert.deepEqual(erreurs, []);
    assert.ok(r.fini, `partie non terminée : ${JSON.stringify(r)}`);
    assert.ok(r.steps <= r.total * (duo ? 2 : 1)); if (duo) { assert.ok(r.fin); console.log(r.titre, JSON.stringify([r.fin, r.duels, r.over])); }
    await p.close();
  });
}

test('panne de courant : écran noir, puis retour de la lumière', async () => {
  const p = await nav.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(page);
  await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Sofia']; setup(); start(); clearT(); G.inv = 'toast'; Scene.wideTo = 0; G.step = 2; G.log = [1, 1]; G.events = [2]; G.chef = 'Léa'; G.mandat = 99; G.solo = null; G.expertAt = []; G.tributes = []; G.perso = [];
    seen.events2 = EVENTS.map((e, i) => i).filter(i => EVENTS[i][0] !== 'panne'); hub(); });
  const noir = () => p.evaluate(() => getComputedStyle(document.querySelector('#torch')).display === 'block');
  await p.waitForTimeout(1800); assert.equal(await noir(), true);
  await p.click('#ui .main'); await p.click('.path'); await p.waitForFunction(() => C); assert.equal(await noir(), true);
  await p.evaluate(() => C.end(true)); assert.equal(await noir(), false);
  await p.close();
});

test('les cœurs restants aident au combat final, sauf en cauchemar', async () => {
  const p = await nav.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(page);
  const r = await p.evaluate(() => {
    const perdre = () => C.end(false), essai = (niveau, coeurs) => {
      conf.names = ['Léa', 'Karim', 'Jules']; conf.level = niveau; setup(); start(); clearT(); G.inv = 'toast'; G.hearts = coeurs; G.step = G.total;
      bossIntro(); bossNext(); perdre(); const s = [G.boss.lose, !!G.boss.used]; bossNext(); perdre(); return [...s, G.boss.lose];
    };
    return [essai('normal', 4), essai('normal', 1), essai('cauchemar', 3)];
  });
  assert.deepEqual(r, [[0, true, 1], [1, false, 2], [1, false, 2]]);
  await p.close();
});

test('la difficulté change les cœurs, les chronos et le nombre de questions', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => ['detente', 'normal', 'cauchemar'].map(l => { conf.names = ['Léa', 'Karim', 'Jules']; conf.level = l; setup(); start(); clearT(); G.inv = 'toast'; challenge({ kind: 'quiz', cat: 'quiz', lv: 1, done() {} }); C.go(); return [G.hearts, C.time, document.querySelectorAll('#cb .pips i').length]; }));
  assert.deepEqual(r, [[5, 32, 3], [4, 23, 4], [3, 17, 4]]);
  await p.close();
});

test('chrono par question : une question ratée au temps ne termine pas le quiz', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(async () => { conf.names = ['Léa', 'Karim', 'Jules']; conf.duo = false; conf.level = 'normal'; setup(); start(); clearT(); G.inv = 'toast'; challenge({ kind: 'quiz', cat: 'quiz', lv: 2, risky: false, done() {} }); C.go(); const t = C.time; C.left = .05;
    await new Promise(r => setTimeout(r, 400)); const apres = [!!C, document.querySelectorAll('#cb .pips .k').length]; C.left = 3; document.querySelector('#cf .main').click(); return [...apres, C.left === t, C.hold]; });
  assert.deepEqual(r, [true, 1, true, false]); await p.close();
});
test('les défis physiques gardent leur durée, même en cauchemar', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules']; conf.level = 'cauchemar'; setup(); start(); clearT(); G.inv = 'toast'; let ok = true; for (let i = 0; i < 40; i++) { challenge({ kind: 'challenge', cat: 'defi', lv: 2, risky: false, done() {} }); ok = ok && CHALLENGES.some(x => x[2] === C.time && UI.textContent.includes(x[0].slice(0, 6))); } return ok; });
  assert.ok(r); await p.close();
});
test('zone rouge : annoncée une fois, puis un échec coûte deux cœurs et une réussite donne un éclat', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Tom']; conf.duo = false; conf.len = 'normal'; conf.level = 'normal'; setup(); start(); clearT(); Object.assign(G, { inv: 'toast', events: [], tributes: [], perso: [], expertAt: [], chef: 'Léa', mandat: 99, solo: null, step: 6 }); Scene.wideTo = 0;
    const o = { kind: 'quiz', cat: 'quiz', risky: false }; hub(); const l = [red(), document.querySelector('.paths') !== null]; G.step = 7; hub(); l.push(UI.textContent.includes('Fini de rire')); hub(); l.push(document.querySelector('.paths') !== null); result.c = null; result(false, o); l.push(G.hearts); result.c = null; result(true, o); l.push(G.frag, G.hearts); return l; });
  assert.deepEqual(r, [false, true, true, true, 2, 1, 2]); await p.close();
});
test('passage obligé : le dossier arrive sans choix de chemin', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Tom']; conf.duo = false; conf.len = 'normal'; conf.level = 'normal'; setup(); start(); clearT(); Object.assign(G, { inv: 'toast', events: [], tributes: [], expertAt: [], perso: [2], chef: 'Léa', mandat: 99, solo: null, step: 1 }); Scene.wideTo = 0; Scene.go = (p, cb) => cb();
    hub(); const l = [document.querySelectorAll('.path').length]; G.step = 2; hub(); return [...l, FAMILY[C.o.kind], G.perso.length, G.lastCat]; });
  assert.deepEqual(r, [2, 'perso', 0, 'perso']); await p.close();
});
test('capture : c\'est la personne qui s\'est le plus trompée', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Tom']; conf.level = 'normal'; setup(); start(); clearT(); G.inv = 'toast'; return [...Array(20)].every(() => { G.caught = []; for (const n in G.stats) G.stats[n].caught = 0; return capture({ fautes: { Karim: 1, Tom: 3 } }) === 'Tom'; }); });
  assert.ok(r); await p.close();
});
test('variété : un seul quiz classique, pas deux épreuves de la même famille à la suite', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Tom']; conf.duo = false; conf.level = 'normal'; setup(); start(); clearT(); G.inv = 'toast'; let suite = 0; const cats = ['enigme', 'defi', 'enigme', 'quiz', 'enigme'];
    for (let i = 0; i < 200; i++) { const avant = G.fam, kind = kindOf(cats[i % 5]); if (FAMILY[kind] && FAMILY[kind] === avant) suite++; G.last = kind; challenge({ kind, cat: cats[i % 5], risky: false, lv: 1, done() {} }); }
    return [suite, G.quizN]; });
  assert.deepEqual(r, [0, 1]); await p.close();
});
test('calendrier : les rendez-vous changent, sans jamais tomber le même jour', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => [2, 4, 6, 10, 16].map(n => { const vus = new Set(); let choc = 0, hors = 0; for (let i = 0; i < 300; i++) { const c = calendar(n), l = [...c.tributes, ...c.expertAt]; vus.add(l.join()); if (new Set(l).size < l.length) choc++; if (l.some(x => x < 1 || x >= n)) hors++; } return [vus.size > (n === 2 ? 0 : 3), choc, hors]; }));
  for (const x of r) assert.deepEqual(x, [true, 0, 0]); await p.close();
});

test('bonus : trois éclats pour un bonus, et la réserve est limitée', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules']; conf.level = 'normal'; setup(); start(); clearT(); const l = []; for (let i = 0; i < 7; i++) { gain(); l.push(G.tokens + '/' + G.frag); } return l; });
  assert.deepEqual(r, ['0/1', '0/2', '1/0', '1/0', '1/0', '1/0', '1/0']);
  await p.close();
});

test('tournée à l\'oral : le total est pour le groupe, avec une limite par personne', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Tom', 'Inès', 'Zoé']; conf.level = 'normal'; conf.alc = true; setup(); start(); clearT(); G.inv = 'toast'; G.events = []; G.expertAt = []; G.tributes = []; G.perso = []; G.chef = 'Léa'; G.mandat = 99; G.solo = null; tribute();
    const b = t => [...document.querySelectorAll('#ui button')].find(x => x.textContent.trim().startsWith(t)); const avant = b("C'est bu").disabled; b('Léa').click(); b('Léa').click(); b('Tom').click(); const pret = !b("C'est bu").disabled; b("C'est bu").click();
    return { avant, pret, bus: G.names.map(n => G.stats[n].drinks), reste: room('Léa'), quota: quota() }; });
  assert.deepEqual(r, { avant: true, pret: true, bus: [2, 0, 0, 1, 0, 0], reste: 1, quota: 3 });
  await p.close();
});

test('réponses écrites : les fautes passent, les mauvaises réponses non', async () => {
  const p = await nav.newPage(); await p.goto(page);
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
  const p = await nav.newPage(); await p.goto(page);
  await p.click('#bp'); await p.locator('#vol').fill('40'); await p.locator('#vol').dispatchEvent('change'); await p.click('text=Voix du présentateur'); await p.click('text=Fermer'); await p.click('#bm');
  await p.reload();
  assert.deepEqual(await p.evaluate(() => [Snd.muted, Snd.voice, Snd.vol]), [true, false, 0.4]);
  await p.close();
});


test('bombe et labyrinthe corsés : solvables, et vraiment plus durs', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => { conf.names = ['A', 'B', 'C', 'D']; conf.duo = false; const o = {}; for (const lv of ['detente', 'normal']) { conf.level = lv; setup(); start(); clearT(); let menteurs = 0, long = 0; for (let i = 0; i < 150; i++) { const c = { lv: level().lv[1], o: {} }; KIND.bombe(c); if (c.faux) menteurs++; const m = { lv: level().lv[1], o: {} }; KIND.maze(m); if (m.path.length > 26) long++; } o[lv] = [menteurs, long === 150]; } return o; });
  assert.deepEqual([r.detente[0], r.normal], [0, [150, true]]);
  await p.close();
});

test('écran de fin : tout tient, et la star a sa propre case', async () => {
  for (const [w, h] of [[1280, 720], [1920, 1080]]) for (const [duo, win, n] of [[true, false, 12], [true, true, 12], [false, false, 20], [false, true, 4]]) {
    const p = await nav.newPage({ viewport: { width: w, height: h } }); await p.goto(page);
    const r = await p.evaluate(([duo, win, n]) => { conf.names = Array.from({ length: n }, (_, i) => 'Maximilien' + i); conf.duo = duo; setup(); start(); clearT(); G.inv = 'raclette'; for (const x of roster()) G.stats[x] = { good: 3, drinks: 1, caught: 1, picked: 2, chef: 1, solo: 1 }; if (G.duo) { G.duo.teams[0].out = true; G.duo.teams[1].out = !win; } G.names = roster(); finish(win); const b = UI.querySelector('.body'); return [b.scrollHeight - b.clientHeight < 3, UI.querySelectorAll('.recap > div').length, UI.querySelectorAll('.credits > div').length]; }, [duo, win, n]);
    assert.deepEqual(r, [true, duo ? 3 : 2, n], `${w} duo=${duo} victoire=${win}`); await p.close();
  }
});
