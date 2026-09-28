#!/usr/bin/env bash
# Instala (ou atualiza) as skills do dkw-blog no Codex.
#
#   git clone https://github.com/Dev-DKW-System/claude-plugins ~/.dkw-plugins && bash ~/.dkw-plugins/codex/install.sh
#   bash ~/.dkw-plugins/codex/install.sh     # atualizar depois
#
# As skills vivem em plugins/dkw-blog/skills (a mesma fonte do plugin do Claude Code). Aqui elas são
# copiadas para ~/.agents/skills/dkw-blog-<nome>, com o nome e a forma de chamar do Codex ($dkw-blog-<nome>).
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="${CODEX_SKILLS_DIR:-$HOME/.agents/skills}"
SRC="$REPO/plugins/dkw-blog/skills"

if [ -z "${DKW_NO_PULL:-}" ] && git -C "$REPO" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  git -C "$REPO" pull -q --ff-only || echo "aviso: não consegui atualizar $REPO — instalando a versão que está lá"
fi

mkdir -p "$DEST"
for skill in configurar escrever publicar; do
  out="$DEST/dkw-blog-$skill"
  rm -rf "$out"
  cp -R "$SRC/$skill" "$out"
  sed -i.bak \
    -e "s#^name: \"$skill\"#name: \"dkw-blog-$skill\"#" \
    -e 's#/dkw-blog:\([a-z]*\)#$dkw-blog-\1#g' \
    -e 's#\.\./publicar/#../dkw-blog-publicar/#g' \
    "$out/SKILL.md"
  rm -f "$out/SKILL.md.bak"
  echo "ok  $out"
done

version=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$REPO/plugins/dkw-blog/.claude-plugin/plugin.json" | head -1)
echo
echo "dkw-blog $version instalado para o Codex. Reinicie o Codex e comece por \$dkw-blog-configurar."
