# Estrutura e tom dos posts do blog

Extraído dos cinco posts publicados em agosto/2026 (`api-oficial-whatsapp`, `crm-white-label`,
`agente-de-ia-whatsapp`, `automacao-instagram`, `funil-de-vendas-whatsapp`). Todo post novo segue o mesmo
esqueleto para o blog ler como uma série, não como textos soltos.

## Números do padrão

| Medida | Faixa observada | Regra |
| --- | --- | --- |
| Corpo | 410–590 palavras | 400–600 |
| Título | 60–73 caracteres | ≤ 70 (o schema aceita 90; acima de 70 trunca na SERP) |
| Resumo | 139–159 caracteres | ≤ 160 (vira meta description; o schema aceita 200) |
| Seções H2 | 4–6 | 4–6 |
| H3 | 0–4, numerados (`### 1. …`) | só dentro de uma H2 que enumera requisitos/etapas |
| Links internos | 2–5 | 2–5, caminho relativo com barra final |
| Listas | 1–3 por post | itens curtos, `**Termo** — explicação;` |

## Esqueleto

```
[Abertura — 1 parágrafo]
A dor, em cena concreta ("dezenas de conversas abertas, leads esquecidos…") + a promessa do texto
("Este guia separa o que é real do que é marketing"). Sem "neste artigo vamos ver".

## [Conceito] — o que é / por que acontece
1–2 parágrafos. Define o termo da keyword em linguagem de negócio. Se houver comparação
(oficial × não-oficial, chatbot × agente), é aqui.

## [Critérios / etapas / motivos]
Lista com 4–6 itens `**Termo** — explicação;`. Ou H3 numerados quando cada item pede um parágrafo.

## [Como funciona na prática]
É a seção onde a DKW System entra como exemplo — uma ou duas vezes no post, sempre com o que a
plataforma faz de verdade e um link para a página do produto (/crm/, /agente-de-ia/, /automacoes/,
/atendimento/, /white-label/).

## [O que não fazer / o que ainda é hype / o que medir]
A seção de honestidade: limites, erros comuns, o que desconfiar. É o que diferencia o blog de panfleto.

[Fechamento — 1 parágrafo ou citação]
Ou um parágrafo com CTA e link ("Conheça os detalhes em dkwsystem.com/white-label"), ou uma
`> citação` institucional (Meta Business Partner, via oficial). Nunca os dois.
```

## Tom

- **Segunda pessoa, direto, frase curta.** "Funil em ferramenta separada do WhatsApp morre em uma semana."
- **Concreto acima de conceitual.** Nome de etapa, exemplo de mensagem, o que acontece depois do clique.
- **Honesto sobre limites.** Os posts publicados dizem "IA sem gestão degrada", "o barato custa caro no dia
  em que o número cai", "menos etapas é melhor que mais". Um post sem uma frase dessas está errado.
- **A plataforma é exemplo, não protagonista.** Ela aparece em 1–2 seções, sempre depois do conceito.
  "Na DKW System, …" é a construção padrão; nunca "a melhor plataforma", nunca superlativo.
- **Zero emoji, zero jargão de LinkedIn** ("game changer", "alavancar", "sinergia"), zero pergunta retórica em
  série, zero promessa absoluta.
- Travessão com espaços (` — `), aspas simples para termos citados ('digite 1 para vendas'), números com
  ponto de milhar (1.000) e vírgula decimal (1,5 bilhão).

## SEO e LLMs

- Keyword no **início do título** e na primeira frase da abertura; variações nas H2 (a H2 pode ser a
  pergunta que a pessoa faria: "Por que números de WhatsApp são banidos").
- Resumo escrito como meta description: verbo + benefício, sem "neste post".
- Cada H2 responde uma pergunta completa sozinha — é o trecho que LLMs e o Google citam.
- Links internos com texto âncora descritivo ("funil do CRM", "API oficial do WhatsApp"), nunca "clique aqui".
- Um link para post existente quando o tema encosta (o publicador confere se o slug existe).
- Sem link externo, salvo documentação oficial da Meta quando indispensável.

## Markdown que o publicador entende

Parágrafos separados por linha em branco · `##` e `###` · listas `- ` e `1. ` · `> ` citação ·
`**negrito**` · `_itálico_` · `` `código` `` · `[texto](/caminho/)`. **Não** use tabela, imagem, HTML, H1
ou `#### `. Um bloco `<!-- fontes -->` no fim do arquivo é ignorado na publicação e serve para registrar de
onde saiu cada afirmação sobre produto.

## Exemplos dos posts publicados

Abertura (funil): *"Todo mundo que vende pelo WhatsApp conhece a cena: dezenas de conversas abertas, leads
quentes esquecidos embaixo de mensagens novas, follow-up que depende da memória do vendedor. O problema não é
o canal — é vender sem funil."*

Item de lista (API oficial): *"**Automação não-oficial** — bibliotecas que simulam o app violam os termos de
uso e têm padrão de tráfego detectável;"*

Plataforma como exemplo (agente): *"Na DKW System o modelo é BYOK (bring your own key): você usa sua própria
chave da OpenAI, Anthropic ou Google e paga o consumo direto ao provedor, com o painel da plataforma mostrando
tokens e custo por empresa."*

Honestidade (agente): *"Desconfie de promessas de 'operação 100% autônoma'. Boas operações combinam IA com
calibragem humana."*

Fechamento em citação (API oficial): *"> A DKW System é Meta Business Partner e opera a integração oficial do
WhatsApp e do Instagram — com as alternativas não-oficiais disponíveis para quem precisa delas, na mesma
plataforma e com transparência sobre o risco de cada via."*

## Capas

Mesma linguagem visual para todos: fundo preto→verde (o gradiente do ícone DKW), logo branco, pílula
`BLOG`, categoria em Space Mono verde, título em Inter 800 (até 3 linhas), selo Meta Business Partners,
ilustração à direita com chips brancos e ícones lucide em `#00E676`. Ilustrações prontas: `whatsapp`
(ícone + escudo), `instagram` (comentário → Direct → card no CRM), `agente` (robô + ações), `white-label`
(janela "SUA MARCA"), `funil` (etapas afunilando), `default` (balão de conversa + chips genéricos).
