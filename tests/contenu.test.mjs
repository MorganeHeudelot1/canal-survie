// Vérifie que les textes ajoutés dans src/contenu*.js ont la bonne forme.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const src = ['contenu.js', 'contenu-evenements.js', 'contenu-suite.js', 'contenu-roles.js', 'contenu-epreuves.js', 'contenu-perso.js', 'contenu-pop.js', 'contenu-amis.js', 'contenu-royale.js'].map(f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')).join('\n');
const D = new Function(src + '\nreturn {TRIBUNAL,PIEGES,TITRES_BR,TITRES_PIEGE,SCENES,PISTES,DEJA,REPLIQUES,MIROIRS,PROCES,FAUX,QUIZ,ESTIM,RIDDLES,WORDS,MIMES,TABOO,CHALLENGES,TELEPATHY,DILEMMAS,RESCUES,PLACES,TRUEFALSE,REBUS,LISTS,EVENTS,WHO,EXPERTS,SOLOS,ORDERS,MIND,CLUEWORDS,DRAWWORDS,ACCEPT,EXPOSES,DOSSIERS,MYTHOS,AVEUX,ANAGRAMMES,THEMES,PRIX,CLINS,PAREIL}')();
const sansDoublon = (l, nom) => assert.equal(new Set(l).size, l.length, `doublon dans ${nom}`);

test('quiz : 4 réponses différentes et un niveau de 1 à 3', () => {
  for (const q of D.QUIZ) { assert.equal(q.length, 6, q[1]); assert.ok([1, 2, 3].includes(q[0]), q[1]); sansDoublon(q.slice(2), q[1]); }
  sansDoublon(D.QUIZ.map(q => q[1]), 'QUIZ');
});
test('estimations : la réponse est dans l\'intervalle', () => {
  for (const [q, v, , min, max, tol, pas] of D.ESTIM) assert.ok(v > min && v < max && tol > 0 && pas > 0, q);
});
test('énigmes, mots, mimes et rébus sont complets et sans doublon', () => {
  for (const r of D.RIDDLES) assert.equal(r.length, 4, r[1]);
  for (const [, m] of D.WORDS) assert.match(m, /^[A-Z]{4,12}$/);
  for (const r of D.REBUS) assert.equal(r.length, 3, r[1]);
  sansDoublon(D.RIDDLES.map(r => r[1]), 'RIDDLES'); sansDoublon(D.WORDS.map(r => r[1]), 'WORDS'); sansDoublon(D.MIMES.map(r => r[1]), 'MIMES');
  sansDoublon(D.TRUEFALSE.map(r => r[0]), 'TRUEFALSE'); sansDoublon(D.TABOO.map(r => r[0]), 'TABOO'); sansDoublon(D.WHO, 'WHO'); sansDoublon(D.TELEPATHY.map(r => [...r].sort().join()), 'TELEPATHY');
});
test('vrai ou faux, mots interdits et listes', () => {
  for (const v of D.TRUEFALSE) { assert.equal(typeof v[1], 'boolean', v[0]); assert.ok(v[2], v[0]); }
  for (const t of D.TABOO) assert.equal(t.length, 4, t[0]);
  for (const [t, a, b] of D.LISTS) assert.ok(a < b, t);
});
test('dilemmes : effets connus, une conséquence par effet', () => {
  const ok = ['heart+', 'heart-', 'bonus+', 'capture', 'none'];
  for (const [t, ...choix] of D.DILEMMAS) { assert.equal(choix.length, 2, t);
    for (const [, effet, suites] of choix) { const e = effet.split('|'); assert.equal(e.length, suites.length, t); e.forEach(x => assert.ok(ok.includes(x), `${t} : ${x}`)); } }
});
test('défis et sauvetages ont une durée', () => {
  for (const [t, , s] of D.CHALLENGES) assert.ok(s >= 20, t);
  for (const [t, s] of D.RESCUES) assert.ok(s >= 20, t);
});
test('experts : au moins 3 questions par spécialité, 4 réponses différentes', () => {
  sansDoublon(D.EXPERTS.map(e => e[0]), 'EXPERTS');
  for (const [t, ...qs] of D.EXPERTS) { assert.ok(qs.length >= 3, t); for (const q of qs) { assert.equal(q.length, 5, q[0]); sansDoublon(q.slice(1), q[0]); } }
  for (const [t, txt, s] of D.SOLOS) { assert.match(txt, /\{A\}/, t); assert.ok(s >= 20, t); }
});
test('nouvelles épreuves : quatre éléments par classement, quatre choix par portrait', () => {
  for (const [t, l] of D.ORDERS) { assert.equal(l.length, 4, t); sansDoublon(l, t); }
  for (const [t, l] of D.MIND) { assert.equal(l.length, 4, t); assert.match(t, /\{A\}/); }
  sansDoublon(D.CLUEWORDS, 'CLUEWORDS'); sansDoublon(D.DRAWWORDS, 'DRAWWORDS');
  for (const k in D.ACCEPT) assert.ok(D.RIDDLES.some(r => r[2] === k), `réponse sans énigme : ${k}`);
});
test('exposés : cinq mots par spécialité', () => {
  assert.deepEqual(Object.keys(D.EXPOSES), D.EXPERTS.map(e => e[0]));
  for (const k in D.EXPOSES) { assert.equal(D.EXPOSES[k].length, 5, k); for (const m of D.EXPOSES[k]) assert.equal(m.length, 3, m[0]); }
});
test('dossiers : une question, une relance, un casier assez court pour la fin', () => {
  sansDoublon(D.DOSSIERS.map(x => x[1]), 'DOSSIERS'); sansDoublon(D.MYTHOS, 'MYTHOS'); sansDoublon(D.AVEUX, 'AVEUX');
  for (const d of D.DOSSIERS) { assert.equal(d.length, 3, d[0]); assert.ok(d[0].length <= 36, d[0]); assert.match(d[1], / \?$/); assert.ok(d[1].length <= 135, d[1]); }
  for (const a of D.AVEUX) assert.match(a, /…$/);
});

test('les anagrammes acceptées ont bien les lettres du mot', () => {
  const tri = s => [...s.toLowerCase()].sort().join('');
  const mots = new Set(D.WORDS.map(w => w[1]));
  for (const [mot, autres] of Object.entries(D.ANAGRAMMES)) { assert.ok(mots.has(mot), mot); for (const a of autres) assert.equal(tri(a), tri(mot), a); }
});

test('chaque réponse corrigée à la main a sa variante acceptée', () => {
  for (const rep of Object.keys(D.ACCEPT)) assert.ok(D.RIDDLES.some(r => r[2] === rep), rep);
});

test('galerie : sujets, prix et légendes sans doublon ni balise inconnue', () => {
  for (const k of ['THEMES', 'PRIX', 'CLINS', 'PAREIL']) { sansDoublon(D[k], k); for (const x of D[k]) assert.ok(!/\{(?![PATXI]\})/.test(x), x); }
  assert.ok(D.THEMES.every(x => !/\{[ATXI]\}/.test(x)) && D.PRIX.length >= 8 && D.CLINS.filter(x => !/\{[PX]\}/.test(x)).length >= 10);
});

test('aucune fonction n\'est définie deux fois d\'un fichier à l\'autre', () => {
  const noms = readdirSync(new URL('../src/', import.meta.url)).filter(f => f.endsWith('.js')).flatMap(f => [...readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').matchAll(/^(?:async )?function (\w+)/gm)].map(m => m[1]));
  sansDoublon(noms, 'les fonctions : ' + noms.filter((n, i) => noms.indexOf(n) !== i));
});
test('entre amis : listes fournies, sans doublon, sans balise inconnue, assez courtes pour l\'écran', () => {
  for (const [nom, min, max] of [['SCENES', 25, 60], ['PISTES', 20, 50], ['DEJA', 40, 90], ['REPLIQUES', 35, 90], ['MIROIRS', 25, 80], ['PROCES', 25, 90]]) {
    const l = D[nom]; assert.ok(l.length >= min, nom); sansDoublon(l, nom);
    for (const x of l) { assert.ok(x.length <= max, x); assert.doesNotMatch(x.replaceAll('{A}', ''), /[{}<>—]/, x); if (nom !== 'REPLIQUES') assert.doesNotMatch(x, /\{A\}/, x); }
  }
  assert.ok(D.FAUX.length >= 40); sansDoublon(D.FAUX.map(x => x[1]), 'FAUX'); for (const x of D.FAUX) assert.equal(x.length, 2, x);
});

test('Battle Royale : tribunal, pièges et titres complets, sans doublon', () => {
  assert.ok(D.TRIBUNAL.length >= 25); sansDoublon(D.TRIBUNAL, 'TRIBUNAL'); sansDoublon(D.TITRES_BR, 'TITRES_BR'); assert.ok(D.TITRES_BR.length >= 20, 'un titre de repli pour chacun des 20 invités');
  assert.deepEqual(Object.keys(D.PIEGES), Object.keys(D.TITRES_PIEGE)); for (const [n, t] of Object.values(D.PIEGES)) assert.ok(n.length < 20 && t.length < 60, n);
});
