// Publica no blog os rascunhos escritos por qualquer pessoa no Sanity Studio.
//
//   node <skill>/scripts/blog-draft.mjs list
//   node <skill>/scripts/blog-draft.mjs create <arquivo.md> [--force]     # rascunho a partir de Markdown
//   node <skill>/scripts/blog-draft.mjs show <slug>
//   node <skill>/scripts/blog-draft.mjs cover <slug> --icon bot --chip "..." --chip "..." [--alt "..."]
//   node <skill>/scripts/blog-draft.mjs publish <slug> [--dry-run]
//   node <skill>/scripts/blog-draft.mjs set <slug> [--author "Nome"] [--category guias] [--title "..."] [--excerpt "..."]
//   node <skill>/scripts/blog-draft.mjs authors | categories
//
// Auth: token do `npx sanity login` (~/.config/sanity/config.json) ou SANITY_TOKEN (role Editor).
// O rascunho vive em drafts.<id>; publicar cria o documento sem o prefixo e apaga o rascunho.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, join } from "node:path";
import { homedir } from "node:os";
import { parseFrontmatter, markdownToPortableText } from "./markdown.mjs";

const PROJECT = "xmyz4y2g";
const DATASET = "production";
const API = `https://${PROJECT}.api.sanity.io/v2026-08-07`;
const SKILL = resolve(import.meta.dirname, "..");
const COVERS = process.env.BLOG_COVERS_DIR ?? join(homedir(), ".cache", "dkw-blog", "covers");
const SITE = "https://www.dkwsystem.com";
const STUDIO = `${SITE}/studio/structure/post;`;

const cfg = `${process.env.HOME}/.config/sanity/config.json`;
const token = process.env.SANITY_TOKEN ?? (existsSync(cfg) ? JSON.parse(readFileSync(cfg, "utf8")).authToken : null);
if (!token) {
  console.error("Sem token do Sanity. Rode `npx sanity login` (precisa ser membro do projeto) ou defina SANITY_TOKEN.");
  process.exit(1);
}
const auth = { Authorization: `Bearer ${token}` };

async function query(q, params = {}) {
  const res = await fetch(`${API}/data/query/${DATASET}?perspective=raw`, {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, params }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`query: ${res.status} ${JSON.stringify(json)}`);
  return json.result;
}

async function mutate(mutations, { dryRun = false } = {}) {
  const res = await fetch(`${API}/data/mutate/${DATASET}?returnIds=true${dryRun ? "&dryRun=true" : ""}`, {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ mutations }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`mutate: ${res.status} ${JSON.stringify(json)}`);
  return json;
}

// ---------- Portable Text → Markdown ----------
function inline(child, markDefs) {
  let text = child.text ?? "";
  for (const mark of child.marks ?? []) {
    if (mark === "strong") text = `**${text}**`;
    else if (mark === "em") text = `_${text}_`;
    else if (mark === "code") text = `\`${text}\``;
    else {
      const def = markDefs.find((d) => d._key === mark);
      if (def?._type === "link") text = `[${text}](${def.href})`;
    }
  }
  return text;
}

function toMarkdown(blocks = []) {
  const out = [];
  for (const b of blocks) {
    if (b._type === "image") { out.push({ kind: "image", text: `![${b.alt ?? ""}](imagem no corpo do post)` }); continue; }
    if (b._type !== "block") { out.push({ kind: "other", text: `<bloco "${b._type}" que o blog não renderiza>` }); continue; }
    const text = (b.children ?? []).map((c) => inline(c, b.markDefs ?? [])).join("");
    if (b.listItem === "bullet") out.push({ kind: "list", text: `- ${text}` });
    else if (b.listItem === "number") out.push({ kind: "list", text: `1. ${text}` });
    else if (b.style === "blockquote") out.push({ kind: "quote", text: `> ${text}` });
    else if (/^h[1-6]$/.test(b.style ?? "")) out.push({ kind: "heading", text: `${"#".repeat(+b.style[1])} ${text}` });
    else out.push({ kind: "p", text });
  }
  return out
    .map((b, i) => (i > 0 && b.kind === "list" && out[i - 1].kind === "list" ? `\n${b.text}` : `\n\n${b.text}`))
    .join("")
    .trim();
}

// ---------- rotas reais do site (para validar link interno) ----------
// Vêm do sitemap publicado: o plugin roda sem o clone do site.
async function sitePaths() {
  const res = await fetch(`${SITE}/sitemap-0.xml`);
  if (!res.ok) throw new Error(`sitemap: ${res.status} — sem ele não dá para validar os links internos`);
  const xml = await res.text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  return [...new Set([...paths, "/blog/"])];
}

// ---------- validação ----------
const EMOJI = /\p{Extended_Pictographic}/u;
const ABSOLUTE = /\b(100%|nunca mais|garantid[oa]|sem nenhum esforço|totalmente autônom[oa]|zero erro)\b/i;

function links(body = []) {
  return body.flatMap((b) => (b.markDefs ?? []).filter((d) => d._type === "link").map((d) => d.href ?? ""));
}

function words(body = []) {
  return body
    .filter((b) => b._type === "block")
    .flatMap((b) => (b.children ?? []).map((c) => c.text ?? ""))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
}

function validate(post, { publishedSlugs, routes }) {
  const errors = [];
  const warnings = [];
  const body = post.body ?? [];
  const text = body.flatMap((b) => (b.children ?? []).map((c) => c.text ?? "")).join(" ");

  if (!post.title) errors.push("sem título");
  else if (post.title.length > 90) errors.push(`título com ${post.title.length} caracteres (o schema corta em 90)`);
  else if (post.title.length > 70) warnings.push(`título com ${post.title.length} caracteres — o Google corta perto de 70`);

  if (!post.slug?.current) errors.push("sem slug (URL)");
  if (!post.excerpt) errors.push("sem resumo (vira a meta description)");
  else if (post.excerpt.length > 200) errors.push(`resumo com ${post.excerpt.length} caracteres (o schema corta em 200)`);
  else if (post.excerpt.length > 160) warnings.push(`resumo com ${post.excerpt.length} caracteres — o Google corta perto de 160`);

  if (!post.author?._ref) errors.push("sem autor (campo obrigatório)");
  if (!post.categories?.length) errors.push("sem categoria");
  if (!body.length) errors.push("corpo vazio");
  if (!post.mainImage?.asset?._ref) errors.push("sem capa — gere com `cover <slug>`");
  else if (!post.mainImage.alt) warnings.push("capa sem texto alternativo");

  if (body.some((b) => b.style === "h1")) errors.push("há título H1 no corpo — o H1 da página já é o título do post; use H2");
  if (EMOJI.test(`${post.title ?? ""} ${post.excerpt ?? ""} ${text}`)) errors.push("há emoji no texto — o blog não usa emoji");
  if (body.some((b) => b._type === "image")) warnings.push("há imagem no corpo — os posts do blog não usam imagem no meio do texto");

  const internal = [];
  for (const href of links(body)) {
    if (/^https?:\/\//.test(href)) {
      if (href.startsWith(SITE)) errors.push(`link para o próprio site em URL absoluta (${href}) — use caminho relativo`);
      continue;
    }
    if (!href.startsWith("/")) { errors.push(`link "${href}" não é caminho relativo nem URL completa`); continue; }
    internal.push(href);
    const path = href.split(/[?#]/)[0];
    const withSlash = path.endsWith("/") ? path : `${path}/`;
    const known = routes.includes(withSlash) || publishedSlugs.some((s) => withSlash === `/blog/${s}/`);
    if (!known) errors.push(`link interno "${href}" aponta para uma página que não existe`);
    else if (path !== withSlash) errors.push(`link interno "${href}" sem barra final — o site redireciona (308) sem ela`);
  }
  if (internal.length < 2) warnings.push(`${internal.length} link(s) interno(s) — o padrão do blog é de 2 a 5`);
  if (internal.length > 5) warnings.push(`${internal.length} links internos — o padrão do blog é de 2 a 5`);

  const n = words(body);
  if (n < 400) warnings.push(`${n} palavras — os posts do blog têm de 400 a 600`);
  if (n > 800) warnings.push(`${n} palavras — os posts do blog têm de 400 a 600`);
  const absolute = ABSOLUTE.exec(text);
  if (absolute) warnings.push(`promessa absoluta ("${absolute[0]}") — o blog não promete resultado garantido`);

  return { errors, warnings, words: n, internal };
}

// ---------- busca ----------
const POST = `{_id,_type,_rev,title,slug,excerpt,author,categories,publishedAt,body,mainImage,
  "authorName": author->name, "categoryTitles": categories[]->title, "categorySlugs": categories[]->slug.current}`;

async function findDraft(slug) {
  const draft = await query(`*[_type == "post" && slug.current == $slug && _id in path("drafts.**")][0]${POST}`, { slug });
  if (draft) return draft;
  const published = await query(`*[_type == "post" && slug.current == $slug && !(_id in path("drafts.**"))][0]${POST}`, { slug });
  if (published) throw new Error(`"${slug}" já está publicado e não tem rascunho aberto. Edite no Studio (${STUDIO}${published._id}) e rode de novo.`);
  throw new Error(`Nenhum rascunho com slug "${slug}". Rode \`list\` para ver os abertos.`);
}

async function context() {
  const publishedSlugs = await query(`*[_type == "post" && !(_id in path("drafts.**"))].slug.current`);
  return { publishedSlugs: publishedSlugs ?? [], routes: await sitePaths() };
}

// ---------- comandos ----------
async function cmdList() {
  const ctx = await context();
  const drafts = await query(`*[_type == "post" && _id in path("drafts.**")]|order(_createdAt desc)${POST}`);
  console.log(`Rascunhos no Studio: ${drafts.length}\n`);
  for (const d of drafts) {
    const v = validate(d, ctx);
    const state = v.errors.length ? `${v.errors.length} pendência(s)` : "pronto para publicar";
    console.log(`• ${d.slug?.current ?? "(sem slug)"} — ${d.title ?? "(sem título)"}`);
    console.log(`  ${d.authorName ?? "sem autor"} · ${(d.categoryTitles ?? []).join(", ") || "sem categoria"} · ${v.words} palavras · ${d.mainImage ? "com capa" : "SEM CAPA"} · ${state}`);
    console.log(`  ${STUDIO}${d._id}`);
  }
  const published = await query(`*[_type == "post" && !(_id in path("drafts.**"))]|order(publishedAt desc){title,"slug":slug.current,publishedAt}`);
  console.log(`\nPublicados: ${published.length}`);
  for (const p of published) console.log(`  ${(p.publishedAt ?? "").slice(0, 10)}  /blog/${p.slug}/  ${p.title}`);
}

async function cmdShow(slug) {
  const ctx = await context();
  const d = await findDraft(slug);
  const v = validate(d, ctx);
  console.log(`título:     ${d.title ?? "—"}`);
  console.log(`slug:       ${d.slug?.current ?? "—"}  →  ${SITE}/blog/${d.slug?.current ?? ""}/`);
  console.log(`resumo:     ${d.excerpt ?? "—"}`);
  console.log(`autor:      ${d.authorName ?? "—"}`);
  console.log(`categoria:  ${(d.categoryTitles ?? []).join(", ") || "—"}`);
  console.log(`capa:       ${d.mainImage?.asset?._ref ? `sim (alt: ${d.mainImage.alt ?? "—"})` : "não"}`);
  console.log(`palavras:   ${v.words}   links internos: ${v.internal.join(", ") || "nenhum"}`);
  console.log(`studio:     ${STUDIO}${d._id}`);
  console.log(`\n--- corpo (markdown) ---\n${toMarkdown(d.body)}\n--- fim ---\n`);
  report(v);
}

function report(v) {
  if (v.errors.length) {
    console.log("Impede publicar:");
    for (const e of v.errors) console.log(`  ✗ ${e}`);
  }
  if (v.warnings.length) {
    console.log("Avisos (não impedem, mas confira):");
    for (const w of v.warnings) console.log(`  ! ${w}`);
  }
  if (!v.errors.length && !v.warnings.length) console.log("Sem pendências.");
}

async function cmdCover(slug, args) {
  const d = await findDraft(slug);
  const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
  const chips = args.flatMap((a, i) => (a === "--chip" && args[i + 1] ? [args[i + 1]] : []));
  const cat = opt("--cat", (d.categoryTitles ?? [])[0] ?? "Guias e Tutoriais");
  const cover = [slug, d.title, "--cat", cat];
  if (opt("--illus")) cover.push("--illus", opt("--illus"));
  if (opt("--icon")) cover.push("--icon", opt("--icon"));
  for (const c of chips) cover.push("--chip", c);
  execFileSync("node", [`${SKILL}/scripts/blog-cover.mjs`, ...cover], { stdio: "inherit" });

  const file = `${COVERS}/${slug}.png`;
  if (!existsSync(file)) throw new Error(`capa não gerada em ${file}`);
  const up = await fetch(`${API}/assets/images/${DATASET}?filename=capa-${slug}.png`, {
    method: "POST",
    headers: { ...auth, "Content-Type": "image/png" },
    body: readFileSync(file),
  });
  if (!up.ok) throw new Error(`upload: ${up.status} ${await up.text()}`);
  const assetId = (await up.json()).document._id;
  await mutate([{
    patch: {
      id: d._id,
      set: { mainImage: { _type: "image", asset: { _type: "reference", _ref: assetId }, alt: opt("--alt", d.title) } },
    },
  }]);
  console.log(`capa no rascunho: ${file}`);
  console.log(`confira o PNG antes de publicar — e no Studio: ${STUDIO}${d._id}`);
}

async function cmdSet(slug, args) {
  const d = await findDraft(slug);
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const set = {};
  if (opt("--title")) set.title = opt("--title");
  if (opt("--excerpt")) set.excerpt = opt("--excerpt");
  if (opt("--author")) {
    const name = opt("--author");
    const author = await query(`*[_type == "author" && name == $name][0]{_id}`, { name });
    if (!author) throw new Error(`autor "${name}" não existe. Veja os cadastrados com \`authors\`.`);
    set.author = { _type: "reference", _ref: author._id };
  }
  if (opt("--category")) {
    const cat = opt("--category");
    const found = await query(`*[_type == "category" && (slug.current == $c || title == $c)][0]{_id}`, { c: cat });
    if (!found) throw new Error(`categoria "${cat}" não existe. Veja as cadastradas com \`categories\`.`);
    set.categories = [{ _type: "reference", _ref: found._id, _key: Math.random().toString(16).slice(2, 10) }];
  }
  if (!Object.keys(set).length) throw new Error("nada para alterar: use --title, --excerpt, --author ou --category.");
  await mutate([{ patch: { id: d._id, set } }]);
  console.log(`rascunho atualizado: ${Object.keys(set).join(", ")}`);
}

async function cmdPublish(slug, args) {
  const ctx = await context();
  const d = await findDraft(slug);
  const v = validate(d, ctx);
  report(v);
  if (v.errors.length && !args.includes("--force")) {
    console.error("\nNão publiquei. Corrija no Studio (ou com `set`) e rode de novo.");
    process.exit(1);
  }
  const publishedId = d._id.replace(/^drafts\./, "");
  const clash = await query(
    `*[_type == "post" && slug.current == $slug && !(_id in path("drafts.**")) && _id != $id][0]{_id}`,
    { slug, id: publishedId },
  );
  if (clash) throw new Error(`o slug "${slug}" já é usado pelo post ${clash._id}. Troque o slug no Studio.`);

  const doc = { ...d, _id: publishedId, publishedAt: d.publishedAt ?? new Date().toISOString() };
  for (const k of ["_rev", "_createdAt", "_updatedAt", "authorName", "categoryTitles", "categorySlugs"]) delete doc[k];
  const dryRun = args.includes("--dry-run");
  await mutate([{ createOrReplace: doc }, { delete: { id: d._id } }], { dryRun });
  if (dryRun) {
    console.log(`\n--dry-run: a publicação foi validada no Sanity e NÃO foi aplicada (${publishedId}).`);
    return;
  }
  console.log(`publicado: ${SITE}/blog/${slug}/`);
  console.log("o webhook do Sanity revalida o site em alguns segundos — confira a URL antes de divulgar.");
}

async function cmdCreate(file, args) {
  if (!file || !existsSync(file)) throw new Error(`arquivo não encontrado: ${file ?? "(nenhum)"}`);
  const { meta, body } = parseFrontmatter(readFileSync(file, "utf8"));
  if (!meta.slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.slug)) throw new Error(`slug inválido no frontmatter: "${meta.slug ?? ""}" (só minúsculas, números e hífens)`);
  const refs = await query(
    `{"author": *[_type == "author" && name == $author][0]{_id}, "category": *[_type == "category" && slug.current == $cat][0]{_id}}`,
    { author: meta.author || "Equipe DKW System", cat: meta.category ?? "" },
  );
  if (!refs.author) throw new Error(`autor "${meta.author}" não existe. Veja os cadastrados com \`authors\`.`);
  if (!refs.category) throw new Error(`categoria "${meta.category ?? ""}" não existe. Veja as cadastradas com \`categories\`.`);
  const clash = await query(`*[_type == "post" && slug.current == $slug][0]{_id}`, { slug: meta.slug });
  if (clash && !args.includes("--force")) {
    throw new Error(`já existe ${clash._id.startsWith("drafts.") ? "rascunho" : "post publicado"} com o slug "${meta.slug}" (${clash._id}). Troque o slug, ou use --force para substituir.`);
  }
  const id = clash ? clash._id.replace(/^drafts\./, "") : `post-${meta.slug}`;
  await mutate([{
    createOrReplace: {
      _id: `drafts.${id}`,
      _type: "post",
      title: meta.title,
      slug: { _type: "slug", current: meta.slug },
      excerpt: meta.excerpt,
      author: { _type: "reference", _ref: refs.author._id },
      categories: [{ _type: "reference", _ref: refs.category._id, _key: Math.random().toString(16).slice(2, 10) }],
      body: markdownToPortableText(body),
    },
  }]);
  console.log(`rascunho criado: drafts.${id}`);
  console.log(`próximo passo: cover ${meta.slug} (capa) e show ${meta.slug} (revisão)`);
}

async function cmdRefs(type) {
  const rows = await query(`*[_type == $type]{_id, title, name, "slug": slug.current}|order(_id)`, { type });
  for (const r of rows) console.log(`  ${r.name ?? r.title}${r.slug ? `  (${r.slug})` : ""}`);
}

// ---------- CLI ----------
const [cmd, arg, ...rest] = process.argv.slice(2);
const args = [arg, ...rest].filter(Boolean);
try {
  if (cmd === "list") await cmdList();
  else if (cmd === "create") await cmdCreate(arg, args);
  else if (cmd === "show") await cmdShow(arg);
  else if (cmd === "cover") await cmdCover(arg, args);
  else if (cmd === "set") await cmdSet(arg, args);
  else if (cmd === "publish") await cmdPublish(arg, args);
  else if (cmd === "authors") await cmdRefs("author");
  else if (cmd === "categories") await cmdRefs("category");
  else {
    console.error("uso: blog-draft.mjs list | create <arquivo.md> [--force] | show <slug> | cover <slug> [--icon nome --chip \"texto\"] | set <slug> [--author|--category|--title|--excerpt] | publish <slug> [--dry-run] | authors | categories");
    process.exit(1);
  }
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
