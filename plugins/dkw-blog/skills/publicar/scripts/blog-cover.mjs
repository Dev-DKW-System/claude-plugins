// Gera a capa (16:9, 1600x900) de um post do blog no estilo da marca, renderizando
// HTML com o Chrome headless. É o gerador usado pela skill /blog-publicar.
//
//   node <skill>/scripts/blog-cover.mjs <slug> "<título>" --cat "Guias e Tutoriais" \
//        [--illus whatsapp] [--icon bot --chip "Atende 24h" --chip "Transfere pro humano"]
//   node <skill>/scripts/blog-cover.mjs --icons   # catálogo de ícones
//   node <skill>/scripts/blog-cover.mjs --og      # og-image genérica do site
//
// Ilustração: --illus usa as prontas (whatsapp | instagram | agente | white-label | funil | default);
// --icon + --chip monta uma na hora, que é o caminho para tema que ainda não tem ilustração própria.
// Saída em ~/.cache/dkw-blog/covers/<slug>.png (BLOG_COVERS_DIR sobrescreve). Imagens de marca em ../assets.
import { writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, join } from "node:path";
import { homedir } from "node:os";

// Chrome: caminho padrão do macOS; em outro sistema defina CHROME_PATH.
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SKILL = resolve(import.meta.dirname, "..");
const PUB = `file://${SKILL}/assets`;
// Fora da pasta do plugin, que é substituída a cada atualização.
const OUT = process.env.BLOG_COVERS_DIR ?? join(homedir(), ".cache", "dkw-blog", "covers");
// Clone do site, só para o --og gravar public/og-image.png.
const SITE_DIR = process.env.SITE_DIR;
const GREEN = "#00E676";
// ---------- ícones (lucide, inline) ----------
const check = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
const shieldCheck = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`;
const bot = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>`;
const sparkle = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>`;
const arrowRight = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
const mic = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`;
const calendar = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>`;
const layers = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>`;
const messageCircle = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`;

const ILLUS = {
  whatsapp: `
    <div class="stage">
      <div class="ring big"></div><div class="ring mid"></div>
      <img class="app" src="${PUB}/whatsapp.png" alt="">
      <div class="badge shield">${shieldCheck}</div>
      <div class="chip c1"><span class="ok">${check}</span> Número verificado</div>
      <div class="chip c2"><span class="ok">${check}</span> API oficial da Meta</div>
    </div>`,
  instagram: `
    <div class="stage flow">
      <div class="node"><img class="app sm" src="${PUB}/instagram.png" alt=""><div class="lbl">Comentário</div></div>
      <div class="arrow">${arrowRight}</div>
      <div class="node"><div class="ico">${messageCircle}</div><div class="lbl">Direct</div></div>
      <div class="arrow">${arrowRight}</div>
      <div class="node card">
        <div class="card-top">NOVO LEAD</div>
        <div class="card-name">Ana · Instagram</div>
        <div class="card-tags"><span>lançamento</span><span>quente</span></div>
      </div>
    </div>`,
  agente: `
    <div class="stage">
      <div class="ring big"></div><div class="ring mid"></div>
      <div class="ico hero">${bot}</div>
      <div class="badge spark">${sparkle}</div>
      <div class="chip c1"><span class="ok">${mic}</span> Áudio transcrito</div>
      <div class="chip c2"><span class="ok">${calendar}</span> Reunião agendada</div>
      <div class="chip c3"><span class="ok">${check}</span> Lead qualificado</div>
    </div>`,
  "white-label": `
    <div class="stage">
      <div class="ring big"></div>
      <div class="window">
        <div class="bar"><i></i><i></i><i></i><span class="url">crm.suamarca.com.br</span></div>
        <div class="body">
          <div class="brand">SUA MARCA</div>
          <div class="cols"><div></div><div></div><div></div></div>
        </div>
      </div>
      <div class="badge layers">${layers}</div>
    </div>`,
  funil: `
    <div class="stage funnel">
      <div class="step" style="width:420px">Novo Lead</div>
      <div class="step" style="width:360px">Qualificação</div>
      <div class="step" style="width:300px">Reunião Marcada</div>
      <div class="step" style="width:240px">Negociação</div>
      <div class="step win" style="width:200px"><span class="ok">${check}</span> Venda</div>
    </div>`,
  // Genérica — para posts sem ilustração própria.
  default: `
    <div class="stage">
      <div class="ring big"></div><div class="ring mid"></div>
      <div class="ico hero">${messageCircle}</div>
      <div class="badge spark">${sparkle}</div>
      <div class="chip c1"><span class="ok">${check}</span> WhatsApp e Instagram</div>
      <div class="chip c2"><span class="ok">${check}</span> CRM com IA</div>
    </div>`,
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;800&family=Space+Mono:wght@700&display=swap');
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1600px; height: 900px; overflow: hidden; }
  body {
    font-family: Inter, system-ui, sans-serif; color: #fff; position: relative;
    background:
      radial-gradient(900px 700px at 88% 40%, rgba(0,230,118,.28), transparent 60%),
      radial-gradient(700px 500px at 10% 100%, rgba(0,230,118,.10), transparent 60%),
      linear-gradient(135deg, #07190f 0%, #060a16 55%, #050810 100%);
  }
  body::before { content:""; position:absolute; inset:0;
    background-image: radial-gradient(rgba(255,255,255,.07) 1.2px, transparent 1.2px);
    background-size: 34px 34px; mask-image: linear-gradient(180deg, rgba(0,0,0,.9), rgba(0,0,0,.35)); }
  .frame { position:absolute; inset:0; padding: 72px 80px; display:flex; flex-direction:column; justify-content:space-between; }
  .top { display:flex; align-items:center; justify-content:space-between; }
  .top img { height: 54px; }
  .pill { font: 700 20px/1 'Space Mono', monospace; letter-spacing:.18em; color:${GREEN};
    border:2px solid rgba(0,230,118,.55); border-radius:999px; padding:12px 22px; }
  .main { max-width: 900px; }
  .cat { font: 700 21px/1 'Space Mono', monospace; letter-spacing:.2em; text-transform:uppercase; color:${GREEN}; margin-bottom: 26px; }
  h1 { font-weight: 800; font-size: 62px; line-height: 1.08; letter-spacing: -0.02em; text-wrap: balance; }
  .bottom { display:flex; align-items:center; justify-content:space-between; }
  .site { font: 500 24px/1 Inter; color: rgba(255,255,255,.62); }
  .mbp { height: 30px; opacity:.85; }

  .stage { position:absolute; right: 80px; top: 50%; transform: translateY(-50%); width: 560px; height: 560px; }
  .ring { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); border-radius:50%; border:1.5px solid rgba(0,230,118,.35); }
  .ring.big { width: 520px; height: 520px; border-color: rgba(0,230,118,.18); }
  .ring.mid { width: 380px; height: 380px; box-shadow: 0 0 120px rgba(0,230,118,.25) inset; }
  .app { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width: 230px; filter: drop-shadow(0 20px 60px rgba(0,230,118,.45)); }
  .ico { color:${GREEN}; }
  .ico.hero { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width: 250px; height:250px; filter: drop-shadow(0 20px 60px rgba(0,230,118,.5)); }
  .ico.hero svg { width:100%; height:100%; }
  .badge { position:absolute; width: 96px; height: 96px; border-radius: 28px; background:#0b1d14; border:2px solid rgba(0,230,118,.6);
    display:flex; align-items:center; justify-content:center; color:${GREEN}; box-shadow: 0 16px 40px rgba(0,0,0,.45); }
  .badge svg { width: 56px; height: 56px; }
  .badge.shield { right: 60px; top: 40px; }
  .badge.spark { right: 70px; top: 50px; }
  .badge.layers { right: 30px; bottom: 60px; }
  .chip { position:absolute; display:flex; align-items:center; gap:14px; padding: 16px 24px; border-radius: 999px;
    background: rgba(255,255,255,.96); color:#0a0e27; font-weight:600; font-size: 24px; box-shadow: 0 16px 40px rgba(0,0,0,.35); white-space:nowrap; }
  .chip .ok { width: 30px; height: 30px; display:inline-flex; color:#00A854; }
  .chip .ok svg { width:100%; height:100%; }
  .chip.c1 { left: -40px; bottom: 120px; }
  .chip.c2 { left: 100px; bottom: 40px; }
  .chip.c3 { right: -20px; top: 170px; }

  .stage.flow { display:flex; align-items:center; justify-content:flex-end; gap: 18px; width: 640px; right: 60px; }
  .node { display:flex; flex-direction:column; align-items:center; gap: 14px; }
  .node .lbl { font-weight:600; font-size: 20px; color: rgba(255,255,255,.75); }
  .app.sm { position:static; transform:none; width: 120px; }
  .node .ico { width: 120px; height:120px; border-radius: 34px; background: rgba(0,230,118,.12); border: 1.5px solid rgba(0,230,118,.5);
    display:flex; align-items:center; justify-content:center; }
  .node .ico svg { width: 64px; height: 64px; }
  .arrow { width: 44px; height: 44px; color: ${GREEN}; margin-bottom: 34px; }
  .arrow svg { width:100%; height:100%; }
  .node.card { align-items:flex-start; gap: 10px; background:#fff; color:#0a0e27; border-radius: 22px; padding: 22px 26px; width: 250px;
    box-shadow: 0 24px 60px rgba(0,0,0,.45); border-top: 6px solid ${GREEN}; }
  .card-top { font: 700 15px/1 'Space Mono', monospace; letter-spacing:.14em; color:#00A854; }
  .card-name { font-weight: 700; font-size: 24px; }
  .card-tags { display:flex; gap: 8px; }
  .card-tags span { font-size: 15px; font-weight:600; padding: 6px 12px; border-radius: 999px; background: rgba(0,230,118,.15); color:#00834a; }

  .window { position:absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: 500px; border-radius: 24px; overflow:hidden;
    background:#fff; color:#0a0e27; box-shadow: 0 30px 80px rgba(0,0,0,.5); }
  .bar { display:flex; align-items:center; gap: 8px; padding: 16px 20px; background:#eef2f6; }
  .bar i { width: 12px; height: 12px; border-radius:50%; background:#c9d2dc; }
  .bar .url { margin-left: 14px; font: 500 16px/1 Inter; color:#5b6b7c; background:#fff; padding: 8px 14px; border-radius: 8px; flex:1; }
  .window .body { padding: 34px 30px 30px; }
  .brand { display:inline-block; font: 700 22px/1 'Space Mono', monospace; letter-spacing:.16em; color:${GREEN}; border: 2px dashed rgba(0,168,84,.6); border-radius: 12px; padding: 14px 20px; margin-bottom: 26px; }
  .cols { display:grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; }
  .cols div { height: 110px; border-radius: 12px; background: linear-gradient(180deg,#f3f6f9,#e6ebf1); }
  .cols div:first-child { background: linear-gradient(180deg, rgba(0,230,118,.35), rgba(0,230,118,.12)); }

  .stage.funnel { display:flex; flex-direction:column; align-items:center; justify-content:center; gap: 14px; }
  .step { height: 72px; border-radius: 16px; display:flex; align-items:center; justify-content:center; gap: 12px;
    font-weight: 700; font-size: 24px; color:#fff; background: rgba(0,230,118,.14); border: 1.5px solid rgba(0,230,118,.45); }
  .step.win { background: ${GREEN}; color:#052b17; border-color:${GREEN}; box-shadow: 0 16px 50px rgba(0,230,118,.45); }
  .step .ok { width: 28px; height: 28px; display:inline-flex; }
  .step .ok svg { width:100%; height:100%; }
`;

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const coverHtml = (p) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${CSS}</style></head>
<body>
  <div class="frame">
    <div class="top"><img src="${PUB}/logo-white.png" alt="DKW System"><div class="pill">BLOG</div></div>
    <div class="main"><div class="cat">${escape(p.cat)}</div><h1>${escape(p.title)}</h1></div>
    <div class="bottom"><div class="site">dkwsystem.com/blog</div><img class="mbp" src="${PUB}/mbp-badge-white.svg" alt=""></div>
  </div>
  ${p.html ?? ILLUS[p.illus] ?? ILLUS.default}
</body></html>`;

const ogHtml = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${CSS}
  html, body { width: 1200px; height: 630px; }
  .frame { padding: 56px 64px; }
  .top img { height: 48px; }
  h1 { font-size: 54px; max-width: 760px; }
  .cat { margin-bottom: 20px; }
  .stage { width: 380px; height: 380px; right: 56px; }
  .ring.big { width: 360px; height: 360px; } .ring.mid { width: 260px; height: 260px; }
  .app { width: 150px; } .chip { font-size: 20px; padding: 12px 18px; } .chip .ok { width: 24px; height: 24px; }
  .chip.c1 { left: -10px; bottom: 60px; } .chip.c2 { left: 90px; bottom: 0px; }
  .badge { width: 72px; height: 72px; border-radius: 20px; } .badge svg { width: 40px; height: 40px; } .badge.shield { right: 30px; top: 20px; }
</style></head><body>
  <div class="frame">
    <div class="top"><img src="${PUB}/logo-white.png" alt="DKW System"><div class="pill">CRM · IA · WHATSAPP</div></div>
    <div class="main"><div class="cat">Plataforma white label</div><h1>CRM e atendimento multicanal com IA</h1></div>
    <div class="bottom"><div class="site">dkwsystem.com</div><img class="mbp" src="${PUB}/mbp-badge-white.svg" alt=""></div>
  </div>
  <div class="stage">
    <div class="ring big"></div><div class="ring mid"></div>
    <img class="app" src="${PUB}/whatsapp.png" alt="">
    <div class="badge shield">${shieldCheck}</div>
    <div class="chip c1"><span class="ok">${check}</span> +1.000 parceiros</div>
    <div class="chip c2"><span class="ok">${check}</span> API oficial da Meta</div>
  </div>
</body></html>`;

function shoot(html, name, w, h) {
  if (!existsSync(CHROME)) throw new Error(`Chrome não encontrado em ${CHROME} — defina CHROME_PATH.`);
  mkdirSync(OUT, { recursive: true });
  const file = `${OUT}/${name}.html`;
  writeFileSync(file, html);
  execFileSync(CHROME, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    `--window-size=${w},${h}`, "--virtual-time-budget=6000", "--allow-file-access-from-files",
    `--screenshot=${OUT}/${name}.png`, `file://${file}`,
  ], { stdio: "ignore" });
  console.log("ok", `${OUT}/${name}.png`);
}

function og() {
  shoot(ogHtml, "og-image", 1200, 630);
  const dest = `${SITE_DIR}/public/og-image.png`;
  if (SITE_DIR && existsSync(`${SITE_DIR}/public`)) {
    copyFileSync(`${OUT}/og-image.png`, dest);
    console.log("ok", dest, "(commitar no repo do site)");
  } else {
    console.log(`defina SITE_DIR com o clone do site, ou copie ${OUT}/og-image.png para public/og-image.png manualmente`);
  }
}


// ---------- ilustração montada na hora (--icon + --chip) ----------
// Para post de tema novo: o ícone vira o herói no centro dos anéis e cada chip é
// uma frase curta (até 3) do que o post entrega. Evita ter que desenhar ILLUS nova a cada pauta.
const s = (d, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONS = {
  bot,
  message: messageCircle,
  shield: shieldCheck,
  calendar,
  layers,
  mic,
  sparkle,
  check,
  arrow: arrowRight,
  users: s(`<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`),
  chart: s(`<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 16v-4"/><path d="M12 16V8"/><path d="M17 16v-6"/>`),
  trending: s(`<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>`),
  zap: s(`<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>`),
  mail: s(`<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>`),
  phone: s(`<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>`),
  tag: s(`<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none"/>`),
  search: s(`<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>`),
  funnel: s(`<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>`),
  clock: s(`<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>`),
  target: s(`<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>`),
  workflow: s(`<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>`),
  cpu: s(`<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>`),
  rocket: s(`<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91 0z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>`),
  file: s(`<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/>`),
};
const ICON_NAMES = [...Object.keys(ICONS), "whatsapp", "instagram"];

function autoIllus({ icon, chips }) {
  const name = icon ?? "message";
  const hero = name === "whatsapp" || name === "instagram"
    ? `<img class="app" src="${PUB}/${name}.png" alt="">`
    : `<div class="ico hero">${ICONS[name] ?? ICONS.message}</div>`;
  const slot = ["c1", "c2", "c3"];
  const body = chips.slice(0, 3)
    .map((t, i) => `<div class="chip ${slot[i]}"><span class="ok">${check}</span> ${escape(t)}</div>`)
    .join("");
  return `<div class="stage"><div class="ring big"></div><div class="ring mid"></div>${hero}<div class="badge spark">${sparkle}</div>${body}</div>`;
}

// ---------- CLI ----------
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const all = (name) => args.flatMap((a, i) => (a === name && args[i + 1] ? [args[i + 1]] : []));

if (args.includes("--icons")) {
  console.log(ICON_NAMES.join(" "));
} else if (args.includes("--og")) {
  og();
} else {
  const [slug, title] = args;
  if (!slug || slug.startsWith("--") || !title) {
    console.error('uso: node blog-cover.mjs <slug> "<título>" [--cat "Categoria"] [--illus nome] [--icon nome --chip "texto"]');
    process.exit(1);
  }
  const icon = opt("--icon");
  const chips = all("--chip");
  if (icon && !ICON_NAMES.includes(icon)) {
    console.error(`ícone "${icon}" não existe. Disponíveis: ${ICON_NAMES.join(" ")}`);
    process.exit(1);
  }
  shoot(coverHtml({
    slug,
    title,
    cat: opt("--cat", "Guias e Tutoriais"),
    illus: opt("--illus", "default"),
    html: icon || chips.length ? autoIllus({ icon, chips }) : undefined,
  }), slug, 1600, 900);
}
