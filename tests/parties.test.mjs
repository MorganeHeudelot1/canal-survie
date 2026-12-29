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
const robot = async({names,len,alc,skill,level})=>{const W=ms=>new Promise(r=>setTimeout(r,ms));Snd.init=()=>{};Scene.go=(pl,cb)=>{Scene.oldPlace=Scene.place;Scene.place=pl;setTimeout(cb,20)};const later0=setTimeout;window.setTimeout=(f,ms)=>later0(f,Math.min(ms||0,ms/25));
 conf.names=names;conf.len=len;conf.level=level;conf.alc=alc;const seq=[],evs=[];const T0=travel;travel=o=>{T0(o);seq.push(G.last)};const E0=event;event=()=>{E0();evs.push(UI.querySelector('h2').textContent)};setup();document.querySelector('#ui .main').click();const over={},kinds={};let n=0,maxC=0,bon=0,stuck=0,prev='';
 while(n++<4000){await W(100/25);const t=UI.textContent;if(/Rejouer avec/.test(t))break;
  const bd=UI.querySelector('.body');if(bd&&bd.scrollHeight>bd.clientHeight+3){const k=(UI.querySelector('h2')||UI.querySelector('h1')).textContent+(UI.querySelector('#cb')?'':' (intro)');over[k]=Math.max(over[k]||0,bd.scrollHeight-bd.clientHeight)}
  if(G){maxC=Math.max(maxC,G.caught.length);if(G.on&&(G.hearts<0||G.hearts>G.max||G.tokens<0||G.tours<0||isNaN(G.hearts)))throw Error('etat '+JSON.stringify(G))}
  const sw=UI.querySelector('.swarm button:not(.hit)');if(sw){if(Math.random()<.7)sw.dispatchEvent(new PointerEvent('pointerdown',{cancelable:true}));await W(8);continue}if(G&&G.curse&&!MO.innerHTML&&Math.random()<.02)document.querySelector('#curse button')?.click();const root=MO.innerHTML?MO:UI;let bs=[...root.querySelectorAll('[data-a]:not(:disabled)')].filter(b=>!/Annuler|Retour|Accueil|Quitter/.test(b.textContent));
  if(C&&C.o&&!MO.innerHTML){kinds[C.o.kind]=(kinds[C.o.kind]||0)+1;const good=Math.random()<skill;
   if(good&&C.answer!==undefined&&!C.hold&&UI.querySelector('#cb')){const k=C.o.kind;
     if(k==='code'||k==='calc'){for(const d of C.answer){[...UI.querySelectorAll('.pad button')].find(x=>x.textContent===d)?.click()}[...UI.querySelectorAll('.pad button')].find(x=>x.textContent==='OK')?.click();continue}
     if(k==='intrus'){UI.querySelectorAll('.grid button')[C.answer]?.click();continue}
     if(k==='maze'){for(let q=1;q<C?.path.length;q++){const d=C.path[q]-C.path[q-1];C.key(d===1?'right':d===-1?'left':d>0?'down':'up')}continue}if(k==='bombe'){UI.querySelectorAll('.wires button')[C.answer]?.click();continue}if(k==='vrai'){UI.querySelectorAll('.opts button')[C.answer?0:1]?.click();continue}if(k==='quiz'){UI.querySelectorAll('.opts button')[C.answer]?.click();continue}}
   if(good){const y=bs.find(b=>/^(Réussi|Trouvé|Unanimes)/.test(b.textContent));if(y){y.click();continue}}}
  if(Math.random()<.93&&!MO.innerHTML)bs=bs.filter(b=>!/Bonus/.test(b.textContent));
  if(!bs.length)continue;const x=bs[Math.floor(Math.random()*bs.length)];if(/Bonus/.test(x.textContent))bon++;x.click()}
 return{fini:/Rejouer avec/.test(UI.textContent),n,win:/Sauvés/.test(UI.textContent),steps:G.log.length,total:G.total,hearts:G.hearts,maxC,bon,over,types:new Set(seq).size+'/'+seq.length,evs:evs.join('|'),ev2:evs.length}};

const PRENOMS = ['Léa', 'Karim', 'Jules', 'Sofia', 'Tom', 'Inès', 'Maxime', 'Zoé', 'Paul', 'Nora', 'Yanis', 'Alexandrine', 'Bob', 'Chloé', 'Hugo', 'Emma', 'Louis', 'Jade', 'Adam', 'Rose'];
const PARTIES = [
  { ecran: [1920, 1080], n: 8, len: 'long', alc: true, level: 'cauchemar' },
  { ecran: [1280, 720], n: 3, len: 'normal', alc: false },
  { ecran: [1366, 768], n: 20, len: 'long', alc: true },
  { ecran: [390, 844], n: 6, len: 'court', alc: true, level: 'detente' },
];
for (const { ecran: [width, height], n, len, alc, level = 'normal' } of PARTIES) {
  test(`partie ${len}, ${n} invités, ${level}, ${width}x${height}, ${alc ? 'avec' : 'sans'} tournées`, { timeout: 120000 }, async () => {
    const p = await nav.newPage({ viewport: { width, height } });
    const erreurs = []; p.on('pageerror', e => erreurs.push(e.message));
    await p.goto(page);
    const r = await p.evaluate(robot, { names: PRENOMS.slice(0, n), len, alc, skill: 0.95, level });
    assert.deepEqual(erreurs, []);
    assert.ok(r.fini, `partie non terminée : ${JSON.stringify(r)}`);
    assert.ok(r.steps <= r.total);
    await p.close();
  });
}

test('panne de courant : écran noir, puis retour de la lumière', async () => {
  const p = await nav.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(page);
  await p.evaluate(() => { conf.names = ['Léa', 'Karim', 'Jules', 'Sofia']; setup(); start(); clearT(); G.inv = 'toast'; Scene.wideTo = 0; G.step = 2; G.log = [1, 1]; G.events = [2]; G.chef = 'Léa'; G.mandat = 99; G.solo = null; G.expertAt = [];
    seen.events = EVENTS.map((e, i) => i).filter(i => EVENTS[i][0] !== 'panne'); hub(); });
  const noir = () => p.evaluate(() => getComputedStyle(document.querySelector('#torch')).display === 'block');
  await p.waitForTimeout(1800); assert.equal(await noir(), true);
  await p.click('#ui .main'); await p.click('.path'); await p.waitForFunction(() => C); assert.equal(await noir(), true);
  await p.evaluate(() => C.end(true)); assert.equal(await noir(), false);
  await p.close();
});

test('les cœurs restants aident au combat final', async () => {
  const p = await nav.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(page);
  const r = await p.evaluate(() => {
    const fermer = () => C.end(false), essai = coeurs => {
      conf.names = ['Léa', 'Karim', 'Jules']; conf.level = 'normal'; setup(); start(); clearT(); G.inv = 'toast'; G.hearts = coeurs; G.step = G.total;
      bossIntro(); bossNext(); UI.querySelector('.main').click(); if (!UI.querySelector('#cb')) UI.querySelector('.main').click();
      const temps = C.time, kind = C.o.kind; fermer(); const s = [G.boss.lose, !!G.boss.used]; bossNext(); fermer(); return { temps, kind, apres1: s, apres2: G.boss.lose };
    };
    return [essai(4), essai(1)];
  });
  assert.deepEqual(r[0].apres1, [0, true], 'la seconde chance efface le premier échec'); assert.equal(r[0].apres2, 1);
  assert.deepEqual(r[1].apres1, [1, false]); assert.equal(r[1].apres2, 2);
  await p.close();
});

test('la difficulté change les cœurs et les chronos', async () => {
  const p = await nav.newPage(); await p.goto(page);
  const r = await p.evaluate(() => ['detente', 'normal', 'cauchemar'].map(l => { conf.names = ['Léa', 'Karim', 'Jules']; conf.level = l; setup(); start(); clearT(); G.inv = 'toast'; challenge({ kind: 'vrai', cat: 'quiz', lv: 1, done() {} }); return [G.hearts, C.time]; }));
  assert.deepEqual(r, [[6, 106], [4, 85], [3, 68]]);
  await p.close();
});

test('le son coupé et le volume survivent au rechargement', async () => {
  const p = await nav.newPage(); await p.goto(page);
  await p.click('#bp'); await p.locator('#vol').fill('40'); await p.locator('#vol').dispatchEvent('change'); await p.click('text=Voix du présentateur'); await p.click('text=Fermer'); await p.click('#bm');
  await p.reload();
  assert.deepEqual(await p.evaluate(() => [Snd.muted, Snd.voice, Snd.vol]), [true, false, 0.4]);
  await p.close();
});
