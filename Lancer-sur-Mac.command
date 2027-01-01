#!/bin/bash
cd "$(dirname "$0")" || exit 1
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"
fin() { echo; echo "  $1"; echo; read -r -p "  Appuyez sur Entrée pour fermer." _; exit 1; }
[ -f scripts/serveur.mjs ] || fin "Le dossier du jeu est incomplet. Décompressez tout le fichier zip, puis relancez."
if ! command -v node >/dev/null 2>&1; then
  open "https://nodejs.org" 2>/dev/null
  fin "Il manque Node.js. Installez la version LTS depuis la page qui vient de s'ouvrir, puis relancez ce fichier."
fi
[ "$(node -p 'parseInt(process.versions.node)')" -ge 20 ] || fin "Votre version de Node.js est trop ancienne. Installez la version LTS depuis https://nodejs.org, puis relancez."
OUVRIR=1 exec node scripts/serveur.mjs
