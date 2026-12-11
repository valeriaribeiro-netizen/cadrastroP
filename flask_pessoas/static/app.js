/* Comportamentos da interface (sem bibliotecas externas) */
(function () {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));

  // Tema claro/escuro (lembra a escolha neste navegador)
  const botaoTema = $("#tema-btn");
  if (botaoTema) {
    botaoTema.addEventListener("click", () => {
      const escuro = document.documentElement.dataset.tema === "escuro";
      if (escuro) delete document.documentElement.dataset.tema;
      else document.documentElement.dataset.tema = "escuro";
      try { localStorage.setItem("tema", escuro ? "claro" : "escuro"); } catch (e) {}
    });
  }

  // Menu no celular
  const menuBtn = $("#menu-btn"), menu = $("#menu");
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", () => {
      const aberto = menu.classList.toggle("aberto");
      menuBtn.setAttribute("aria-expanded", aberto);
    });
  }

  // Mensagens: somem sozinhas (avisos) ou fecham no X
  $$(".toast").forEach((t) => setTimeout(() => fechar(t), 5000));
  document.addEventListener("click", (e) => {
    const x = e.target.closest(".toast-x, .alerta-x");
    if (x) fechar(x.parentElement);
  });
  function fechar(el) {
    if (!el || !el.isConnected) return;
    el.classList.add("saindo");
    setTimeout(() => el.remove(), 300);
  }

  // Confirmação antes de ações perigosas: <form data-confirmar="Texto">
  const dlgConf = $("#dlg-confirmar");
  let formPendente = null;
  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form.dataset || !form.dataset.confirmar || !dlgConf) return;
    e.preventDefault();
    formPendente = form;
    $("#dlg-texto", dlgConf).textContent = form.dataset.confirmar;
    dlgConf.showModal();
  });
  if (dlgConf) {
    $("#dlg-sim").addEventListener("click", () => {
      dlgConf.close();
      if (formPendente) { formPendente.removeAttribute("data-confirmar"); formPendente.submit(); }
    });
    $("#dlg-nao").addEventListener("click", () => { dlgConf.close(); formPendente = null; });
  }

  // Galeria: clicar para ampliar
  const dlgZoom = $("#dlg-zoom");
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-zoom]");
    if (!t || !dlgZoom) return;
    $("img", dlgZoom).src = t.dataset.zoom;
    $("img", dlgZoom).alt = t.dataset.titulo;
    $("#zoom-titulo", dlgZoom).textContent = t.dataset.titulo;
    dlgZoom.showModal();
  });
  if (dlgZoom) {
    $("#zoom-fechar").addEventListener("click", () => dlgZoom.close());
    dlgZoom.addEventListener("click", (e) => { if (e.target === dlgZoom) dlgZoom.close(); });
  }

  // Máscara de telefone: (98) 99999-9999
  document.addEventListener("input", (e) => {
    if (!e.target.matches("[data-mask=telefone]")) return;
    const n = e.target.value.replace(/\D/g, "").slice(0, 11);
    let v = n;
    if (n.length > 10) v = `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
    else if (n.length > 6) v = `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
    else if (n.length > 2) v = `(${n.slice(0, 2)}) ${n.slice(2)}`;
    else if (n.length > 0) v = `(${n}`;
    e.target.value = v;
  });

  // Cadastro em lote: adicionar / remover linhas
  const corpo = $("#corpo-lote");
  if (corpo) {
    $("#add-linha").addEventListener("click", () => {
      const tr = document.createElement("tr");
      tr.className = "linha-lote";
      tr.innerHTML =
        '<td><input type="text" name="nome" aria-label="Nome"></td>' +
        '<td><input type="email" name="email" aria-label="E-mail"></td>' +
        '<td><input type="text" name="telefone" data-mask="telefone" aria-label="Telefone"></td>' +
        '<td><input type="text" name="cidade" aria-label="Cidade"></td>' +
        '<td><button type="button" class="btn claro pequeno rem-linha" title="Remover linha">✕</button></td>';
      corpo.appendChild(tr);
      $("input", tr).focus();
    });
    corpo.addEventListener("click", (e) => {
      const b = e.target.closest(".rem-linha");
      if (!b) return;
      const tr = b.closest("tr");
      const msg = tr.nextElementSibling && tr.nextElementSibling.classList.contains("msg-linha") ? tr.nextElementSibling : null;
      if ($$(".linha-lote", corpo).length > 1) { if (msg) msg.remove(); tr.remove(); }
      else $$("input", tr).forEach((i) => (i.value = ""));
    });
  }
})();
