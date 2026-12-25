"use strict";

/* ==========================================================================
   FilipeSyncs — sincroniza a pasta "Filipe Pereira" com o GitHub filipepereira411
   Sem dependências. Analisa apenas filhos directos (sem varrimento recursivo).
   - `node sync.js`           -> lê o estado e gera js/projetos.js (só leitura)
   - `node sync.js --push`    -> faz git push nos repos do filipepereira411
   - `node sync.js --pull`    -> faz git pull --ff-only nesses repos
   ========================================================================== */

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const RAIZ = path.resolve(__dirname, ".."); // .../Desktop/Filipe Pereira
const CONTA = "filipepereira411";
const SAIDA = path.join(__dirname, "js", "projetos.js");
const PULAR = new Set(["node_modules", ".git", ".vercel"]);

const flags = new Set(process.argv.slice(2));
const FAZ_PUSH = flags.has("--push");
const FAZ_PULL = flags.has("--pull");

function git(dir, args) {
  try {
    return execFileSync("git", ["-C", dir, ...args], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

function éDoFilipe(remote) {
  return Boolean(remote && remote.toLowerCase().includes(`github.com/${CONTA}/`));
}

function recolher() {
  const projetos = [];
  let entradas = [];
  try {
    entradas = fs.readdirSync(RAIZ, { withFileTypes: true });
  } catch (err) {
    console.error("Não foi possível ler", RAIZ, err.message);
    process.exitCode = 1;
    return projetos;
  }

  for (const entrada of entradas) {
    if ((!entrada.isDirectory() && !entrada.isSymbolicLink()) || PULAR.has(entrada.name)) continue;
    const dir = path.join(RAIZ, entrada.name);
    if (!fs.existsSync(path.join(dir, ".git"))) continue;

    const origin = git(dir, ["remote", "get-url", "origin"]) || "";
    const branch = git(dir, ["rev-parse", "--abbrev-ref", "HEAD"]) || "main";
    const alterados = Number((git(dir, ["status", "--porcelain"]) || "").split("\n").filter(Boolean).length);
    const ultimoCommit = git(dir, ["log", "-1", "--format=%h %cs %s"]) || "";
    const proprio = éDoFilipe(origin);

    let divergencia = { ahead: null, behind: null };
    const revs = git(dir, ["rev-list", "--left-right", "--count", `origin/${branch}...${branch}`]);
    if (revs) {
      const [behind, ahead] = revs.split(/\s+/).map(Number);
      divergencia = { ahead, behind };
    }

    if ((FAZ_PUSH || FAZ_PULL) && proprio) {
      if (FAZ_PULL) {
        const r = git(dir, ["pull", "--ff-only"]);
        console.log(`[pull] ${entrada.name}: ${r === null ? "falhou/ nada a fazer" : "ok"}`);
      }
      if (FAZ_PUSH) {
        const r = git(dir, ["push", "origin", branch]);
        console.log(`[push] ${entrada.name}: ${r === null ? "nada a enviar / falhou" : "ok"}`);
      }
    }

    projetos.push({
      nome: entrada.name,
      pasta: dir,
      branch,
      origin,
      proprio,
      alterados,
      ultimoCommit,
      ahead: divergencia.ahead,
      behind: divergencia.behind,
      github: proprio ? `https://github.com/${CONTA}/${entrada.name}` : null,
      vercel: proprio ? `https://${entrada.name.toLowerCase().replace(/[^a-z0-9-]/g, "-")}.vercel.app` : null,
    });
  }

  projetos.sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
  return projetos;
}

function gerar(projetos) {
  const dados = {
    conta: CONTA,
    raiz: RAIZ,
    geradoEm: new Date().toISOString(),
    total: projetos.length,
    proprios: projetos.filter((p) => p.proprio).length,
    projetos,
  };
  const conteudo =
    "/* Gerado por sync.js — não editar à mão */\n" +
    `window.FilipeSyncsDados = ${JSON.stringify(dados, null, 2)};\n`;
  fs.mkdirSync(path.dirname(SAIDA), { recursive: true });
  fs.writeFileSync(SAIDA, conteudo, "utf8");
  console.log(`FilipeSyncs: ${projetos.length} repositórios -> ${SAIDA}`);
  for (const p of projetos) {
    console.log(`  - ${p.nome} [${p.branch}] ${p.proprio ? "GitHub OK" : "externo"} · ${p.alterados} modificados`);
  }
}

gerar(recolher());
