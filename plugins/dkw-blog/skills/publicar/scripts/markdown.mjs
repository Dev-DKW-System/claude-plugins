// Markdown com frontmatter → documento de post no formato do Sanity (Portable Text).
//
// Frontmatter aceito: title, slug, excerpt, category (slug), author (nome), coverAlt.
// Corpo: parágrafos, ## e ###, listas "- " e "1. ", "> " citação, **negrito**, _itálico_,
// `código` e [texto](href). Comentários HTML (<!-- fontes -->) são ignorados.
import { randomBytes } from "node:crypto";

export function parseFrontmatter(src) {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(src);
  if (!m) throw new Error("Arquivo sem frontmatter (--- ... ---).");
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (kv) meta[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return { meta, body: m[2].replace(/<!--[\s\S]*?-->/g, "").trim() };
}

const key = () => randomBytes(6).toString("hex");

// Marcas inline: [texto](href), **negrito**, _itálico_, `código`.
function spans(text, markDefs) {
  const out = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|_([^_]+)_|`([^`]+)`/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ _key: key(), _type: "span", marks: [], text: text.slice(last, m.index) });
    if (m[1] !== undefined) {
      const k = key();
      markDefs.push({ _key: k, _type: "link", href: m[2] });
      out.push({ _key: key(), _type: "span", marks: [k], text: m[1] });
    } else if (m[3] !== undefined) out.push({ _key: key(), _type: "span", marks: ["strong"], text: m[3] });
    else if (m[4] !== undefined) out.push({ _key: key(), _type: "span", marks: ["em"], text: m[4] });
    else out.push({ _key: key(), _type: "span", marks: ["code"], text: m[5] });
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ _key: key(), _type: "span", marks: [], text: text.slice(last) });
  return out;
}

function block(text, extra = {}) {
  const markDefs = [];
  const children = spans(text, markDefs);
  return { _key: key(), _type: "block", style: "normal", markDefs, children, ...extra };
}

export function markdownToPortableText(md) {
  const blocks = [];
  let para = [];
  const flush = () => {
    if (para.length) blocks.push(block(para.join(" ")));
    para = [];
  };
  for (const raw of md.split("\n")) {
    const line = raw.trimEnd();
    let m;
    if (!line.trim()) { flush(); continue; }
    if ((m = /^(#{1,4})\s+(.*)$/.exec(line))) { flush(); blocks.push(block(m[2], { style: `h${m[1].length}` })); continue; }
    if ((m = /^>\s?(.*)$/.exec(line))) { flush(); blocks.push(block(m[1], { style: "blockquote" })); continue; }
    if ((m = /^[-*]\s+(.*)$/.exec(line))) { flush(); blocks.push(block(m[1], { listItem: "bullet", level: 1 })); continue; }
    if ((m = /^\d+[.)]\s+(.*)$/.exec(line))) { flush(); blocks.push(block(m[1], { listItem: "number", level: 1 })); continue; }
    para.push(line.trim());
  }
  flush();
  return blocks;
}
