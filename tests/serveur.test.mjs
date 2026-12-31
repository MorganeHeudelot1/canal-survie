import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { construire } from '../scripts/build.mjs';
import { demarrer } from '../scripts/serveur.mjs';
import { telephone } from './outils-telephone.mjs';

let s, base;
const post = (p, d) => fetch(base + p, { method: 'POST', body: JSON.stringify(d) }).then(async r => ({ statut: r.status, ...(await r.json()) }));
const pause = ms => new Promise(r => setTimeout(r, ms));
before(async () => { construire(); s = await demarrer(0, '127.0.0.1'); base = `http://127.0.0.1:${s.address().port}`; });
after(() => { s.closeAllConnections(); s.close(); });

test('un prénom déjà connecté est refusé, un code inconnu aussi', async () => {
  const { code } = await post('/api/salle', {});
  const t = await telephone(base, code, 'Léa');
  assert.equal((await post(`/api/tel/rejoindre?code=${code}`, { nom: 'léa' })).statut, 409);
  assert.equal((await post('/api/tel/rejoindre?code=ZZZZ', { nom: 'Tom' })).statut, 404);
  t.fermer(); await pause(50);
  assert.equal((await post(`/api/tel/rejoindre?code=${code}`, { nom: 'Léa', retour: true })).nom, 'Léa');
});
test('sans la clé, impossible de piloter la salle', async () => {
  const { code } = await post('/api/salle', {});
  assert.equal((await post(`/api/tv/ecran?code=${code}&cle=faux`, { n: 9 })).statut, 403);
  assert.equal((await post(`/api/tel/reponse?code=${code}&id=x&jeton=y`, { k: 'a', v: 1 })).statut, 403);
});
test('un message privé n\'arrive que sur le bon téléphone', async () => {
  const { code, cle } = await post('/api/salle', {});
  const a = await telephone(base, code, 'Léa'), b = await telephone(base, code, 'Tom'); await pause(50);
  await post(`/api/tv/ecran?code=${code}&cle=${cle}`, { n: 1, ecran: { commun: { t: 'info', q: 'public' }, prive: { [a.id]: { t: 'carte', q: 'SECRET' } }, extra: {} } });
  await pause(80);
  assert.equal(a.recus.at(-1).q, 'SECRET'); assert.equal(b.recus.at(-1).q, 'public'); assert.ok(!JSON.stringify(b.recus).includes('SECRET'));
  a.fermer(); b.fermer();
});
test('avatar : transmis à la télé, gardé au retour, et une valeur bizarre est refusée', async () => {
  const { code, cle } = await post('/api/salle', {}), liste = async () => (await post('/api/salle', { code, cle })).joueurs;
  const j = await post(`/api/tel/rejoindre?code=${code}`, { nom: 'Léa', avatar: '<b>non</b>' }), q = `code=${code}&id=${j.id}&jeton=${j.jeton}`; assert.equal((await liste())[0].av, undefined);
  assert.equal((await post('/api/tel/avatar?' + q, { v: '0123456789abcdef' })).statut, 200); assert.equal((await post('/api/tel/avatar?' + q, { v: 'A"><script>' })).statut, 400); assert.equal((await post(`/api/tel/avatar?code=${code}&id=${j.id}&jeton=faux`, { v: '0123456789abcdef' })).statut, 403);
  await post(`/api/tel/rejoindre?code=${code}`, { nom: 'Léa', retour: true }); assert.equal((await liste())[0].av, '0123456789abcdef');
});
