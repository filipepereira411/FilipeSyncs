"use strict";

(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const dados = window.FilipeSyncsDados || { conta: "filipepereira411", geradoEm: null, total: 0, proprios: 0, projetos: [] };
    const metricas = document.getElementById("metricas");
    const linhas = document.getElementById("linhas");
    const pesquisa = document.getElementById("pesquisa");
    const botaoProprios = document.getElementById("so-proprios");
    const botaoTodos = document.getElementById("todos");

    let soProprios = false;

    const cartoes = [
      ["Repositórios", dados.total],
      ["Do filipepereira411", dados.proprios],
      ["Gerado em", dados.geradoEm ? new Date(dados.geradoEm).toLocaleString("pt-PT") : "—"],
      ["Conta", `@${dados.conta}`],
    ];
    cartoes.forEach(([rotulo, valor]) => {
      const el = document.createElement("div");
      el.className = "metrica";
      const s = document.createElement("span");
      s.textContent = rotulo;
      const f = document.createElement("strong");
      f.textContent = String(valor);
      el.append(s, f);
      metricas.appendChild(el);
    });

    function pintar() {
      const filtro = (pesquisa.value || "").trim().toLowerCase();
      linhas.innerHTML = "";
      const lista = dados.projetos.filter((p) => (!soProprios || p.proprio) && p.nome.toLowerCase().includes(filtro));

      if (lista.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 5;
        td.textContent = "Sem resultados.";
        tr.appendChild(td);
        linhas.appendChild(tr);
        return;
      }

      lista.forEach((p) => {
        const tr = document.createElement("tr");

        const cNome = document.createElement("td");
        const forte = document.createElement("strong");
        forte.textContent = p.nome;
        cNome.appendChild(forte);

        const cBranch = document.createElement("td");
        cBranch.textContent = p.branch;

        const cEstado = document.createElement("td");
        const pilula = document.createElement("span");
        pilula.className = `pilula ${p.proprio ? (p.alterados ? "mod" : "ok") : "ext"}`;
        pilula.textContent = p.proprio
          ? (p.alterados ? `${p.alterados} modificados` : "sincronizado")
          : "externo";
        cEstado.appendChild(pilula);

        const cCommit = document.createElement("td");
        cCommit.textContent = p.ultimoCommit || "—";

        const cLinks = document.createElement("td");
        if (p.github) {
          const a = document.createElement("a");
          a.href = p.github;
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = "GitHub ↗";
          cLinks.appendChild(a);
        }
        if (p.nome.toLowerCase() === "virusdofilipe-not") {
          const b = document.createElement("a");
          b.href = "https://virusdofilipe-not.vercel.app";
          b.target = "_blank";
          b.rel = "noopener";
          b.textContent = "Vercel ↗";
          cLinks.appendChild(b);
        }
        if (p.nome.toLowerCase() === "pointy-bfdi") {
          const b = document.createElement("a");
          b.href = "https://pointy-bfdi.vercel.app";
          b.target = "_blank";
          b.rel = "noopener";
          b.textContent = "Vercel ↗";
          cLinks.appendChild(b);
        }

        tr.append(cNome, cBranch, cEstado, cCommit, cLinks);
        linhas.appendChild(tr);
      });
    }

    pesquisa.addEventListener("input", pintar);
    botaoProprios.addEventListener("click", () => {
      soProprios = true;
      botaoProprios.classList.add("ativo");
      botaoTodos.classList.remove("ativo");
      pintar();
    });
    botaoTodos.addEventListener("click", () => {
      soProprios = false;
      botaoTodos.classList.add("ativo");
      botaoProprios.classList.remove("ativo");
      pintar();
    });

    botaoTodos.classList.add("ativo");
    pintar();
  });
})();
