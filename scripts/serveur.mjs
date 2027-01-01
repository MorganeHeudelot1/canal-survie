// Serveur local : sert le jeu à la télé et relie les téléphones. Aucune dépendance.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { randomBytes, randomInt } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { construire, VERSION } from './build.mjs';

const LETTRES = 'ABCDEFGHJKLMNPRSTUVWXYZ', MAX = 20, SALLES = 60, VIE = 12 * 3600e3;
/* on ne répond qu'aux adresses locales : un site malveillant ne peut pas se faire passer pour le jeu (« DNS rebinding ») */
const HOTE = /^(localhost|\d{1,3}(\.\d{1,3}){3}|\[[0-9a-f:]+\]|[a-z0-9-]+(\.(local|lan|home))?)(:\d+)?$/i;
/* la page n'a le droit de parler qu'à ce serveur, et ne peut pas être affichée dans un autre site */
const ENTETES = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src 'self' data: blob:; media-src data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" };
const jeton = () => randomBytes(12).toString('hex');
const dist = f => readFileSync(new URL('../dist/' + f, import.meta.url));

/* adresses du PC sur le réseau, les plus probables d'abord */
export function adresses() {
  const rang = ip => ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2;
  return Object.entries(networkInterfaces())
    .flatMap(([nom, l]) => l.filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')).map(a => ({ ip: a.address, virtuel: /vethernet|virtual|vmware|docker|wsl|br-|tun|tap/i.test(nom) })))
    .sort((a, b) => a.virtuel - b.virtuel || rang(a.ip) - rang(b.ip)).map(a => a.ip);
}

export function demarrer(port = 5173, hote = '0.0.0.0') {
  construire();
  const salles = new Map();
  const envoyer = (flux, d) => { if (flux && !flux.writableEnded) flux.write(`data: ${JSON.stringify(d)}\n\n`); };
  const liste = s => [...s.joueurs].map(([id, j]) => ({ id, nom: j.nom, av: j.av, la: !!j.flux }));
  const avatar = v => typeof v === 'string' && /^[0-9a-z]{8,40}$/.test(v) ? v : undefined;
  const vueDe = (s, id) => ({ ...(s.ecran.prive?.[id] || s.ecran.commun), extra: s.ecran.extra?.[id] || null, theme: s.ecran.theme });

  const lireCorps = (req, max = 40000) => new Promise((ok, ko) => { let b = ''; req.on('error', ko); req.on('data', d => { b += d; if (b.length > max) { ko(new Error('trop long')); req.destroy(); } }); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch (e) { ko(e); } }); });
  const json = (res, code, d) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(d)); };
  const flux = (req, res, fermer) => { res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' }); res.write('retry: 1200\n\n'); const b = setInterval(() => res.write(': \n\n'), 15000); res.on('close', () => { clearInterval(b); fermer(); }); return res; };

  const serveur = createServer(async (req, res) => {
    res.on('error', () => {}); res.setHeader('x-content-type-options', 'nosniff'); res.setHeader('referrer-policy', 'same-origin');
    try {
      /* une adresse illisible doit être refusée, jamais arrêter la partie */
      const url = new URL(req.url, 'http://x'), p = url.pathname, q = url.searchParams, hoteDemande = req.headers.host || '', origine = req.headers.origin;
      if (!HOTE.test(hoteDemande) || origine && origine !== 'null' && origine !== `http://${hoteDemande}`) return json(res, 403, { erreur: 'Accès refusé.' });
      if (req.method === 'GET' && p === '/') { if (/^(::ffff:)?127\.|^::1$/.test(req.socket.remoteAddress || '')) construire(); res.writeHead(200, ENTETES); return res.end(dist('index.html')); }
      if (req.method === 'GET' && /^\/t(\/[A-Za-z]{4})?\/?$/.test(p)) { res.writeHead(200, ENTETES); return res.end(dist('telephone.html')); }
      if (p === '/api/infos') return json(res, 200, { canalSurvie: true, version: VERSION, port: serveur.address().port, adresses: adresses() });

      if (p === '/api/salle' && req.method === 'POST') {
        const d = await lireCorps(req); let s = salles.get(d.code);
        if (!s || s.cle !== d.cle) {
          for (const [c, x] of salles) if (Date.now() - x.vu > VIE) salles.delete(c);
          /* trop de salles : on libère les vides, jamais une partie en cours */
          for (const [c, x] of salles) if (salles.size >= SALLES && !x.tv && !x.joueurs.size) salles.delete(c);
          if (salles.size >= SALLES) return json(res, 503, { erreur: 'Trop de parties en cours.' });
          const connu = typeof d.code === 'string' && typeof d.cle === 'string' && /^[A-Z]{4}$/.test(d.code) && /^[0-9a-f]{24}$/.test(d.cle) && !salles.has(d.code);
          let code = d.code; if (!connu) do code = Array.from({ length: 4 }, () => LETTRES[randomInt(LETTRES.length)]).join(''); while (salles.has(code));
          s = { code, cle: connu ? d.cle : jeton(), joueurs: new Map(), tv: null, vu: Date.now(), n: 0, libres: [], ecran: { commun: { t: 'info', q: 'Vous êtes dans la partie !', s: 'Regardez la télé.' } } };
          salles.set(code, s);
        }
        return json(res, 200, { code: s.code, cle: s.cle, joueurs: liste(s) });
      }
      const s = salles.get((q.get('code') || '').toUpperCase());
      if (p.startsWith('/api/') && !s) return json(res, 404, { erreur: "Cette partie n'existe pas ou plus." });
      if (s) s.vu = Date.now();

      /* côté télé : protégé par la clé de la salle */
      if (p.startsWith('/api/tv')) {
        if (q.get('cle') !== s.cle) return json(res, 403, { erreur: 'Accès refusé.' });
        if (p === '/api/tv/flux') { const f = flux(req, res, () => { if (s.tv === f) s.tv = null; }); s.tv?.end(); s.tv = f; return envoyer(f, { joueurs: liste(s) }); }
        const d = await lireCorps(req, p === '/api/tv/ecran' ? 4e6 : 40000);
        if (p === '/api/tv/ecran') { if (d.n > s.n) { s.n = d.n; s.ecran = d.ecran; s.libres = (d.libres || []).slice(0, MAX); for (const [id, j] of s.joueurs) envoyer(j.flux, vueDe(s, id)); } return json(res, 200, {}); }
        if (p === '/api/tv/retirer') { const j = s.joueurs.get(d.id); if (j) { envoyer(j.flux, { t: 'dehors' }); s.joueurs.delete(d.id); envoyer(s.tv, { joueurs: liste(s) }); } return json(res, 200, {}); }
      }
      /* côté téléphone */
      if (p === '/api/tel/infos') return json(res, 200, { libres: s.libres });
      if (p === '/api/tel/rejoindre' && req.method === 'POST') {
        const d = await lireCorps(req), nom = String(d.nom || '').replace(/[\s,;]+/g, ' ').trim().slice(0, 14);
        const ancien = s.joueurs.get(d.id);
        if (ancien && ancien.jeton === d.jeton) { ancien.av = avatar(d.avatar) || ancien.av; envoyer(s.tv, { joueurs: liste(s) }); return json(res, 200, { id: d.id, jeton: d.jeton, nom: ancien.nom }); }
        if (!nom || !/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(nom)) return json(res, 400, { erreur: 'Entrez votre prénom.' });
        if (nom in {}) return json(res, 400, { erreur: 'Bien tenté. Un vrai prénom, s\'il vous plaît.' });
        const meme = [...s.joueurs].find(([, j]) => j.nom.toLowerCase() === nom.toLowerCase());
        if (meme?.[1].flux) return json(res, 409, { erreur: `« ${nom} » joue déjà. Ajoutez une initiale.` });
        if (meme && !d.retour) return json(res, 409, { connu: true, erreur: `« ${meme[1].nom} » est déjà dans la partie. Si ce n'est pas vous, ajoutez une initiale.` });
        if (!meme && s.joueurs.size >= MAX) return json(res, 409, { erreur: 'La partie est complète.' });
        const id = meme ? meme[0] : jeton().slice(0, 8), j = { nom: meme ? meme[1].nom : nom, av: avatar(d.avatar) || meme?.[1].av, jeton: jeton(), flux: null, dernier: 0 };
        s.joueurs.set(id, j); envoyer(s.tv, { joueurs: liste(s) });
        return json(res, 200, { id, jeton: j.jeton, nom: j.nom });
      }
      if (p.startsWith('/api/tel/')) {
        const id = q.get('id'), j = s.joueurs.get(id);
        if (!j || j.jeton !== q.get('jeton')) return json(res, 403, { erreur: 'Il faut rejoindre la partie.' });
        if (p === '/api/tel/flux') { const f = flux(req, res, () => { if (j.flux === f) { j.flux = null; envoyer(s.tv, { joueurs: liste(s) }); } }); j.flux?.end(); j.flux = f; envoyer(s.tv, { joueurs: liste(s) }); return envoyer(f, vueDe(s, id)); }
        if (p === '/api/tel/avatar' && req.method === 'POST') { const v = avatar((await lireCorps(req)).v); if (!v) return json(res, 400, { erreur: 'Avatar illisible.' }); j.av = v; envoyer(s.tv, { joueurs: liste(s) }); return json(res, 200, {}); }
        if (p === '/api/tel/reponse' && req.method === 'POST') {
          const d = await lireCorps(req), t = Date.now(); if (t - j.dernier < 80) return json(res, 429, {}); j.dernier = t;
          const v = typeof d.v === 'number' ? d.v : String(d.v ?? '').slice(0, String(d.v)[0] === '~' ? 4000 : 400);
          envoyer(s.tv, { reponse: { id, k: String(d.k).slice(0, 80), v } }); return json(res, 200, {});
        }
      }
      json(res, 404, { erreur: 'Page introuvable.' });
    } catch (e) { if (!res.headersSent) json(res, 400, { erreur: 'Requête illisible.' }); else res.end(); }
  });
  return new Promise((ok, ko) => { serveur.on('error', ko); serveur.listen(port, hote, () => ok(serveur)); });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const premier = Number(process.env.PORT) || 5173;
  /* le lanceur Windows demande d'ouvrir le navigateur, toujours sur l'adresse de cette version */
  const ouvrir = port => {
    if (!process.env.OUVRIR) return; const adresse = `http://localhost:${port}`, lancer = (c, a, sinon) => { const p = spawn(c, a, { stdio: 'ignore', detached: true }); p.on('error', () => {}); p.on('exit', n => n && sinon?.()); p.unref(); };
    if (process.platform === 'win32') lancer('cmd', ['/c', 'start', '', adresse]);
    /* sur Mac, Chrome s'il est installé, sinon le navigateur habituel */
    else if (process.platform === 'darwin') lancer('open', ['-a', 'Google Chrome', adresse], () => lancer('open', [adresse]));
    else lancer('xdg-open', [adresse]);
  };
  const essayer = async port => {
    try {
      await demarrer(port);
      console.log(`\n  Canal Survie ${VERSION} est prêt !\n\n  Sur cet ordinateur (télé) : http://localhost:${port}`);
      for (const ip of adresses()) console.log(`  Téléphones (même Wi-Fi)   : http://${ip}:${port}/t`);
      console.log('\n  Gardez cette fenêtre ouverte. Ctrl+C pour arrêter.\n'); ouvrir(port);
    } catch (e) {
      if (e.code !== 'EADDRINUSE') { console.error(e.message); process.exitCode = 1; return; }
      const autre = await fetch(`http://localhost:${port}/api/infos`, { signal: AbortSignal.timeout(1500) }).then(r => r.json()).catch(() => ({}));
      if (autre.canalSurvie && autre.version === VERSION) { console.log(`\n  Le jeu est déjà lancé : http://localhost:${port}\n`); return ouvrir(port); }
      if (autre.canalSurvie) console.log(`\n  Une ancienne version tourne encore sur http://localhost:${port}. Vous pouvez fermer sa fenêtre.`);
      if (port < premier + 10) return essayer(port + 1);
      console.error('  Aucune adresse libre. Redémarrez l\'ordinateur, puis relancez le jeu.'); process.exitCode = 1;
    }
  };
  essayer(premier);
}
