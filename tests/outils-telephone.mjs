// Un faux téléphone : rejoint la salle, écoute les questions et répond tout seul.
export async function telephone(base, code, nom, repondre) {
  const post = (p, d) => fetch(base + p, { method: 'POST', body: JSON.stringify(d) }).then(async r => ({ statut: r.status, ...(await r.json()) }));
  const moi = await post(`/api/tel/rejoindre?code=${code}`, { nom });
  if (!moi.id) throw new Error(moi.erreur);
  const q = `code=${code}&id=${moi.id}&jeton=${moi.jeton}`, arret = new AbortController(), recus = [];
  const envoi = (k, v) => post('/api/tel/reponse?' + q, { k, v });
  // comme le vrai téléphone : une réponse refusée car trop rapprochée est renvoyée
  const envoyer = async (k, v) => { const r = await envoi(k, v); if (r.statut !== 429) return r; await new Promise(f => setTimeout(f, 120)); return envoi(k, v); };
  const lui = { ...moi, nom, recus, envoyer, muet: false, fermer: () => arret.abort() };
  const r = await fetch(`${base}/api/tel/flux?${q}`, { signal: arret.signal });
  (async () => {
    let t = ''; const d = new TextDecoder();
    try { for await (const b of r.body) { t += d.decode(b, { stream: true }); let i;
      while ((i = t.indexOf('\n\n')) >= 0) { const l = t.slice(0, i); t = t.slice(i + 2); if (l.startsWith('data: ')) { const m = JSON.parse(l.slice(6)); recus.push(m); if (!lui.muet) repondre?.(m, v => envoyer(m.k, v).catch(() => {})); } } } } catch { /* fermé */ }
  })();
  return lui;
}
