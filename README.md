# Plugins de IA — DKW System

Funcionam no **Claude Code** e no **Codex**. As skills são as mesmas; muda só a instalação e a forma
de chamar (`/dkw-blog:escrever` no Claude, `$dkw-blog-escrever` no Codex).

## Instalar no Claude Code

Precisa do Claude Code e de acesso à org Dev-DKW-System no GitHub.

```bash
claude plugin marketplace add Dev-DKW-System/claude-plugins
claude plugin install dkw-blog@dkw
```

Depois, no Claude Code: `/dkw-blog:configurar`. Ele confere e instala o que faltar (Node, Chrome) e faz
o login no Sanity com a conta do convite.

Atualizar depois: `claude plugin marketplace update dkw && claude plugin update dkw-blog@dkw`.

## Instalar no Codex

Precisa de acesso à org Dev-DKW-System no GitHub.

```bash
git clone https://github.com/Dev-DKW-System/claude-plugins ~/.dkw-plugins && bash ~/.dkw-plugins/codex/install.sh
```

Reinicie o Codex e rode `$dkw-blog-configurar`. Para atualizar depois: `bash ~/.dkw-plugins/codex/install.sh`.

Os scripts precisam de internet e gravam fora da pasta do projeto, então o Codex vai pedir permissão
para rodá-los fora do sandbox — é esperado.

## dkw-blog

- `/dkw-blog:escrever <tema>` — o Claude escreve o post inteiro a partir do tema (pesquisa no site para
  não inventar funcionalidade), gera a capa 16:9 no estilo da marca e publica depois do seu ok.
  Com `--publicar` no pedido, publica direto.
- `/dkw-blog:publicar` — publica um artigo que alguém escreveu à mão no Sanity Studio: revisa, gera a
  capa e publica.
- `/dkw-blog:configurar` — prepara a máquina (Node 22+, Google Chrome, login no Sanity). As outras duas
  conferem isso sozinhas e mandam para cá se faltar algo.

O login no Sanity exige um convite de **Editor** no projeto do site, feito por um administrador.

Quem só **escreve** o artigo não instala nada — o guia dessa pessoa está em
`plugins/dkw-blog/skills/publicar/reference/para-quem-escreve.md`.
