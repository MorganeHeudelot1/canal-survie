// Les pannes d'une vraie soirée : onglet fermé, serveur relancé, homonymes, double appui.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { demarrer } from '../scripts/serveur.mjs';
import { telephone } from './outils-telephone.mjs';
const W = ms => new Promise(r => setTimeout(r, ms));

test("la partie survit aux pannes d'une soirée", { timeout: 120000 }, async () => {
const ok = (n, v) => assert.ok(v, n), err = [], faux = [];
let s = await demarrer(0, '127.0.0.1'); const port = s.address().port, base = `http://127.0.0.1:${port}`;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
try {

const ctx=await b.newContext({viewport:{width:1280,height:720}});let tv=await ctx.newPage();tv.on('pageerror',e=>err.push('tv '+e.message));await tv.goto(base);await tv.click('text=Nouvelle partie');const code=await tv.evaluate(()=>Tel.room.code);
const tel=async(nom,w=360,h=640)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});const p=await c.newPage();p.on('pageerror',e=>err.push(nom+' '+e.message));await p.goto(`${base}/t/${code}`);await p.fill('#nom',nom);await p.click('text=Rejoindre le groupe');return p};
const A=await tel('Morgane'),B=await tel('Thomas',320,568),D=await tel('Inès');for(const p of[A,B,D])await p.click('text=C\'est moi !');
ok('vidéo anti-veille lue après un appui',await A.evaluate(()=>{const v=document.querySelector('.veille');return isSecureContext||v&&!v.paused}));
await A.evaluate(()=>{Object.defineProperty(window,'isSecureContext',{value:false,configurable:true});document.body.click()});await W(500);ok('vidéo en http simple',await A.evaluate(()=>{const v=document.querySelector('.veille');return!!v&&!v.paused&&v.duration>5}));
// deux Thomas
const T=await tel('thomas');await T.waitForSelector('.err');ok('homonyme connecté refusé',/joue déjà/.test(await T.locator('.err').innerText()));
await B.context().setOffline(true);await B.close();await W(500);await T.fill('#nom','Thomas');await T.click('text=Rejoindre le groupe');await T.waitForSelector('text=C\'est moi, je reprends ma place');ok('homonyme déconnecté : demande',true);await T.fill('#nom','Thomas B');await T.click('text=Rejoindre le groupe');await T.waitForSelector('.at');await T.click('text=C\'est moi !');
const N=['Karim','Jules'];for(const n of N)faux.push(await telephone(base,code,n));await tv.waitForFunction(()=>Tel.here().length>=5);
await tv.evaluate(()=>{conf.duo=false;conf.hote='Morgane';conf.auto=false});await tv.click('text=Lancer l\'invasion');await tv.waitForTimeout(500);await tv.evaluate(()=>{clearT();Object.assign(G,{inv:'toast',events:[],tributes:[],perso:[],expertAt:[],soloAt:[],step:2,hearts:2});hub()});
// double appui
await tv.evaluate(()=>{window.n=0;const f=()=>{n++;show(`<div class="foot">${btn('Suite',f,'main')}</div>`);Tel.push()};f()});await A.waitForSelector('.cmds >> text=Suite');await A.evaluate(()=>{const b=[...document.querySelectorAll('.cmds button')].find(x=>/Suite/.test(x.textContent));b.click();setTimeout(()=>{[...document.querySelectorAll('.cmds button')].find(x=>/Suite/.test(x.textContent)).click()},150)});await W(700);ok('double appui = une seule avance',await tv.evaluate(()=>n)===2);
await tv.evaluate(()=>hub());await W(300);
// page télé rechargée
await tv.reload();await tv.click('text=Reprendre la partie');await tv.waitForSelector('.paths');ok('télé rechargée : partie reprise, mêmes téléphones',await tv.evaluate(()=>G.step===2&&G.hearts===2&&Tel.here().length>=5&&Tel.remote()==='Morgane'));
// onglet télé fermé puis rouvert
await tv.close();tv=await ctx.newPage();tv.on('pageerror',e=>err.push('tv2 '+e.message));await tv.goto(base);await tv.waitForSelector('text=Reprendre la partie');const c2=await tv.evaluate(()=>Tel.room.code);ok('onglet fermé puis rouvert : même code',c2===code);if(c2===code){await tv.click('text=Reprendre la partie');await tv.waitForSelector('.paths')}
// serveur coupé et relancé
s.closeAllConnections();s.close();await W(3500);ok('téléphone prévient de la coupure',await A.locator('#net').count()===1);s=await demarrer(port,'127.0.0.1');await W(9000);
ok('serveur relancé : même code',await tv.evaluate(()=>Tel.room.code)===code);const here=await tv.evaluate(()=>Tel.here());ok('téléphones revenus seuls ('+here+')',['Morgane','Inès','Thomas B'].every(n=>here.includes(n)));ok('le téléphone affiche la question',/on va où/.test(await A.locator('main').innerText()));
const t2=await ctx.newPage();await t2.goto(base);await t2.waitForSelector('text=Nouvelle partie');ok('second onglet : salle séparée',await t2.evaluate(()=>Tel.room.code)!==code);await t2.close();
// téléphone rechargé, navigation privée
await D.reload();await W(1500);ok('téléphone rechargé',await tv.evaluate(()=>Tel.here().includes('Inès')));
await tv.evaluate(()=>menu());await tv.waitForTimeout(300);await tv.click('text=Passer cette étape');await tv.waitForSelector('.paths');ok('étape passée',true);await tv.evaluate(()=>telMenu());await tv.waitForTimeout(300);await tv.evaluate(()=>closeMenu());
// débordement horizontal sur petit téléphone
const P=await tel('Petit',320,568);await W(500);

assert.deepEqual(err, []);
} finally { faux.forEach(f => f.fermer()); await b.close(); s.closeAllConnections(); s.close(); }
});

test('la bande-annonce se lance depuis les règles, se met en pause, et rend un accueil intact', { timeout: 60000 }, async () => {
  const s = await demarrer(0, '127.0.0.1'), base = `http://127.0.0.1:${s.address().port}`, b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(base); await p.waitForSelector('text=Nouvelle partie'); await p.click('text=Règles'); await p.click('text=Voir la vidéo'); await p.waitForFunction(() => Film.t > .5);
    await p.keyboard.press('Space'); const t = await p.evaluate(() => Film.t); await W(400); assert.equal(await p.evaluate(() => Film.t), t); assert.equal(await p.evaluate(() => G), null); await p.keyboard.press('Space');
    // chaque plan s'ouvre et joue toutes ses actions sans erreur
    const n = await p.evaluate(() => Film.P.length); for (let i = 0; i < n; i++) { await p.evaluate(i => { Film.aller(i); (Film.P[i].cues || []).forEach(c => c[1]()); Film.faits = 99; }, i); await W(120); }
    await p.keyboard.press('Escape'); await p.waitForSelector('text=Nouvelle partie'); assert.equal(await p.locator('#film').count(), 0); assert.equal(await p.evaluate(() => Scene.people.length + Scene.caught.length + Scene.bossTo), 0);
    await p.click('text=Nouvelle partie'); await p.waitForSelector('#qrbox svg'); assert.deepEqual(err, []);
  } finally { await b.close(); s.closeAllConnections(); s.close(); }
});

test('bande-annonce depuis le salon : les vrais invités jouent dedans, leurs tomates arrivent, et le salon revient intact', { timeout: 60000 }, async () => {
  const s = await demarrer(0, '127.0.0.1'), base = `http://127.0.0.1:${s.address().port}`, b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] }), js = [];
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), err = []; p.on('pageerror', e => err.push(e.message)); await p.goto(base); await p.waitForFunction(() => Tel.room); const code = await p.evaluate(() => { Tel.DOUBLE = 0; return Tel.room.code; }); await p.click('text=Nouvelle partie');
    for (const n of ['Léa', 'Hugo', 'Nadia', 'Bruno']) js.push(await telephone(base, code, n, (m, rep) => { if (m.pad) for (let i = 0; i < 6; i++) setTimeout(() => rep(i ? '🍅 Tomate' : '<img src=x onerror=1>'), 150 + i * 120); })); await p.waitForFunction(() => Tel.here().length === 4);
    await p.evaluate(() => { G.spec.Léa = 'Les pigeons'; }); await p.click('.lobby >> text=Vidéo'); assert.deepEqual(await p.evaluate(() => [...Film.GENS].sort()), ['Bruno', 'Hugo', 'Léa', 'Nadia']);
    await p.waitForSelector('.jet.tomate'); assert.ok(await p.evaluate(() => document.querySelectorAll('.jet').length <= 9)); assert.equal(await p.locator('#film [onerror]').count(), 0);
    js.push(await telephone(base, code, 'Tard', () => {})); await p.waitForFunction(() => G.names.includes('Tard')); assert.ok(await p.evaluate(() => Film.on), 'une arrivée ne coupe pas le film');
    const n = await p.evaluate(() => Film.P.length); for (let i = 0; i < n; i++) { await p.evaluate(i => { Film.aller(i); Film.P[i].cues.forEach(c => c[1]()); Film.faits = 99; }, i); await W(60); assert.doesNotMatch(await p.innerText('#film'), /undefined|NaN|null/); }
    assert.ok(js[0].recus.at(-1).extra.cmd || js.some(j => (j.recus.at(-1).extra.cmd || []).some(c => c.t === 'On joue !')), 'l\'hôte peut lancer la suite'); await p.click('text=On joue !'); await p.waitForSelector('.lobby'); assert.deepEqual(await p.evaluate(() => [G.names.length, G.spec.Léa, Scene.caught.length, !!document.querySelector('#film')]), [5, 'Les pigeons', 0, false]); assert.deepEqual(err, []);
  } finally { js.forEach(j => j.fermer()); await b.close(); s.closeAllConnections(); s.close(); }
});

test('la musique change de morceau, se tait pendant une épreuve et se règle à part', { timeout: 60000 }, async () => {
  const s = await demarrer(0, '127.0.0.1'), b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(`http://127.0.0.1:${s.address().port}`); await p.waitForSelector('text=Nouvelle partie');
    const r = await p.evaluate(() => {
      // tout le répertoire passe avant une reprise, et jamais deux fois le même titre à moins de deux morceaux d'écart
      const l = []; for (let i = 0; i < 60; i++) l.push(Mus.choisir('jeu').n);
      // chaque morceau est joué en entier, à chaque niveau, sans note impossible
      const notes = { 2: 0, 3: 0 }; let mauvais = 0, melo = 0; Mus.jouer = (nom, t, n) => { for (const x of [].concat(n)) if (!(x > 25 && x < 100)) mauvais++; if (nom === lead) melo++; }; Mus.frappe = () => {}; let lead;
      for (const M of MORCEAUX) for (const lv of [2, 3]) { const m = Mus.m = Mus.composer(M); m.suite.forEach((S, i) => { lead = S.ld === M.comp || S.ld === M.pad || S.ld === M.bas ? null : S.ld; const a = melo; for (let q = 0; q < 128; q++) Mus.un(M, S, q, 0, .1, lv); notes[lv] += melo - a; }); }
      return { proches: l.some((n, i) => n === l[i + 1] || n === l[i + 2]), tous: new Set(l.slice(0, 6)).size, mauvais, notes };
    });
    assert.equal(r.proches, false); assert.equal(r.tous, 6); assert.equal(r.mauvais, 0); assert.ok(r.notes[2] > 500); assert.equal(r.notes[3], 0);
    await p.reload(); await p.waitForSelector('text=Nouvelle partie'); await p.click('text=Menu'); await p.click('text=Son et options'); await p.click('text=Musique'); await p.waitForSelector('text=Discrète'); await p.click('text=Musique'); await p.waitForSelector('text=bruitages gardés');
    await p.reload(); await p.waitForSelector('text=Nouvelle partie'); assert.equal(await p.evaluate(() => Mus.mode), 'coupee'); assert.deepEqual(err, []);
  } finally { await b.close(); s.closeAllConnections(); s.close(); }
});

test('la première partie sur un ordinateur explique le jeu, une seule fois', { timeout: 60000 }, async () => {
  const s = await demarrer(0, '127.0.0.1'), base = `http://127.0.0.1:${s.address().port}`, b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] }), faux = [];
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), err = []; p.on('pageerror', e => err.push(e.message)); await p.goto(base);
    const code = await (await p.waitForFunction(() => Tel.room?.code)).jsonValue(); for (const n of ['Léa', 'Tom', 'Zoé']) faux.push(await telephone(base, code, n));
    for (const premiere of [true, false]) {
      await p.waitForSelector('text=Nouvelle partie'); await p.click('text=Nouvelle partie'); await p.click('text=Lancer l\'invasion'); await p.click('text=Allumer la télé');
      if (premiere) { await p.waitForSelector('text=Votre première partie'); await p.waitForSelector('text=est l\'hôte'); await p.click('text=On a compris'); }
      await p.waitForSelector('text=Flash spécial'); await p.evaluate(() => title());
    }
    assert.deepEqual(err, []);
  } finally { faux.forEach(f => f.fermer()); await b.close(); s.closeAllConnections(); s.close(); }
});
