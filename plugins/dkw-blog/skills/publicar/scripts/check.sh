#!/usr/bin/env bash
# Confere o que o plugin dkw-blog precisa na máquina. Em bash, porque roda antes de o Node existir.
# Uma linha por item: "OK <item> <detalhe>" ou "FALTA <item> <o que fazer>". Sai com 1 se faltar algo.
#
#   bash <skill>/scripts/check.sh
missing=0
ok() { echo "OK    $1  $2"; }
miss() { echo "FALTA $1  $2"; missing=1; }

if command -v node >/dev/null 2>&1; then
  major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null)
  if [ "${major:-0}" -ge 22 ]; then ok node "$(node -v)"; else miss node "versão $(node -v) — precisa da 22 ou mais nova"; fi
else
  miss node "não instalado"
fi

chrome="${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
if [ -x "$chrome" ]; then ok chrome "$chrome"
elif command -v google-chrome >/dev/null 2>&1; then miss chrome "achado em $(command -v google-chrome) — defina CHROME_PATH com esse caminho"
else miss chrome "não instalado"; fi

cfg="$HOME/.config/sanity/config.json"
token="${SANITY_TOKEN:-}"
[ -z "$token" ] && [ -f "$cfg" ] && token=$(sed -n 's/.*"authToken"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$cfg" | head -1)
if [ -z "$token" ]; then
  miss sanity "sem login — rode o login do Sanity"
else
  code=$(curl -s -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $token" https://api.sanity.io/v2021-06-07/projects/xmyz4y2g)
  case "$code" in
    200) ok sanity "login ativo e com acesso ao projeto do blog" ;;
    401) miss sanity "login expirado — rode o login do Sanity de novo" ;;
    000) miss sanity "sem internet para conferir o acesso" ;;
    *)   miss sanity "a conta logada não tem acesso ao projeto do blog (HTTP $code) — peça o convite de Editor" ;;
  esac
fi

exit $missing
