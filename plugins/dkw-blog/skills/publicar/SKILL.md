---
name: "publicar"
description: "Publica no blog do dkwsystem.com um artigo que qualquer pessoa escreveu no Sanity Studio: lê o rascunho, revisa contra as regras editoriais do blog, gera a capa 16:9 no estilo da marca e publica. Uso: /dkw-blog:publicar [slug] | capa <slug> | status"
user-invocable: true
argument-hint: "[slug do rascunho] | capa <slug> | status"
---

# Skill: /dkw-blog:publicar

Fecha o caminho entre **qualquer pessoa escrevendo um artigo** e o post no ar em
`https://www.dkwsystem.com/blog/`.

Quem escreve não precisa de agente de IA, nem do repositório, nem saber gerar capa: escreve no **Sanity
Studio** (`https://www.dkwsystem.com/studio`) e deixa como rascunho — o guia dessa parte é
`reference/para-quem-escreve.md`, feito para ser mandado direto para a pessoa.

Quem publica roda esta skill. Ela faz o que a pessoa não consegue fazer sozinha: **revisar contra as
regras do blog, gerar a thumb no estilo da marca e publicar**.

**Pré-requisitos** (confira no primeiro uso; se faltar, pare e diga o que falta):

- ser membro do projeto Sanity `xmyz4y2g` e ter feito `npx sanity login` (token em
  `~/.config/sanity/config.json`) — ou `SANITY_TOKEN` com um token *Editor* de sanity.io/manage;
- **Google Chrome** instalado, que é quem renderiza a capa (`CHROME_PATH` se não for o caminho padrão do
  macOS) e internet, porque as fontes vêm do Google Fonts;
- Node 22+ (os scripts usam só módulos nativos — nada de `npm install`).

**Onde estão os scripts:** na pasta onde está este SKILL.md. Nos
comandos abaixo, `<skill>` é essa pasta; use o caminho absoluto. As capas geradas ficam em
`~/.cache/dkw-blog/covers/` (`BLOG_COVERS_DIR` muda).

Os scripts acessam a internet (API do Sanity, sitemap, fontes da capa) e gravam em `~/.cache/dkw-blog` e `~/.config/sanity`. Se o seu ambiente roda comandos em sandbox (o Codex, por padrão), peça permissão para rodá-los fora dele — dentro do sandbox eles falham por falta de rede.

**Antes de tudo:** rode `bash <skill>/scripts/check.sh`. Se alguma linha disser `FALTA`, não siga: rode a
skill `/dkw-blog:configurar` (ou diga à pessoa para rodá-la) e volte depois.

---

## Modos

| Comando | O que faz |
| --- | --- |
| `/dkw-blog:publicar` | Lista os rascunhos e conduz o mais antigo pronto: revisão → capa → publicação |
| `/dkw-blog:publicar <slug>` | Conduz aquele rascunho |
| `/dkw-blog:publicar capa <slug>` | Só (re)gera a capa e grava no rascunho |
| `/dkw-blog:publicar status` | Lista rascunhos e publicados, com as pendências de cada um |

---

## O que a skill nunca faz

1. **Não publica com pendência aberta.** O `publish` bloqueia sozinho; não contorne com `--force`
   sem o dono do texto concordar com o que ficou fora do padrão.
2. **Não reescreve o texto da pessoa por conta própria.** Você aponta o que está fora do padrão e
   propõe a correção; quem escreveu decide. Ajuste direto só em erro objetivo (link sem barra, emoji,
   H1 no corpo) ou com o ok explícito de quem pediu a publicação.
3. **Não deixa passar funcionalidade que a plataforma não tem.** Toda frase do tipo "na DKW System
   você…" precisa de respaldo: uma página de produto do site (que já passou por revisão comercial) ou um post já publicado. Sem respaldo, não publique aquela frase:
   marque como **a confirmar** e pergunte a quem escreveu. As páginas de produto estão no ar em
   `https://www.dkwsystem.com/<produto>/` — leia a página antes de aceitar a afirmação.
4. **Não inventa número.** Os institucionais permitidos já estão no site: *Meta Business Partner*,
   *+1.000 parceiros*, *+20.000 usuários*, *1,5 bilhão de mensagens/ano*, *IA BYOK*. Resultado de
   cliente, número de mercado e preço da Meta só com fonte — na dúvida, corte.
5. **Não publica sem olhar o PNG da capa.** Gere, abra o arquivo e confira antes.

---

## Fluxo

### PASSO 1 — Ver o que há

```bash
node <skill>/scripts/blog-draft.mjs list
```

Mostra cada rascunho com autor, categoria, número de palavras, se tem capa e quantas pendências tem —
mais os posts já publicados (útil para não deixar o novo canibalizar pauta existente).

### PASSO 2 — Ler o rascunho inteiro

```bash
node <skill>/scripts/blog-draft.mjs show <slug>
```

Devolve os metadados, o corpo convertido para Markdown e o diagnóstico automático. O script já pega:
título e resumo acima do limite, autor ou categoria faltando, capa faltando, H1 no corpo, emoji, link
interno quebrado ou sem barra final, contagem de palavras e promessa absoluta.

**O que o script não pega e é seu trabalho julgar** — leia o texto de verdade:

- afirmação sobre a plataforma sem respaldo (regra 3);
- número sem fonte (regra 4);
- texto que virou panfleto: post bom é educativo, com a DKW System como exemplo concreto em uma ou duas
  seções, não no texto inteiro;
- falta da seção de honestidade (limites reais, o que desconfiar) — é o que separa conteúdo de anúncio;
- tom: segunda pessoa, frases curtas, sem jargão de LinkedIn;
- título que não começa pela palavra que a pessoa digitaria no Google.

Traga ao usuário o que precisa mudar, em lista curta. Correções objetivas você pode aplicar:

```bash
node <skill>/scripts/blog-draft.mjs set <slug> --author "Equipe DKW System" --category guias
node <skill>/scripts/blog-draft.mjs set <slug> --title "..." --excerpt "..."
node <skill>/scripts/blog-draft.mjs authors      # nomes aceitos em --author
node <skill>/scripts/blog-draft.mjs categories   # guias | novidades | casos-de-sucesso | tecnologia
```

Mudança no corpo do texto é feita por quem escreveu, no Studio (o link sai no `show`).

### PASSO 3 — Capa

A capa sempre sai do gerador da marca — nunca imagem de banco, nunca print de tela. Título e categoria
vêm do próprio rascunho; você escolhe **a ilustração**:

```bash
# tema que já tem ilustração pronta: whatsapp | instagram | agente | white-label | funil
node <skill>/scripts/blog-draft.mjs cover <slug> --illus whatsapp --alt "..."

# tema novo: monte a ilustração com um ícone e até 3 chips
node <skill>/scripts/blog-draft.mjs cover <slug> --icon clock \
  --chip "Primeira resposta em minutos" --chip "Fila por setor" --alt "..."

node <skill>/scripts/blog-cover.mjs --icons   # catálogo de ícones
```

Como escolher:

- **ícone** — o substantivo central do post (`clock` para tempo de resposta, `funnel` para funil,
  `bot` para IA, `users` para equipe, `chart` para métrica, `shield` para segurança/bloqueio,
  `whatsapp`/`instagram` quando o canal é o assunto);
- **chips** — 2 (ou no máximo 3) promessas curtas do post, até ~30 caracteres, na linguagem do leitor,
  sem promessa absoluta. São o que o post entrega, não slogan;
- **alt** — descreve a ilustração para leitor de tela.

Abra o PNG gerado (`~/.cache/dkw-blog/covers/<slug>.png`) e confira: título em até 3 linhas,
nada cortado, chips legíveis em 400px de largura, que é o tamanho do card na listagem. Não serviu, rode
de novo com outro ícone ou outros chips — o comando sobrescreve.

### PASSO 4 — Publicar

```bash
node <skill>/scripts/blog-draft.mjs publish <slug> --dry-run   # valida sem aplicar
node <skill>/scripts/blog-draft.mjs publish <slug>
```

Publicar cria o documento definitivo e apaga o rascunho. O webhook do Sanity revalida o site em
segundos. **Publicar é ação externa e pública: confirme com o usuário antes**, a não ser que ele já
tenha pedido para publicar.

### PASSO 5 — Verificar

```bash
curl -sI https://www.dkwsystem.com/blog/<slug>/ | head -1        # espera 200
curl -s https://www.dkwsystem.com/llms.txt | grep <slug>         # o post entrou no índice para LLMs
```

Se em um minuto não subiu, veja as entregas do webhook em sanity.io/manage → API → Webhooks (a URL
precisa terminar com barra).

### PASSO 6 — Reportar

Uma linha com: título, categoria, palavras, links internos, ilustração usada, publicado ou não, e a
lista do que ficou **a confirmar**. Se o texto contradiz uma página do site, diga separadamente — isso
é problema do site, não do post.

---

## Referências

- `reference/para-quem-escreve.md` — o guia para mandar para quem vai escrever no Studio
- `scripts/blog-draft.mjs` — lista, lê, valida, capa e publicação (fala direto com a API do Sanity)
- `scripts/blog-cover.mjs` — gerador da capa 16:9 (imagens de marca em `assets/`)
- limites de título (90) e resumo (200) vêm do schema `post` do Sanity, no repo `dkw-system-site`
