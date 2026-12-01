#!/usr/bin/env node
// 🕶️ Agentes Homem de Preto (MIB) — instalador
// Zero dependências. Requer Node 18+ (e `npx` para as skills de terceiros).
//
//   node install.mjs                       instala GLOBAL em ~/.claude (todos os projetos)
//   node install.mjs --project .           instala só neste projeto (./.claude)
//   node install.mjs --project . --name "Meu App" --set STACK_BACK="NestJS" --set TENANT_KEY=org_id
//   node install.mjs --sem-terceiros       não baixa as skills de design de terceiros
//   node install.mjs --dry-run             mostra o que faria, sem escrever nada
//   node install.mjs --force               sobrescreve (faz backup antes)
//   node install.mjs --desinstalar         remove só o que este pacote instalou
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const valor = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const todos = (n) => args.flatMap((a, i) => (a === n ? [args[i + 1]] : []));

if (flag("--help") || flag("-h")) {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 12).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
  process.exit(0);
}

const DRY = flag("--dry-run");
const FORCE = flag("--force");
const projeto = valor("--project");
const alvo = valor("--claude-dir")
  ? path.resolve(valor("--claude-dir"))
  : projeto
    ? path.join(path.resolve(projeto), ".claude")
    : path.join(os.homedir(), ".claude");

const MARCA = ".mib-instalado.json";
const cor = (c, t) => (process.stdout.isTTY ? `\x1b[${c}m${t}\x1b[0m` : t);
const ok = (t) => console.log(`${cor(32, "✔")} ${t}`);
const aviso = (t) => console.log(`${cor(33, "!")} ${t}`);
const info = (t) => console.log(`  ${t}`);

// Placeholders {{CHAVE}} preenchidos por --name / --set CHAVE=valor
const subs = { PROJETO: valor("--name") };
for (const kv of todos("--set")) {
  const i = kv.indexOf("=");
  if (i > 0) subs[kv.slice(0, i).trim().toUpperCase()] = kv.slice(i + 1);
}
const aplicaSubs = (txt) => txt.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => (subs[k] ? subs[k] : m));

const itens = []; // {de, para, tipo}
const lista = (dir) => fs.readdirSync(path.join(AQUI, dir), { withFileTypes: true });
for (const e of lista("agents")) if (e.isFile() && e.name.endsWith(".md")) itens.push({ de: `agents/${e.name}`, para: `agents/${e.name}`, tipo: "agente" });
for (const e of lista("commands")) if (e.isFile() && e.name.endsWith(".md")) itens.push({ de: `commands/${e.name}`, para: `commands/${e.name}`, tipo: "comando" });
for (const e of lista("skills")) if (e.isDirectory()) itens.push({ de: `skills/${e.name}`, para: `skills/${e.name}`, tipo: "skill" });

// ---------- desinstalar ----------
if (flag("--desinstalar")) {
  const m = path.join(alvo, MARCA);
  if (!fs.existsSync(m)) { console.log("Nada a remover: marca de instalação não encontrada em", alvo); process.exit(0); }
  const { arquivos } = JSON.parse(fs.readFileSync(m, "utf8"));
  for (const rel of arquivos) {
    const p = path.join(alvo, rel);
    if (!fs.existsSync(p)) continue;
    console.log(`${DRY ? "(dry) " : ""}remove ${rel}`);
    if (!DRY) fs.rmSync(p, { recursive: true, force: true });
  }
  if (!DRY) fs.rmSync(m, { force: true });
  ok("Pacote removido. Skills de terceiros: `npx skills remove <nome> -g -y`.");
  process.exit(0);
}

// ---------- instalar ----------
console.log(cor(1, "\n🕶️  Agentes Homem de Preto — MIB"));
console.log(`Destino: ${alvo}${projeto ? "  (projeto)" : "  (global)"}${DRY ? "  [dry-run]" : ""}\n`);

const backup = path.join(alvo, `.mib-backup-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const instalados = [];
let pulados = 0;

function copia(de, para, comSubs) {
  const st = fs.statSync(de);
  if (st.isDirectory()) { for (const f of fs.readdirSync(de)) copia(path.join(de, f), path.join(para, f), comSubs); return; }
  fs.mkdirSync(path.dirname(para), { recursive: true });
  if (comSubs && /\.(md|txt|json)$/i.test(de)) fs.writeFileSync(para, aplicaSubs(fs.readFileSync(de, "utf8")));
  else fs.copyFileSync(de, para);
}

for (const it of itens) {
  const de = path.join(AQUI, it.de);
  const para = path.join(alvo, it.para);
  if (fs.existsSync(para)) {
    if (!FORCE) { aviso(`já existe, mantido: ${it.para}  (use --force para sobrescrever com backup)`); pulados++; continue; }
    if (!DRY) { const b = path.join(backup, it.para); fs.mkdirSync(path.dirname(b), { recursive: true }); fs.cpSync(para, b, { recursive: true }); fs.rmSync(para, { recursive: true, force: true }); }
  }
  if (!DRY) copia(de, para, true);
  instalados.push(it.para);
  ok(`${it.tipo.padEnd(7)} ${it.para}`);
}

if (!DRY && instalados.length) {
  const mp = path.join(alvo, MARCA);
  const antes = fs.existsSync(mp) ? JSON.parse(fs.readFileSync(mp, "utf8")).arquivos : [];
  fs.writeFileSync(mp, JSON.stringify({ pacote: "agentes-homem-de-preto-mib", quando: new Date().toISOString(), arquivos: [...new Set([...antes, ...instalados])] }, null, 2));
}

// Em modo projeto: levar os templates (brain) para ./.claude/templates, onde agentes e skills os referenciam
if (projeto && !DRY) copia(path.join(AQUI, "templates"), path.join(alvo, "templates"), false);

// ---------- skills de terceiros ----------
const TERCEIROS = [
  { fonte: "emilkowalski/skills", skills: ["*"], nota: "Emil Kowalski — motion/polish (13 skills)" },
  { fonte: "https://github.com/pbakaus/impeccable/tree/main/.claude/skills/impeccable", skills: null, nota: "impeccable — design de interface" },
  { fonte: "Leonxlnx/taste-skill", skills: ["design-taste-frontend"], nota: "taste-skill — direção visual anti-slop" },
  { fonte: "blader/humanizer", skills: null, nota: "humanizer — texto sem cara de IA" },
];
if (flag("--sem-terceiros")) {
  aviso("Skills de terceiros puladas (--sem-terceiros). A skill `roteador-design` espera por elas: rode `node install.mjs` sem a flag depois.");
} else if (projeto) {
  aviso("Modo projeto: as skills de terceiros são globais e ficam de fora. Rode `node install.mjs` (sem --project) uma vez para instalá-las.");
} else {
  console.log("\nSkills de terceiros (baixadas dos repositórios originais — nada é redistribuído aqui):");
  for (const t of TERCEIROS) {
    const cmd = ["--yes", "skills@1.7.0", "add", t.fonte, "-g", "-a", "claude-code", "--copy", "-y", ...(t.skills ? ["-s", ...t.skills] : [])];
    if (DRY) { info(`(dry) npx ${cmd.join(" ")}`); continue; }
    const r = spawnSync(process.platform === "win32" ? "npx.cmd" : "npx", cmd, { stdio: "pipe", shell: false, env: { ...process.env, HOME: path.dirname(alvo), USERPROFILE: path.dirname(alvo) } });
    if (r.status === 0) ok(t.nota);
    else aviso(`falhou: ${t.nota} — rode manualmente: npx ${cmd.join(" ")}`);
  }
}

// ---------- resumo ----------
console.log(`\n${cor(1, "Resumo")}: ${instalados.length} itens instalados, ${pulados} mantidos.`);
if (projeto || Object.keys(subs).some((k) => subs[k])) {
  const restantes = new Set();
  const varre = (d) => { for (const e of fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []) { const p = path.join(d, e.name); if (e.isDirectory()) varre(p); else if (/\.md$/.test(e.name)) for (const m of fs.readFileSync(p, "utf8").matchAll(/\{\{([A-Z_]+)\}\}/g)) restantes.add(m[1]); } };
  if (!DRY) varre(path.join(alvo, "agents"));
  if (restantes.size) aviso(`${restantes.size} placeholders {{...}} ainda abertos. Preencha o bloco "⚙️ Contexto do projeto" do orquestrador e use --set CHAVE=valor para os demais. Ex.: ${[...restantes].sort().slice(0, 6).join(", ")}…`);
}
if (!projeto) info("\nNo Claude Code, abra qualquer projeto e rode:  /orq <seu pedido>");
else info("\nNo Claude Code, neste projeto, rode:  /orq <seu pedido>");
