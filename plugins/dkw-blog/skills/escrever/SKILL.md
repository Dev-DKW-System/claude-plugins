---
name: "escrever"
description: "Escreve e publica um post do blog do dkwsystem.com a partir de um tema: pauta, pesquisa no site para não inventar funcionalidade, texto no padrão do blog, capa 16:9 no estilo da marca e publicação no Sanity — sem ninguém editar nada no Studio. Uso: /dkw-blog:escrever <tema ou pauta> [--publicar]"
user-invocable: true
argument-hint: "<tema ou pauta> [--publicar]"
---

# Skill: /dkw-blog:escrever

Você escreve o post inteiro e o coloca no ar em `https://www.dkwsystem.com/blog/`. A pessoa só diz o
tema; ela não abre o Sanity Studio em nenhum momento.

O blog é porta de entrada de SEO e de citação por outras IAs. O leitor é quem **decide** (dono de
negócio, gestor de vendas ou atendimento, agência que pode virar parceira), não quem opera a tela.
É conteúdo educativo com a DKW System como exemplo concreto — nunca panfleto.

**Scripts:** ficam na skill irmã `publicar` — a pasta `../publicar/scripts/`, a partir da pasta onde está
este SKILL.md. Nos comandos, `<scripts>` é esse caminho absoluto. Pré-requisitos (login do Sanity,
Chrome, Node 22+) são os mesmos da `publicar`: confira no primeiro uso e, se faltar algo, pare e diga o quê.

Os scripts acessam a internet (API do Sanity, sitemap, fontes da capa) e gravam em `~/.cache/dkw-blog` e `~/.config/sanity`. Se o seu ambiente roda comandos em sandbox (o Codex, por padrão), peça permissão para rodá-los fora dele — dentro do sandbox eles falham por falta de rede.

**Antes de tudo:** rode `bash <scripts>/check.sh`. Se alguma linha disser `FALTA`, não siga: rode a
skill `/dkw-blog:configurar` (ou diga à pessoa para rodá-la) e volte depois.

---

## As regras que não se negociam

1. **Nunca afirmar funcionalidade que a plataforma não tem.** Toda frase "na DKW System você…" precisa
   de fonte no site publicado: `https://www.dkwsystem.com/llms.txt` (resumo de cada produto), a página
   do produto (`/crm/`, `/atendimento/`, `/agente-de-ia/`, `/automacoes/`, `/white-label/`) ou um post
   já publicado (`/llms-full.txt` traz todos na íntegra). Leia a página de verdade — não deduza pelo
   nome. Sem fonte, a frase não entra: pergunte à pessoa se a plataforma faz aquilo e, se ela não
   souber, corte.
2. **Só números com fonte.** Os institucionais já usados no site: *Meta Business Partner*,
   *+1.000 parceiros*, *+20.000 usuários*, *1,5 bilhão de mensagens/ano*, *IA BYOK (chave do próprio
   cliente)*. Resultado de cliente, número de mercado e preço da Meta, não — preços mudam; regra estável
   (janela de 24h, templates aprovados, categorias de conversa) pode.
3. **Sem canibalizar pauta.** Tema já coberto por um post publicado vira link interno, não post novo.
   Diga isso à pessoa e proponha outro ângulo.
4. **Estrutura e tom fixos** (`reference/estrutura-post.md`): abertura com a dor → 4 a 6 seções H2 →
   uma ou duas com a plataforma como exemplo → uma seção honesta de limites → fechamento com CTA ou
   citação institucional. 400–600 palavras. Segunda pessoa, frases curtas, zero emoji, zero promessa
   absoluta.
5. **Publicar é ação pública.** Sem `--publicar` no pedido, mostre o texto final e a capa e **peça o ok**
   antes do `publish`. Com `--publicar`, publique direto — mas nunca com pendência aberta na validação.

---

## Fluxo

### PASSO 1 — Pauta

```bash
node <scripts>/blog-draft.mjs list          # publicados e rascunhos
curl -s https://www.dkwsystem.com/llms.txt  # produtos e posts, com resumo
```

Defina: **palavra-chave** (o que a pessoa digitaria no Google), **categoria** (`guias`, `novidades`,
`casos-de-sucesso` — só com números de fonte —, `tecnologia`), **título** (palavra-chave no início,
≤ 70 caracteres, padrão `Tema: promessa concreta`), **slug** (3–5 palavras, minúsculas e hífens) e
**resumo** (1–2 frases, ≤ 160 caracteres, começando com verbo). Escolha 2 a 5 páginas do site/blog
para linkar.

### PASSO 2 — Pesquisar antes de escrever

Leia as páginas de produto ligadas ao tema e os posts vizinhos (`curl -s <url>` ou a ferramenta de
busca da web). Anote a frase do site que sustenta cada afirmação sobre a plataforma. Contexto de mercado,
só o que você sabe com segurança e que não envelhece em meses.

### PASSO 3 — Escrever

Siga `reference/estrutura-post.md` e o esqueleto de `templates/post.md`. Salve em
`~/.cache/dkw-blog/posts/<slug>.md`. O conversor entende só: parágrafos, `##`/`###`, listas `-` e `1.`,
citação `>`, `**negrito**`, `_itálico_`, `` `código` `` e `[texto](href)` — sem tabela, sem imagem, sem
HTML. Links internos: caminho relativo com barra final (`/crm/`, `/blog/api-oficial-whatsapp/`).
Autor: `Equipe DKW System`, a menos que a pessoa diga outro nome cadastrado (`authors` lista).
Termine com o bloco `<!-- fontes -->` — é ignorado na publicação.

### PASSO 4 — Rascunho, capa e revisão

```bash
node <scripts>/blog-draft.mjs create ~/.cache/dkw-blog/posts/<slug>.md
node <scripts>/blog-draft.mjs cover <slug> --icon <nome> --chip "..." --chip "..." --alt "..."
node <scripts>/blog-draft.mjs show <slug>
```

Capa: se o tema já tem ilustração pronta, use `--illus whatsapp | instagram | agente | white-label |
funil` no lugar de `--icon`/`--chip`. Senão, escolha o ícone pelo substantivo central do post
(`node <scripts>/blog-cover.mjs --icons` lista) e 2 chips curtos (até ~30 caracteres) com o que o post
entrega. **Abra o PNG** (`~/.cache/dkw-blog/covers/<slug>.png`) e confira: título em até 3 linhas,
nada cortado. Não serviu, gere de novo.

O `show` roda a validação. Pendência → corrija o `.md`, rode `create` de novo com `--force` (substitui o
rascunho) e refaça o `cover`. Não contorne a validação.

### PASSO 5 — Publicar

Sem `--publicar`: mostre à pessoa o título, o resumo, o texto e a capa, e espere o ok.

```bash
node <scripts>/blog-draft.mjs publish <slug> --dry-run
node <scripts>/blog-draft.mjs publish <slug>
```

### PASSO 6 — Verificar e reportar

```bash
curl -sI https://www.dkwsystem.com/blog/<slug>/ | head -1   # 200 em até ~1 minuto
```

Reporte em uma linha: título, link, categoria, palavras, links internos, ilustração usada. Se alguma
afirmação ficou de fora por falta de fonte, diga qual. Se não publicou, dê o link do rascunho no Studio
(o `show` imprime).
