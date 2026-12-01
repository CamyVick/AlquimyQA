/* ==========================================================================
   AcadêmiQa — Comportamentos do site
   Módulos: contatos, menu, header, scroll-spy, reveal, FAQ, formulário
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.ACADEMIQA_CONFIG || {};
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  document.documentElement.classList.remove("no-js");

  /* ---------- Contatos (WhatsApp / Instagram) ---------- */
  function waLink(text) {
    var num = String(CFG.whatsappNumber || "").replace(/\D/g, "");
    return "https://wa.me/" + num + (text ? "?text=" + encodeURIComponent(text) : "");
  }
  function initContacts() {
    $$("[data-wa]").forEach(function (el) {
      el.href = waLink(el.getAttribute("data-wa-text") || CFG.whatsappDefaultMessage);
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    });
    $$("[data-instagram]").forEach(function (el) {
      el.href = CFG.instagramUrl || "#";
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    });
  }

  /* ---------- Menu mobile ---------- */
  function initNav() {
    var toggle = $(".nav-toggle");
    var nav = $("#nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      document.body.style.overflow = open && window.innerWidth <= 900 ? "hidden" : "";
    }
    toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 900) setOpen(false); });
  }

  /* ---------- Header ao rolar ---------- */
  function initHeader() {
    var header = $(".site-header");
    if (!header) return;
    function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 24); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll-spy ---------- */
  function initScrollSpy() {
    var links = $$('.nav__link[href^="#"]');
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    links.forEach(function (l) { map[l.getAttribute("href").slice(1)] = l; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.removeAttribute("aria-current"); });
          map[en.target.id].setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- Animações de entrada ---------- */
  function initReveal() {
    var items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) { items.forEach(function (i) { i.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el); });
  }

  /* ---------- FAQ (acordeão acessível) ---------- */
  function initFaq() {
    $$(".faq__item").forEach(function (item) {
      var btn = $(".faq__q", item);
      var panel = $(".faq__a", item);
      btn.addEventListener("click", function () {
        var open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(open));
        panel.setAttribute("aria-hidden", String(!open));
      });
    });
  }

  /* ---------- Botões "Solicitar orçamento" dos cards: pré-seleciona o serviço ---------- */
  function initServicePreselect() {
    var select = $("#servico");
    $$("[data-service]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!select) return;
        var value = btn.getAttribute("data-service");
        for (var i = 0; i < select.options.length; i++) {
          if (select.options[i].value === value) { select.selectedIndex = i; break; }
        }
      });
    });
  }

  /* ---------- Formulário de orçamento ---------- */
  function initForm() {
    var form = $("#quote-form");
    if (!form) return;

    var status = $("#form-status");
    var submitBtn = $("#submit-btn");
    var submitLabel = submitBtn.textContent;
    var loadedAt = Date.now();

    // Data mínima = hoje (fuso local)
    var prazo = $("#prazo");
    if (prazo) {
      var d = new Date();
      prazo.min = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }

    // Máscara de WhatsApp brasileiro
    var phone = $("#whatsapp");
    phone.addEventListener("input", function () {
      var v = phone.value.replace(/\D/g, "").slice(0, 11);
      if (v.length > 6) {
        phone.value = "(" + v.slice(0, 2) + ") " + v.slice(2, v.length > 10 ? 7 : 6) + "-" + v.slice(v.length > 10 ? 7 : 6);
      } else if (v.length > 2) {
        phone.value = "(" + v.slice(0, 2) + ") " + v.slice(2);
      } else {
        phone.value = v;
      }
    });

    var rules = {
      nome: function (v) { return v.trim().length >= 3 ? "" : "Informe seu nome completo."; },
      whatsapp: function (v) { var n = v.replace(/\D/g, ""); return n.length >= 10 && n.length <= 11 ? "" : "Informe um WhatsApp válido com DDD."; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Informe um e-mail válido."; },
      tipo: function (v) { return v ? "" : "Selecione o tipo de trabalho."; },
      paginas: function (v) { var n = parseInt(v, 10); return n >= 1 && n <= 2000 ? "" : "Informe a quantidade aproximada de páginas (1 a 2000)."; },
      servico: function (v) { return v ? "" : "Selecione o serviço desejado."; },
      prazo: function (v) { if (!v) return "Informe a data desejada para entrega."; return v >= prazo.min ? "" : "A data não pode estar no passado."; },
      mensagem: function (v) { return v.length <= 1500 ? "" : "Use no máximo 1500 caracteres."; },
      consentimento: function () { return $("#consentimento").checked ? "" : "É necessário concordar com a política de privacidade."; }
    };

    function setError(name, msg) {
      var input = $("#" + name);
      var wrap = input.closest(".field");
      var out = $("#err-" + name);
      if (out) out.textContent = msg;
      if (wrap) wrap.classList.toggle("has-error", !!msg);
      input.setAttribute("aria-invalid", msg ? "true" : "false");
    }
    function validateField(name) {
      var input = $("#" + name);
      var msg = rules[name](input.value || "");
      setError(name, msg);
      return !msg;
    }
    Object.keys(rules).forEach(function (name) {
      var el = $("#" + name);
      if (!el) return;
      el.addEventListener("blur", function () { validateField(name); });
      el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") validateField(name); });
      el.addEventListener("change", function () { if (el.getAttribute("aria-invalid") === "true") validateField(name); });
    });

    function showStatus(kind, html) {
      status.className = "form__status form__status--" + kind + " is-visible";
      status.innerHTML = html;
    }
    function clean(s) { return String(s || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim(); }

    function buildMessage(data) {
      var lines = [
        "Olá! Gostaria de solicitar um orçamento na AcadêmiQa.",
        "",
        "*Nome:* " + data.nome,
        "*WhatsApp:* " + data.whatsapp,
        "*E-mail:* " + data.email,
        "*Tipo de trabalho:* " + data.tipo,
        "*Páginas (aprox.):* " + data.paginas,
        "*Serviço desejado:* " + data.servico,
        "*Prazo desejado:* " + data.prazo
      ];
      if (data.mensagem) lines.push("*Detalhes:* " + data.mensagem);
      return lines.join("\n");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.className = "form__status";

      // Honeypot: robôs preenchem, pessoas não.
      if ($("#empresa_site").value) return;
      // Envio instantâneo demais = provável robô.
      if (Date.now() - loadedAt < 2500) { showStatus("err", "Aguarde um instante e tente novamente."); return; }

      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        if (!validateField(name) && !firstInvalid) firstInvalid = $("#" + name);
      });
      if (firstInvalid) {
        firstInvalid.focus();
        showStatus("err", "Revise os campos destacados e envie novamente.");
        return;
      }

      // Limite de frequência
      var minGap = (CFG.minSecondsBetweenSubmits || 20) * 1000;
      try {
        var last = parseInt(sessionStorage.getItem("aq_last_submit") || "0", 10);
        if (last && Date.now() - last < minGap) { showStatus("err", "Você acabou de enviar uma solicitação. Aguarde alguns segundos."); return; }
      } catch (err) { /* armazenamento indisponível: segue */ }

      var data = {
        nome: clean(form.nome.value),
        whatsapp: clean(form.whatsapp.value),
        email: clean(form.email.value),
        tipo: clean(form.tipo.value),
        paginas: clean(form.paginas.value),
        servico: clean(form.servico.value),
        prazo: clean(form.prazo.value).split("-").reverse().join("/"),
        mensagem: clean(form.mensagem.value),
        origem: location.hostname || "site",
        enviado_em: new Date().toISOString()
      };

      var mode = CFG.formMode || "whatsapp";
      var useEndpoint = (mode === "endpoint" || mode === "both") && CFG.endpointUrl;
      var useWhatsapp = mode === "whatsapp" || mode === "both" || !useEndpoint;

      if ((mode === "endpoint" || mode === "both") && !CFG.endpointUrl) {
        showStatus("err", "O envio automático ainda não foi configurado. Use o botão de WhatsApp para falar conosco.");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Enviando…";

      function done() {
        try { sessionStorage.setItem("aq_last_submit", String(Date.now())); } catch (err) { /* ignora */ }
        form.reset();
        showStatus("ok", "<strong>Solicitação recebida!</strong> Entraremos em contato em breve para falar sobre o seu trabalho." );
        submitBtn.disabled = false;
        submitBtn.textContent = submitLabel;
        loadedAt = Date.now();
      }
      function fail() {
        showStatus("err", "Não foi possível enviar agora. Tente novamente ou fale conosco diretamente pelo <a href=\"" + waLink(CFG.whatsappDefaultMessage) + "\" target=\"_blank\" rel=\"noopener noreferrer\">WhatsApp</a>.");
        submitBtn.disabled = false;
        submitBtn.textContent = submitLabel;
      }
      function openWhatsapp() {
        var url = waLink(buildMessage(data));
        var w = window.open(url, "_blank");
        if (w) { try { w.opener = null; } catch (err) { /* ignora */ } }
        else { location.href = url; } // pop-up bloqueado: abre na mesma aba
      }

      if (useEndpoint) {
        var ctrl = "AbortController" in window ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 12000);
        fetch(CFG.endpointUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(data),
          signal: ctrl ? ctrl.signal : undefined
        }).then(function (res) {
          clearTimeout(timer);
          if (!res.ok) throw new Error("HTTP " + res.status);
          if (mode === "both") openWhatsapp();
          done();
        }).catch(function () {
          clearTimeout(timer);
          fail();
        });
      } else if (useWhatsapp) {
        openWhatsapp();
        done();
      }
    });
  }

  /* ---------- Ano no rodapé ---------- */
  function initYear() { $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); }); }

  initContacts(); initNav(); initHeader(); initScrollSpy(); initReveal(); initFaq(); initServicePreselect(); initForm(); initYear();
})();
