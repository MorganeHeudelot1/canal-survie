// Serveur local : reconstruit le jeu à chaque chargement de la page.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { construire } from './build.mjs';

const port = Number(process.env.PORT) || 5173;
createServer((req, res) => {
  if (new URL(req.url, 'http://localhost').pathname !== '/') return res.writeHead(404).end();
  try {
    construire();
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end(readFileSync(new URL('../dist/index.html', import.meta.url)));
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(String(e));
  }
}).listen(port, '127.0.0.1', () => console.log(`Canal Survie : http://localhost:${port} (Ctrl+C pour arrêter)`));
