/* YATUSAS · SAS — comportamiento del sitio. Sin librerías externas. Funciona abriendo los archivos sin servidor. */
(function () {
  "use strict";
  var D = document, H = D.documentElement;
  H.classList.add("js");

  // ------------------------------------------------------------ almacenamiento (solo en este navegador, sin datos personales)
  var memoria = {};
  var Alm = {
    leer: function (k, def) {
      try { var v = localStorage.getItem("yts:" + k); return v ? JSON.parse(v) : def; }
      catch (e) { return memoria[k] !== undefined ? memoria[k] : def; }
    },
    guardar: function (k, v) {
      memoria[k] = v;
      try { localStorage.setItem("yts:" + k, JSON.stringify(v)); } catch (e) { /* modo privado o bloqueado: queda en memoria */ }
    }
  };
  function progreso() {
    var p = Alm.leer("progreso", null) || {};
    p.estudiado = p.estudiado || {}; p.quiz = p.quiz || {}; p.cartas = p.cartas || {};
    return p;
  }
  function guardarProgreso(p) { Alm.guardar("progreso", p); }

  var reducir = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function ico(n) { return '<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-' + n + '"/></svg>'; }
  function md(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>"); }

  // ------------------------------------------------------------ preferencias: modo oscuro y tamaño de letra
  var prefs = Alm.leer("prefs", {}) || {};
  // tres fondos: día (claro), noche (oscuro) y lectura (sepia); el botón los recorre en ese orden
  var MODOS = ["claro", "oscuro", "lectura"], NOMBRE = { claro: "día", oscuro: "noche", lectura: "lectura" };
  function modoActual() {
    if (MODOS.indexOf(prefs.tema) >= 0) return prefs.tema;
    return (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) ? "oscuro" : "claro";
  }
  function aplicarPrefs() {
    var m = modoActual(), sig = MODOS[(MODOS.indexOf(m) + 1) % 3];
    H.classList.toggle("oscuro", m === "oscuro");
    H.classList.toggle("lectura", m === "lectura");
    H.style.setProperty("--escala", prefs.letra || 1);
    $$("[data-tema-oscuro]").forEach(function (b) {
      b.setAttribute("aria-label", "Fondo: " + NOMBRE[m] + ". Cambiar a " + NOMBRE[sig]);
      b.setAttribute("title", "Fondo: " + NOMBRE[m] + " (toca para " + NOMBRE[sig] + ")");
    });
  }
  aplicarPrefs();
  $$("[data-tema-oscuro]").forEach(function (b) {
    b.addEventListener("click", function () { var m = modoActual(); prefs.tema = MODOS[(MODOS.indexOf(m) + 1) % 3]; Alm.guardar("prefs", prefs); aplicarPrefs(); });
  });
  $$("[data-letra]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = Math.round(((prefs.letra || 1) + 0.1 * Number(b.getAttribute("data-letra"))) * 100) / 100;
      prefs.letra = Math.min(1.4, Math.max(0.85, v)); Alm.guardar("prefs", prefs); aplicarPrefs();
    });
  });
  var bMenu = $(".btn-menu"), menu = $("#menu-principal");
  if (bMenu && menu) bMenu.addEventListener("click", function () {
    var abierto = menu.classList.toggle("abierto"); bMenu.setAttribute("aria-expanded", abierto ? "true" : "false");
  });

  // ------------------------------------------------------------ animaciones de entrada
  function observarEntradas() {
    var elems = $$(".aparece, .diagrama");
    if (!("IntersectionObserver" in window) || reducir) { elems.forEach(function (e) { e.classList.add("visible"); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    elems.forEach(function (e) { io.observe(e); });
  }

  // ------------------------------------------------------------ modo libro (páginas de subtema)
  function iniciarLibro(libro) {
    var hojas = $$(".hoja", libro), N = hojas.length, actual = 0;
    if (!N) return;
    hojas.forEach(function (h, i) { if (h.classList.contains("activa")) actual = i; });
    var barraSitio = $(".barra"), toc = $("#indice-libro"), btnIndice = $("[data-indice]", libro);
    var velo = $(".libro-velo", libro), voz = $("[data-libro-voz]", libro), cont = $(".hojas", libro);
    var enlaces = $$("a[data-hoja]", toc);
    var urlAnt = libro.getAttribute("data-ant"), urlSig = libro.getAttribute("data-sig");
    var tAnt = libro.getAttribute("data-ant-t"), tSig = libro.getAttribute("data-sig-t");
    var escritorio = window.matchMedia("(min-width: 1024px)");

    function altoBarra() { return barraSitio ? barraSitio.offsetHeight : 0; }
    function ajustarAlto() { H.style.setProperty("--alto-barra", altoBarra() + "px"); }
    ajustarAlto(); window.addEventListener("resize", ajustarAlto);

    function titulo(i) { return hojas[i] ? hojas[i].getAttribute("data-titulo") : ""; }
    function pintar() {
      $("[data-pag-actual]", libro).textContent = actual + 1;
      $("[data-pag-titulo]", libro).textContent = titulo(actual);
      $(".libro-progreso span", libro).style.width = ((actual + 1) / N * 100) + "%";
      enlaces.forEach(function (a) {
        var on = +a.getAttribute("data-hoja") === actual;
        a.classList.toggle("activo", on);
        if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      });
      var hayAnt = actual > 0 || !!urlAnt, haySig = actual < N - 1 || !!urlSig;
      $$("[data-pag=ant]", libro).forEach(function (b) { b.disabled = !hayAnt; });
      $$("[data-pag=sig]", libro).forEach(function (b) { b.disabled = !haySig; });
      $("[data-paso-ant-t]", libro).textContent = actual > 0 ? "Página anterior" : (urlAnt ? "Subtema anterior" : "Página anterior");
      $("[data-tit-ant]", libro).textContent = actual > 0 ? titulo(actual - 1) : (tAnt || "");
      $("[data-paso-sig-t]", libro).textContent = actual < N - 1 ? "Página siguiente" : (urlSig ? "Subtema siguiente" : "Fin del curso");
      $("[data-tit-sig]", libro).textContent = actual < N - 1 ? titulo(actual + 1) : (tSig || "");
      $("[data-pag=ant]", libro).setAttribute("aria-label", actual > 0 ? "Página anterior: " + titulo(actual - 1) : (tAnt ? "Ir al " + tAnt : "Página anterior"));
      $("[data-pag=sig]", libro).setAttribute("aria-label", actual < N - 1 ? "Página siguiente: " + titulo(actual + 1) : (tSig ? "Ir al " + tSig : "Página siguiente"));
    }
    function subirAlLibro() {
      var y = libro.getBoundingClientRect().top + window.pageYOffset - altoBarra() - 8;
      if (window.pageYOffset > y) window.scrollTo(0, Math.max(0, y));
    }
    function ir(i, op) {
      op = op || {};
      if (i < 0) { if (urlAnt) location.href = urlAnt + "#fin"; return; }
      if (i >= N) { if (urlSig) location.href = urlSig; return; }
      if (i !== actual) {
        var dir = i > actual ? "adelante" : "atras";
        hojas[actual].classList.remove("activa", "entra-adelante", "entra-atras");
        actual = i;
        var h = hojas[i];
        h.classList.remove("entra-adelante", "entra-atras");
        void h.offsetWidth; // reinicia la animación
        h.classList.add("activa");
        if (!reducir) h.classList.add("entra-" + dir);
        pintar();
        var ancla = h.getAttribute("data-ancla");
        try { history.replaceState(null, "", i === 0 ? location.pathname + location.search : "#" + ancla); } catch (e) {}
        var p = progreso(); if (p.ultimo && p.ultimo.codigo === PAG.codigo) { p.ultimo.seccion = i === 0 ? "" : ancla; guardarProgreso(p); }
        if (voz) voz.textContent = "Página " + (i + 1) + " de " + N + ": " + titulo(i);
      }
      if (!op.sinSubir) subirAlLibro();
      if (op.foco) { var t = $("h2, h3", hojas[i]) || hojas[i]; t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    }
    // índice desplegable (en celular y tableta)
    function abrirIndice() {
      if (escritorio.matches) { var a0 = $("a.activo", toc); if (a0) a0.focus(); return; }
      toc.classList.add("abierto"); velo.hidden = false; btnIndice.setAttribute("aria-expanded", "true");
      var a = $("a.activo", toc) || $("a", toc); if (a) { a.focus(); a.scrollIntoView({ block: "nearest" }); }
    }
    function cerrarIndice(devolverFoco) {
      if (!toc.classList.contains("abierto")) return;
      toc.classList.remove("abierto"); velo.hidden = true; btnIndice.setAttribute("aria-expanded", "false");
      if (devolverFoco) btnIndice.focus();
    }
    btnIndice.addEventListener("click", function () { if (toc.classList.contains("abierto")) cerrarIndice(true); else abrirIndice(); });
    $$("[data-indice-cerrar]", libro).forEach(function (b) { b.addEventListener("click", function () { cerrarIndice(true); }); });
    $$("[data-pag]", libro).forEach(function (b) {
      b.addEventListener("click", function () { ir(actual + (b.getAttribute("data-pag") === "sig" ? 1 : -1), { foco: b.classList.contains("libro-paso") }); });
    });
    // enlaces internos (#ancla): abren la página donde está el destino
    D.addEventListener("click", function (ev) {
      var a = ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = decodeURIComponent(a.getAttribute("href").slice(1));
      var el = id && D.getElementById(id), h = el && el.closest ? el.closest(".hoja") : null;
      if (!h) return;
      ev.preventDefault();
      var dato = a.getAttribute("data-hoja");
      cerrarIndice(false);
      ir(hojas.indexOf(h), { foco: true });
      if (dato === null && el.id !== h.getAttribute("data-ancla")) el.scrollIntoView({ block: "start" });
    });
    // teclado: flechas izquierda y derecha
    D.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { cerrarIndice(true); return; }
      if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
      if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      var t = ev.target, tag = (t.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || t.isContentEditable) return;
      if (t.closest && t.closest(".tabla-envoltura, .diagrama-lienzo, [role=listbox]")) return;
      ev.preventDefault();
      ir(actual + (ev.key === "ArrowRight" ? 1 : -1));
    });
    // deslizar con el dedo
    var x0 = null, y0 = 0, t0 = 0;
    cont.addEventListener("touchstart", function (ev) {
      if (ev.touches.length !== 1 || (ev.target.closest && ev.target.closest(".diagrama-lienzo, .tabla-envoltura, .cartas, input, textarea, select"))) { x0 = null; return; }
      x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; t0 = Date.now();
    }, { passive: true });
    cont.addEventListener("touchend", function (ev) {
      if (x0 === null) return;
      var dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && Date.now() - t0 < 900) ir(actual + (dx < 0 ? 1 : -1));
    }, { passive: true });

    pintar();
    // llegada con #ancla (buscador, «continúa», glosario): ir al punto exacto
    var hash = decodeURIComponent(location.hash.slice(1));
    if (hash === "fin") { try { history.replaceState(null, "", "#" + hojas[actual].getAttribute("data-ancla")); } catch (e) {} }
    else if (hash) {
      var dest = D.getElementById(hash);
      if (dest && dest.closest(".hoja") && dest.id !== hojas[actual].getAttribute("data-ancla")) setTimeout(function () { dest.scrollIntoView({ block: "start" }); }, 60);
    }
    if (actual > 0) {
      if (voz) voz.textContent = "Página " + (actual + 1) + " de " + N + ": " + titulo(actual);
      var p1 = progreso(); if (p1.ultimo && p1.ultimo.codigo === PAG.codigo) { p1.ultimo.seccion = hojas[actual].getAttribute("data-ancla"); guardarProgreso(p1); }
    }
  }

  // ------------------------------------------------------------ buscador sin internet
  var INDICE = window.YTS_INDICE || [], DATOS = window.YTS_DATOS || { temas: [], subtemas: [] };
  var cacheIdx = null;
  function prep() {
    if (cacheIdx) return cacheIdx;
    cacheIdx = INDICE.map(function (e) {
      var t = norm(e.t), x = norm(e.x || "");
      return { e: e, t: t, x: x, pal: t.split(/[^a-z0-9ñ]+/).filter(Boolean) };
    });
    return cacheIdx;
  }
  function lev1(a, b) { // ¿distancia de edición ≤ 1?
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, dif = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++dif > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return dif + (a.length - i) + (b.length - j) <= 1;
  }
  function buscar(q, max) {
    var nq = norm(q).trim();
    var toks = nq.split(/[^a-z0-9ñ]+/).filter(function (t) { return t.length >= 2; });
    if (!toks.length) return [];
    var res = [];
    prep().forEach(function (r) {
      var total = 0, todos = true;
      toks.forEach(function (tk) {
        var s = 0;
        if (r.pal.indexOf(tk) >= 0) s = 12;
        else if (r.pal.some(function (p) { return p.indexOf(tk) === 0; })) s = 8;
        else if (r.t.indexOf(tk) >= 0) s = 6;
        if (r.x.indexOf(tk) >= 0) s += 3 + Math.min(3, r.x.split(tk).length - 2);
        if (!s && tk.length >= 5 && r.pal.some(function (p) { return lev1(tk, p.slice(0, tk.length + 1)) || lev1(tk, p); })) s = 4;
        if (!s && tk.length >= 5 && r.x.split(/[^a-z0-9ñ]+/).some(function (p) { return p.length >= 4 && lev1(tk, p); })) s = 2;
        if (!s) todos = false;
        total += s;
      });
      if (!todos) return;
      if (r.t.indexOf(nq) >= 0) total += 15; else if (r.x.indexOf(nq) >= 0) total += 5;
      if (r.e.c === "Glosario") total += 2;
      res.push({ e: r.e, s: total });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    return res.slice(0, max || 50);
  }
  function resaltar(texto, q) {
    var toks = norm(q).split(/[^a-z0-9ñ]+/).filter(function (t) { return t.length >= 2; });
    var n = norm(texto), marcas = [];
    toks.forEach(function (tk) { var i = n.indexOf(tk); while (i >= 0) { marcas.push([i, i + tk.length]); i = n.indexOf(tk, i + tk.length); } });
    marcas.sort(function (a, b) { return a[0] - b[0]; });
    var out = "", pos = 0;
    marcas.forEach(function (m) { if (m[0] < pos) return; out += esc(texto.slice(pos, m[0])) + "<mark>" + esc(texto.slice(m[0], m[1])) + "</mark>"; pos = m[1]; });
    return out + esc(texto.slice(pos));
  }
  function fragmento(x, q) {
    var toks = norm(q).split(/[^a-z0-9ñ]+/).filter(function (t) { return t.length >= 2; });
    var n = norm(x), i = -1;
    toks.some(function (t) { i = n.indexOf(t); return i >= 0; });
    var ini = Math.max(0, (i < 0 ? 0 : i) - 70), fin = Math.min(x.length, ini + 190);
    return (ini > 0 ? "…" : "") + resaltar(x.slice(ini, fin), q) + (fin < x.length ? "…" : "");
  }

  // autocompletar en la barra y en la portada
  $$("[data-autocompletar]").forEach(function (inp, k) {
    var form = inp.form, caja = form && $(".sugerencias", form);
    if (!caja) return;
    var idCaja = "sug-" + k; caja.id = idCaja;
    inp.setAttribute("role", "combobox"); inp.setAttribute("aria-autocomplete", "list"); inp.setAttribute("aria-expanded", "false"); inp.setAttribute("aria-controls", idCaja);
    var sel = -1;
    function cerrar() { caja.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); sel = -1; }
    function marcar(i) {
      var op = $$("a", caja); if (!op.length) return;
      sel = (i + op.length) % op.length;
      op.forEach(function (a, j) { a.setAttribute("aria-selected", j === sel ? "true" : "false"); });
      inp.setAttribute("aria-activedescendant", op[sel].id);
    }
    inp.addEventListener("input", function () {
      var q = inp.value.trim();
      if (q.length < 2) return cerrar();
      var r = buscar(q, 6);
      caja.innerHTML = r.map(function (x, j) {
        return '<a role="option" id="' + idCaja + '-' + j + '" aria-selected="false" href="' + esc(x.e.u) + '">' + resaltar(x.e.t, q) + "<small>" + esc(x.e.c) + "</small></a>";
      }).join("") + '<a role="option" id="' + idCaja + '-todas" class="todas" aria-selected="false" href="buscar.html?q=' + encodeURIComponent(q) + '">Ver todos los resultados de «' + esc(q) + "»</a>";
      caja.hidden = false; inp.setAttribute("aria-expanded", "true"); sel = -1;
    });
    inp.addEventListener("keydown", function (ev) {
      if (caja.hidden) return;
      if (ev.key === "ArrowDown") { ev.preventDefault(); marcar(sel + 1); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); marcar(sel - 1); }
      else if (ev.key === "Escape") { cerrar(); }
      else if (ev.key === "Enter" && sel >= 0) { ev.preventDefault(); location.href = $$("a", caja)[sel].getAttribute("href"); }
    });
    D.addEventListener("click", function (ev) { if (!form.contains(ev.target)) cerrar(); });
  });

  // página de resultados
  var listaRes = $("[data-resultados]");
  if (listaRes) {
    var q = new URLSearchParams(location.search).get("q") || "";
    var inpQ = $("#q-pagina"); if (inpQ) inpQ.value = q;
    var resumen = $("[data-resumen]");
    if (q.trim()) {
      var r = buscar(q, 60);
      resumen.textContent = r.length ? r.length + (r.length === 1 ? " resultado" : " resultados") + " para «" + q + "»." : "No encontré nada para «" + q + "». Revisa la ortografía o prueba con otra palabra.";
      listaRes.innerHTML = r.map(function (x) {
        return '<li><a href="' + esc(x.e.u) + '"><small>' + esc(x.e.c) + "</small><strong>" + resaltar(x.e.t, q) + "</strong><p>" + fragmento(x.e.x || "", q) + "</p></a></li>";
      }).join("");
    } else { resumen.textContent = "Escribe una palabra para buscar."; if (inpQ) inpQ.focus(); }
  }

  // ------------------------------------------------------------ glosario: filtros
  var fGlos = $("[data-filtro-glosario]");
  if (fGlos) {
    var temaSel = "";
    var filtrar = function () {
      var t = norm(fGlos.value.trim()), visibles = 0;
      $$(".glosario-az .termino").forEach(function (el) {
        var ok = (!t || el.getAttribute("data-texto").indexOf(t) >= 0) && (!temaSel || (" " + el.getAttribute("data-temas") + " ").indexOf(" " + temaSel + " ") >= 0);
        el.classList.toggle("oculto", !ok); if (ok) visibles++;
      });
      $$(".glosario-az .letra").forEach(function (s) { s.classList.toggle("oculto", !$(".termino:not(.oculto)", s)); });
      $("[data-sin-resultados]").hidden = visibles > 0;
    };
    fGlos.addEventListener("input", filtrar);
    $$("[data-filtro-tema]").forEach(function (b) {
      b.addEventListener("click", function () {
        temaSel = b.getAttribute("data-filtro-tema");
        $$("[data-filtro-tema]").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        filtrar();
      });
    });
  }

  // ------------------------------------------------------------ barras de progreso (inicio y temas)
  function avanceSub(p, codigo) {
    if (p.estudiado[codigo]) return 100;
    var qz = p.quiz[codigo]; return qz ? Math.round((qz.mejor / qz.total) * 60) : 0;
  }
  function pintarBarras() {
    var p = progreso();
    $$("[data-barra-sub]").forEach(function (b) { var v = avanceSub(p, b.getAttribute("data-barra-sub")); b.firstElementChild.style.width = v + "%"; b.setAttribute("title", v + " % de avance"); });
    $$("[data-barra-tema]").forEach(function (b) {
      var tema = DATOS.temas.filter(function (t) { return t.id === b.getAttribute("data-barra-tema"); })[0];
      if (!tema) return;
      var est = tema.subtemas.filter(function (c) { return p.estudiado[c]; }).length;
      setTimeout(function () { b.firstElementChild.style.width = Math.round(100 * est / tema.subtemas.length) + "%"; }, 300);
    });
  }
  pintarBarras();

  // continúa donde te quedaste
  var cont = $("[data-continua]");
  if (cont) {
    var u = progreso().ultimo;
    var sub = u && DATOS.subtemas.filter(function (s) { return s.codigo === u.codigo && s.publicado; })[0];
    if (sub) {
      cont.hidden = false;
      $(".continua-in", cont).innerHTML = '<a href="' + esc(sub.url) + (u.seccion ? "#" + esc(u.seccion) : "") + '" style="--tema:' + sub.color + '"><span><small>Tema ' + sub.codigo.split(".")[0] + "</small><strong>" + esc(sub.codigo + " " + sub.titulo) + "</strong>" +
        (progreso().estudiado[sub.codigo] ? "Ya lo marcaste como estudiado. ¿Repasas las tarjetas?" : "Sigue leyendo donde lo dejaste.") + "</span>" + ico("flecha") + "</a>";
    }
  }

  // ------------------------------------------------------------ página de subtema
  var datosPag = $("#datos-pagina");
  var PAG = datosPag ? JSON.parse(datosPag.textContent) : null;
  if (PAG) {
    // registro de la última visita
    var p0 = progreso(); p0.ultimo = { codigo: PAG.codigo, ts: Date.now() }; guardarProgreso(p0);

    // marcar como estudiado
    $$("[data-estudiado]").forEach(function (b) {
      var pinta = function () {
        var on = !!progreso().estudiado[PAG.codigo];
        b.setAttribute("aria-pressed", on ? "true" : "false");
        $("span", b).textContent = on ? "Estudiado" : "Marcar como estudiado";
      };
      pinta();
      b.addEventListener("click", function () {
        var p = progreso();
        if (p.estudiado[PAG.codigo]) delete p.estudiado[PAG.codigo]; else p.estudiado[PAG.codigo] = Date.now();
        guardarProgreso(p); pinta();
      });
    });
    $$("[data-imprimir]").forEach(function (b) { b.addEventListener("click", function () { window.print(); }); });

    // ---------------------------------------------------------- modo libro: páginas que se pasan hacia los lados
    var libro = $("[data-libro]");
    if (libro && H.classList.contains("libro")) iniciarLibro(libro);

    // índice lateral activo y sección para «continúa» (solo si no hay modo libro)
    var enlacesToc = $$(".toc > ol > li > a");
    if (!libro && "IntersectionObserver" in window && enlacesToc.length) {
      var io2 = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (!en.isIntersecting) return;
          var id = en.target.id;
          enlacesToc.forEach(function (a) { a.classList.toggle("activo", a.getAttribute("href") === "#" + id); });
          var p = progreso(); if (p.ultimo && p.ultimo.codigo === PAG.codigo) { p.ultimo.seccion = id; guardarProgreso(p); }
        });
      }, { rootMargin: "-30% 0px -60% 0px" });
      $$(".bloque").forEach(function (s) { io2.observe(s); });
    }

    // tarjetas de memoria
    var cajaC = $("[data-cartas]");
    if (cajaC && PAG.cartas && PAG.cartas.length) {
      var idx = 0;
      var estadoC = function () { return progreso().cartas[PAG.codigo] || {}; };
      var dibujarC = function (girar) {
        var c = PAG.cartas[idx], est = estadoC(), e = est[idx];
        var sabidas = PAG.cartas.filter(function (_, k) { return est[k] === "sabida"; }).length;
        $("[data-contador-cartas]").textContent = "(" + sabidas + " de " + PAG.cartas.length + " sabidas)";
        cajaC.innerHTML =
          '<button type="button" class="carta' + (girar ? " girada" : "") + '" aria-label="Tarjeta ' + (idx + 1) + " de " + PAG.cartas.length + '. Toca para girarla.">' +
          '<span class="carta-in"><span class="carta-cara carta-frente">' + (e ? '<span class="carta-estado">' + (e === "sabida" ? "La sé" : "Repasar") + "</span>" : "") + '<span class="carta-txt">' + md(c.frente) + "</span>" +
          '<span class="carta-pista">' + ico("girar") + " Toca para ver la respuesta</span></span>" +
          '<span class="carta-cara carta-reverso"><span class="carta-txt">' + md(c.reverso) + "</span></span></span></button>" +
          '<p class="sr-only" aria-live="polite" data-voz></p>' +
          '<div class="cartas-control"><button type="button" class="btn btn-sec" data-c="ant">' + ico("atras") + "Anterior</button>" +
          '<button type="button" class="btn btn-repasar" data-c="repasar">Repasar</button><button type="button" class="btn btn-sabida" data-c="sabida">' + ico("check") + "La sé</button>" +
          '<button type="button" class="btn btn-sec" data-c="sig">Siguiente' + ico("flecha") + "</button></div>" +
          '<div class="puntos-cartas" aria-hidden="true">' + PAG.cartas.map(function (_, k) { return '<span class="' + (est[k] || "") + (k === idx ? " actual" : "") + '"></span>'; }).join("") + "</div>";
        var carta = $(".carta", cajaC);
        carta.addEventListener("click", function () {
          carta.classList.toggle("girada");
          $("[data-voz]", cajaC).textContent = carta.classList.contains("girada") ? "Respuesta: " + c.reverso.replace(/\*/g, "") : "Pregunta: " + c.frente.replace(/\*/g, "");
        });
        $$("[data-c]", cajaC).forEach(function (b) {
          b.addEventListener("click", function () {
            var a = b.getAttribute("data-c");
            if (a === "sabida" || a === "repasar") {
              var p = progreso(); p.cartas[PAG.codigo] = p.cartas[PAG.codigo] || {}; p.cartas[PAG.codigo][idx] = a; guardarProgreso(p);
              idx = (idx + 1) % PAG.cartas.length;
            } else idx = (idx + (a === "sig" ? 1 : -1) + PAG.cartas.length) % PAG.cartas.length;
            dibujarC(false);
            $(".carta", cajaC).focus();
          });
        });
      };
      dibujarC(false);
    }

    // mini-quiz
    var cajaQ = $("[data-quiz]");
    if (cajaQ && PAG.quiz && PAG.quiz.length) {
      var dibujarQ = function () {
        var resp = 0, aciertos = 0;
        cajaQ.innerHTML = PAG.quiz.map(function (q, k) {
          return '<div class="quiz-preg" data-q="' + k + '"><fieldset><legend><span class="quiz-num">' + (k + 1) + "</span>" + md(q.pregunta) + "</legend>" +
            q.opciones.map(function (o, j) { return '<button type="button" class="quiz-op" data-op="' + j + '"><span class="letra">' + "ABCDE"[j] + ".</span><span>" + md(o) + "</span></button>"; }).join("") +
            '<div class="quiz-retro-caja" aria-live="polite"></div></fieldset></div>';
        }).join("") + '<div class="quiz-final" data-final hidden></div>';
        $$(".quiz-preg", cajaQ).forEach(function (bq) {
          var k = Number(bq.getAttribute("data-q")), q = PAG.quiz[k];
          $$(".quiz-op", bq).forEach(function (bo) {
            bo.addEventListener("click", function () {
              var j = Number(bo.getAttribute("data-op")), bien = j === q.correcta;
              $$(".quiz-op", bq).forEach(function (x) { x.disabled = true; });
              bo.classList.add(bien ? "correcta" : "incorrecta");
              $$(".quiz-op", bq)[q.correcta].classList.add("correcta");
              $(".quiz-retro-caja", bq).innerHTML = '<div class="quiz-retro ' + (bien ? "ok" : "mal") + '">' + (bien ? "¡Correcto!" : "No es esa. La respuesta correcta es la " + "ABCDE"[q.correcta] + ".") + "<span>" + md(q.explicacion) + "</span></div>";
              resp++; if (bien) aciertos++;
              if (resp === PAG.quiz.length) {
                var p = progreso(), ant = p.quiz[PAG.codigo];
                p.quiz[PAG.codigo] = { mejor: Math.max(aciertos, ant ? ant.mejor : 0), ultimo: aciertos, total: PAG.quiz.length, fecha: Date.now() };
                guardarProgreso(p);
                var fin = $("[data-final]", cajaQ); fin.hidden = false;
                fin.innerHTML = "<strong>" + aciertos + " / " + PAG.quiz.length + "</strong><p>" +
                  (aciertos === PAG.quiz.length ? "¡Perfecto! Dominas este subtema." : aciertos >= 3 ? "¡Bien! Repasa las explicaciones de las que fallaste." : "Vuelve a leer los apuntes y las tarjetas, y reinténtalo.") +
                  '</p><button type="button" class="btn" data-reintentar>' + ico("girar") + "Reintentar</button>";
                $("[data-reintentar]", fin).addEventListener("click", function () { dibujarQ(); cajaQ.querySelector(".quiz-op").focus(); });
                pintarBarras();
              }
            });
          });
        });
      };
      dibujarQ();
    }

    // video con carga diferida
    $$(".video-fachada").forEach(function (f) {
      $("button", f).addEventListener("click", function () {
        f.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(f.getAttribute("data-video")) + '?autoplay=1&rel=0" title="Video del subtema" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
      });
    });
  }

  // ------------------------------------------------------------ diagramas interactivos
  $$(".diagrama").forEach(function (fig) {
    var svg = $("svg", fig), info = $(".diagrama-info", fig);
    if (!svg) return;
    $$(".trazo", svg).forEach(function (el) { try { el.style.setProperty("--len", Math.ceil(el.getTotalLength()) + 1); } catch (e) { } });
    var zonas = $$("[data-titulo]", svg);
    zonas.forEach(function (z) {
      z.setAttribute("tabindex", "0"); z.setAttribute("role", "button");
      z.setAttribute("aria-label", z.getAttribute("data-titulo") + ": ver explicación");
      var activar = function () {
        var ya = z.classList.contains("activo");
        zonas.forEach(function (o) { o.classList.remove("activo"); o.setAttribute("aria-pressed", "false"); });
        if (ya) { svg.classList.remove("hay-activo"); info.innerHTML = '<p class="diagrama-ayuda">' + ico("mano") + " Toca otra zona para ver su explicación.</p>"; return; }
        z.classList.add("activo"); z.setAttribute("aria-pressed", "true"); svg.classList.add("hay-activo");
        info.innerHTML = '<p class="di-t">' + esc(z.getAttribute("data-titulo")) + "</p><p>" + md(z.getAttribute("data-info") || "") + "</p>";
      };
      z.addEventListener("click", activar);
      z.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); activar(); } });
    });
  });

  // ------------------------------------------------------------ página Mi progreso
  var resP = $("[data-resumen-progreso]");
  if (resP) {
    var pintarProgreso = function () {
      var p = progreso();
      var pubs = DATOS.subtemas.filter(function (s) { return s.publicado; });
      var est = DATOS.subtemas.filter(function (s) { return p.estudiado[s.codigo]; }).length;
      var quizzes = Object.keys(p.quiz), sumaM = 0;
      quizzes.forEach(function (c) { sumaM += p.quiz[c].mejor / p.quiz[c].total; });
      var pend = 0;
      pubs.forEach(function (s) { var e = p.cartas[s.codigo] || {}; Object.keys(e).forEach(function (k) { if (e[k] === "repasar") pend++; }); });
      resP.innerHTML =
        '<div class="dato"><strong>' + est + " / " + DATOS.subtemas.length + "</strong><span>subtemas estudiados</span></div>" +
        '<div class="dato"><strong>' + quizzes.length + "</strong><span>mini-quizzes hechos</span></div>" +
        '<div class="dato"><strong>' + (quizzes.length ? Math.round(100 * sumaM / quizzes.length) + " %" : "—") + "</strong><span>promedio de tus mejores puntajes</span></div>" +
        '<div class="dato"><strong>' + pend + "</strong><span>tarjetas por repasar</span></div>";
      $("[data-tabla-progreso]").innerHTML = DATOS.temas.map(function (t) {
        var filas = DATOS.subtemas.filter(function (s) { return s.tema === t.id; }).map(function (s) {
          var q = p.quiz[s.codigo], e = p.cartas[s.codigo] || {}, sab = 0, rep = [];
          Object.keys(e).forEach(function (k) { if (e[k] === "sabida") sab++; else if (e[k] === "repasar") rep.push(s.cartasTxt[k]); });
          var nombre = s.publicado ? '<a href="' + esc(s.url) + '">' + esc(s.codigo + " " + s.titulo) + "</a>" : esc(s.codigo + " " + s.titulo) + " <em>(en preparación)</em>";
          return "<tr><th scope=\"row\">" + nombre + (rep.length ? '<p class="pendientes-lista">Por repasar: ' + rep.map(function (x) { return esc(String(x).replace(/\*/g, "")); }).join(" · ") + "</p>" : "") + "</th>" +
            "<td>" + (p.estudiado[s.codigo] ? '<span class="estado-si">Sí</span>' : '<span class="estado-no">No</span>') + "</td>" +
            "<td>" + (q ? q.mejor + " / " + q.total + " (último: " + q.ultimo + ")" : "—") + "</td>" +
            "<td>" + (s.cartas ? sab + " de " + s.cartas + " sabidas" + (rep.length ? ", " + rep.length + " por repasar" : "") : "—") + "</td></tr>";
        }).join("");
        return '<h2><i style="--c:' + t.color + '" aria-hidden="true"></i>Tema ' + t.num + " · " + esc(t.titulo) + '</h2><div class="tabla-envoltura" tabindex="0" role="region" aria-label="Progreso del tema ' + t.num + '"><table><thead><tr><th scope="col">Subtema</th><th scope="col">Estudiado</th><th scope="col">Mejor quiz</th><th scope="col">Tarjetas</th></tr></thead><tbody>' + filas + "</tbody></table></div>";
      }).join("");
    };
    pintarProgreso();
    var bBorrar = $("[data-borrar-progreso]");
    if (bBorrar) bBorrar.addEventListener("click", function () {
      if (confirm("¿Seguro que quieres borrar todo tu progreso guardado en este navegador? No se puede deshacer.")) { guardarProgreso({}); pintarProgreso(); }
    });
  }

  observarEntradas();
})();
