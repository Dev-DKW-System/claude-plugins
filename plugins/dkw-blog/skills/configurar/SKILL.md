---
name: "configurar"
description: "Prepara a máquina para usar o plugin dkw-blog: confere e instala o Node, confere o Google Chrome e faz o login no Sanity, deixando tudo pronto para /dkw-blog:escrever e /dkw-blog:publicar. Uso: /dkw-blog:configurar"
user-invocable: true
---

# Skill: /dkw-blog:configurar

Deixa a máquina pronta em uma conversa. Quem usa pode não ser dev: explique em uma frase o que vai
fazer antes de cada etapa, sem jargão.

**Script de conferência:** `../publicar/scripts/check.sh`, a partir da pasta onde está este SKILL.md
(`<scripts>` nos comandos). É bash puro — roda antes de o Node existir.

Os scripts acessam a internet (API do Sanity, sitemap, fontes da capa) e gravam em `~/.cache/dkw-blog` e `~/.config/sanity`. Se o seu ambiente roda comandos em sandbox (o Codex, por padrão), peça permissão para rodá-los fora dele — dentro do sandbox eles falham por falta de rede.

```bash
bash <scripts>/check.sh
```

Cada linha diz `OK` ou `FALTA` para `node`, `chrome` e `sanity`. Tudo `OK` → diga que está pronto e
mostre como usar (`/dkw-blog:escrever <tema>`). Senão, resolva **só o que falta**, na ordem abaixo.

**Antes de instalar qualquer coisa, peça um ok único** listando o que vai instalar e como
("vou instalar o Node 22 pelo Homebrew e o Google Chrome"). Instalar é mudança no computador da pessoa.

---

## 1. Node (22 ou mais novo)

| Sistema | Como |
| --- | --- |
| macOS com Homebrew (`command -v brew`) | `brew install node` |
| macOS sem Homebrew, ou Linux | nvm, sem senha de administrador (abaixo) |
| Windows | `winget install OpenJS.NodeJS.LTS` e peça para reabrir o terminal |

nvm — pegue a versão atual em vez de fixar uma:

```bash
v=$(curl -s https://api.github.com/repos/nvm-sh/nvm/releases/latest | sed -n 's/.*"tag_name": *"\(v[^"]*\)".*/\1/p')
curl -fsSL "https://raw.githubusercontent.com/nvm-sh/nvm/$v/install.sh" | bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm install --lts && nvm alias default 'lts/*'
```

Depois do nvm, cada comando `node` desta conversa precisa do mesmo `export NVM_DIR=… && . "$NVM_DIR/nvm.sh"`
antes, porque o terminal do agente não recarrega o perfil. Em conversas novas funciona sozinho.

**Nunca** instale com `sudo` e nunca peça senha de administrador — se o único caminho exigir,
pare e diga à pessoa o que baixar (nodejs.org, versão LTS).

## 2. Google Chrome

É o que desenha a capa do post.

| Sistema | Como |
| --- | --- |
| macOS com Homebrew | `brew install --cask google-chrome` |
| Outros | Peça para instalar por google.com/chrome e avisar quando terminar |

Chrome instalado fora do caminho padrão (o `check.sh` avisa): a pessoa define `CHROME_PATH` com o
caminho que ele mostrou — ofereça adicionar a linha `export CHROME_PATH="…"` ao `~/.zshrc` (ou
`~/.bashrc`) e peça o ok antes de editar.

## 3. Login no Sanity

Pergunte **com qual conta a pessoa aceitou o convite do Sanity**: Google, GitHub ou e-mail e senha.
Ela ainda não recebeu convite → pare aqui: explique que um administrador precisa convidá-la como
**Editor** no projeto do site (sanity.io/manage → Members → Invite) e que depois é só rodar
`/dkw-blog:configurar` de novo.

Com a resposta, rode o login — ele abre o navegador e espera a pessoa confirmar lá:

```bash
npx -y sanity@latest login --provider google     # ou github
npx -y sanity@latest login --provider sanity     # e-mail e senha
```

Avise antes: "vai abrir uma página no navegador; entre com a conta do convite e volte aqui". Use um
tempo de espera longo (até 5 minutos). Se o comando não puder abrir o navegador ou travar, peça para a
pessoa rodar `npx sanity login` num terminal dela (no Claude Code, digitar `! npx sanity login` no prompt faz isso).

## 4. Conferir

Rode o `check.sh` de novo. Tudo `OK` → pronto; diga como começar:

- `/dkw-blog:escrever <tema>` — a IA escreve, gera a capa e publica depois do ok;
- `/dkw-blog:publicar` — publica um rascunho escrito à mão no Sanity Studio.

`FALTA sanity … não tem acesso ao projeto` depois do login = a conta logada não é a do convite, ou o
convite não foi aceito. Peça para conferir o e-mail do convite e refazer o login com essa conta.
