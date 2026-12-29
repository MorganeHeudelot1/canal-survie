// Vérifie que les textes ajoutés dans src/contenu*.js ont la bonne forme.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = ['contenu.js', 'contenu-evenements.js', 'contenu-suite.js'].map(f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')).join('\n');
const D = new Function(src + '\nreturn {QUIZ,ESTIM,RIDDLES,WORDS,MIMES,TABOO,CHALLENGES,TELEPATHY,DILEMMAS,RESCUES,PLACES,TRUEFALSE,REBUS,LISTS,CURSES,EVENTS,WHO}')();
const sansDoublon = (l, nom) => assert.equal(new Set(l).size, l.length, `doublon dans ${nom}`);

test('quiz : 4 réponses différentes et un niveau 1 ou 2', () => {
  for (const q of D.QUIZ) { assert.equal(q.length, 6, q[1]); assert.ok([1, 2].includes(q[0]), q[1]); sansDoublon(q.slice(2), q[1]); }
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
