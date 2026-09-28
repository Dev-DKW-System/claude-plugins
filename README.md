# Plugins do Claude Code — DKW System

## Instalar

```bash
claude plugin marketplace add Dev-DKW-System/claude-plugins
claude plugin install dkw-blog@dkw
```

Ou, dentro do Claude Code: `/plugin marketplace add Dev-DKW-System/claude-plugins` e `/plugin install dkw-blog@dkw`.

Atualizar depois: `claude plugin marketplace update dkw && claude plugin update dkw-blog@dkw`.

## dkw-blog

`/dkw-blog:publicar` — publica no blog do dkwsystem.com o artigo que alguém escreveu no Sanity Studio:
revisa contra as regras do blog, gera a capa 16:9 no estilo da marca e publica.

Precisa, uma vez por máquina:

- ser membro do projeto Sanity do site e rodar `npx sanity login`;
- Google Chrome instalado (renderiza a capa; fora do macOS, defina `CHROME_PATH`);
- Node 22+.

Quem só **escreve** o artigo não instala nada — o guia dessa pessoa está em
`plugins/dkw-blog/skills/publicar/reference/para-quem-escreve.md`.
