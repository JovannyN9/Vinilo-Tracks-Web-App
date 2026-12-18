/* =========================================================
   Vinilo Tracks — utilidades compartidas por todas las páginas
   window.VT = { esc, fecha, json, wishlist, toast, tarjetas... }
   ========================================================= */
(function () {
  const VT = (window.VT = {});

  /* =======================================================
     IDIOMA
     El servidor manda <html lang="en"> en las páginas /en.
     VT.t("texto en español", "English text") escoge según la página.
     ======================================================= */
  VT.lang = document.documentElement.lang === "en" ? "en" : "es";
  VT.t = (es, en) => (VT.lang === "en" ? en : es);
  VT.locale = VT.lang === "en" ? "en-US" : "es-MX";
  const esRutaEn = p => p === "/en" || p.startsWith("/en/");
  const NO_TRADUCIR = /^\/(en(\/|$|[?#])|img\/|js\/|css\/|api\/|contenido\/|video\/|favicon|site\.webmanifest|feed|sitemap|robots)/;
  /* "/resenas" → "/en/resenas" cuando la página está en inglés */
  VT.url = href => {
    if (VT.lang !== "en" || !href || href[0] !== "/" || href.startsWith("//") || NO_TRADUCIR.test(href)) return href;
    if (href === "/") return "/en";
    return "/en" + (href[1] === "#" || href[1] === "?" ? href.slice(1) : href);
  };
  /* la misma página en el otro idioma */
  VT.urlEnIdioma = lang => {
    const p = location.pathname;
    const base = esRutaEn(p) ? p.slice(3) || "/" : p;
    const destino = lang === "en" ? (base === "/" ? "/en" : "/en" + base) : base;
    return destino + location.search + location.hash;
  };
  /* el botón ES / EN guarda la elección por un año (el servidor la lee en la cookie vt_lang) */
  VT.cambiarIdioma = lang => {
    document.cookie = `vt_lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
    location.href = VT.urlEnIdioma(lang);
  };
  /* en inglés, los links internos que pinta el JavaScript también van a /en */
  if (VT.lang === "en") {
    const arreglar = raiz => raiz.querySelectorAll?.('a[href^="/"]:not([data-idioma])').forEach(a => {
      const h = a.getAttribute("href"), n = VT.url(h);
      if (n !== h) a.setAttribute("href", n);
    });
    const vigilar = () => {
      arreglar(document);
      new MutationObserver(cs => cs.forEach(c => c.addedNodes.forEach(n => n.nodeType === 1 && (n.matches?.('a[href^="/"]') ? arreglar(n.parentElement || n) : arreglar(n)))))
        .observe(document.body, { childList: true, subtree: true });
    };
    document.body ? vigilar() : document.addEventListener("DOMContentLoaded", vigilar);
  }

  /* =======================================================
     AMAZON (afiliados de Amazon US)
     Solo se muestra a quien está en Estados Unidos (por la zona horaria
     del dispositivo): desde otro país, amazon.com no paga comisión.
     Para cambiar el tag, cámbialo aquí.
     ======================================================= */
  VT.AMAZON_TAG = "jovannygarc08-20";
  VT.enEEUU = (() => {
    try { return /^(America\/(Los_Angeles|New_York|Chicago|Denver|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Nome|Yakutat|Adak|Menominee|Metlakatla|Indiana|Kentucky|North_Dakota)|Pacific\/Honolulu|US\/)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ""); }
    catch { return false; }
  })();
  /* búsqueda en la sección de música (CDs y vinilos) con nuestro tag */
  VT.linkAmazon = (artista, titulo) =>
    `https://www.amazon.com/s?k=${encodeURIComponent(`${artista} ${titulo} vinyl`.trim())}&i=popular&tag=${VT.AMAZON_TAG}`;
  VT.botonAmazon = (artista, titulo, clase = "pill") => !VT.enEEUU ? "" :
    `<a class="${clase} btn-amazon" href="${VT.esc(VT.linkAmazon(artista, titulo))}" target="_blank" rel="sponsored noopener">${VT.t("Comprar en Amazon", "Buy on Amazon")}</a>`;

  /* ---- texto seguro para meter en HTML ---- */
  VT.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---- fechas: "28 oct 2026" / "Oct 28, 2026" ---- */
  VT.fecha = iso => {
    try { return new Date(iso + "T12:00:00").toLocaleDateString(VT.locale, { day: "numeric", month: "short", year: "numeric" }).replace(".", ""); }
    catch { return iso; }
  };

  /* ---- fetch que entiende nuestros errores ---- */
  const cabeceraIdioma = () => (VT.lang === "en" ? { "X-Idioma": "en" } : {});
  VT.json = async url => {
    const r = await fetch(url, { headers: url.startsWith("/api/") ? cabeceraIdioma() : {} });
    let data = {};
    try { data = await r.json(); } catch {}
    if (!r.ok) throw new Error(data.error || `Error ${r.status}`);
    return data;
  };

  /* ---- contenido editorial (reseñas y noticias) ---- */
  /* en inglés se encima public/contenido/en/ (misma slug). Lo que no esté traducido sale en español. */
  let _res, _not;
  async function cargar(archivo) {
    const es = await VT.json(`/contenido/${archivo}`);
    if (VT.lang !== "en") return es;
    const en = new Map((await VT.json(`/contenido/en/${archivo}`).catch(() => [])).map(x => [x.slug, x]));
    return es.map(x => (en.has(x.slug) ? { ...x, ...en.get(x.slug) } : x));
  }
  const porFecha = l => l.sort((a, b) => b.fecha.localeCompare(a.fecha));
  VT.resenas = () => (_res ||= cargar("resenas.json").then(porFecha));
  VT.noticias = () => (_not ||= cargar("noticias.json").then(porFecha));

  /* ---- POST / DELETE a nuestro servidor ---- */
  VT.api = async (method, url, body) => {
    const r = await fetch(url, {
      method,
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...cabeceraIdioma() },
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin"
    });
    let data = {};
    try { data = await r.json(); } catch {}
    if (!r.ok) { const e = new Error(data.error || `Error ${r.status}`); e.status = r.status; throw e; }
    return data;
  };

  /* =======================================================
     CUENTA
     VT.cuenta.usuario → null o { id, email, nombre, avatar }
     ======================================================= */
  const oyentesCuenta = new Set();
  VT.cuenta = {
    usuario: null,
    login: false,          // ¿el servidor tiene Supabase configurado?
    google: false,         // ¿Google está activado en Supabase?
    listo: null,           // promesa: se resuelve cuando ya sabemos si hay sesión
    cambio(fn) { oyentesCuenta.add(fn); },
    _avisar() { oyentesCuenta.forEach(fn => fn(this.usuario)); },
    async entrar(email, password) {
      const d = await VT.api("POST", "/api/auth/entrar", { email, password });
      await this._conSesion(d.usuario, true);
      return d.usuario;
    },
    async registro(nombre, email, password) {
      const d = await VT.api("POST", "/api/auth/registro", { nombre, email, password });
      if (d.usuario) await this._conSesion(d.usuario, true);
      return d;
    },
    async salir() {
      await VT.api("POST", "/api/auth/salir").catch(() => {});
      this.usuario = null;
      guardarLocal([]);           // en una compu compartida, no dejamos la lista de otra persona
      this._avisar();
      VT.toast(VT.t("Cerraste sesión", "You signed out"));
    },
    async _conSesion(usuario, recienEntro) {
      this.usuario = usuario;
      await sincronizar(recienEntro);
      this._avisar();
    }
  };

  /* =======================================================
     WISHLIST
     - Sin cuenta: se guarda en este navegador (localStorage).
     - Con cuenta: se guarda en Supabase y localStorage es solo una copia rápida.
     ======================================================= */
  const KEY = "vt-wishlist";
  const oyentes = new Set();
  function leer() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  }
  function guardarLocal(lista) {
    try { localStorage.setItem(KEY, JSON.stringify(lista)); } catch {}
    oyentes.forEach(fn => fn(lista));
  }
  const enNube = () => !!VT.cuenta.usuario;
  const errorNube = () => VT.toast(VT.t("No se pudo guardar en tu cuenta. Revisa tu conexión.", "Couldn't save to your account. Check your connection."));

  /* al entrar: sube lo que había en el navegador y baja lo que hay en la nube */
  async function sincronizar(recienEntro) {
    try {
      const locales = leer();
      if (recienEntro && locales.length) await VT.api("POST", "/api/wishlist", { discos: locales });
      const { discos } = await VT.json("/api/wishlist");
      guardarLocal(discos);
      if (recienEntro && locales.length) VT.toast(VT.t(`Pasamos ${locales.length} ${locales.length === 1 ? "disco" : "discos"} a tu cuenta`, `Moved ${locales.length} ${locales.length === 1 ? "record" : "records"} to your account`));
    } catch (e) {
      console.warn("No se pudo sincronizar la wishlist:", e.message);
    }
  }

  VT.wishlist = {
    todos: leer,
    tiene: id => leer().some(d => String(d.id) === String(id)),
    agregar(disco) {
      if (this.tiene(disco.id)) return;
      const nuevo = { ...disco, guardado: Date.now() };
      guardarLocal([nuevo, ...leer()]);
      VT.toast(VT.t(`Guardado en tu wishlist: ${disco.titulo}`, `Saved to your wishlist: ${disco.titulo}`), { accion: VT.t("Ver", "View"), href: VT.url("/wishlist") });
      if (enNube()) VT.api("POST", "/api/wishlist", nuevo).catch(errorNube);
    },
    quitar(id) {
      const d = leer().find(x => String(x.id) === String(id));
      guardarLocal(leer().filter(x => String(x.id) !== String(id)));
      if (d) VT.toast(VT.t("Quitado de tu wishlist", "Removed from your wishlist"), { accion: VT.t("Deshacer", "Undo"), fn: () => VT.wishlist.agregar(d) });
      if (enNube()) VT.api("DELETE", `/api/wishlist/${encodeURIComponent(id)}`).catch(errorNube);
    },
    alternar(disco) { this.tiene(disco.id) ? this.quitar(disco.id) : this.agregar(disco); },
    vaciar() {
      guardarLocal([]);
      if (enNube()) VT.api("DELETE", "/api/wishlist").catch(errorNube);
    },
    cambio(fn) { oyentes.add(fn); }
  };
  // si abren otra pestaña y guardan algo, esta se actualiza
  window.addEventListener("storage", e => { if (e.key === KEY) oyentes.forEach(fn => fn(leer())); });

  /* ¿hay sesión? (se revisa una vez al cargar cada página) */
  VT.cuenta.listo = VT.json("/api/auth/yo")
    .then(async d => {
      VT.cuenta.login = !!d.login;
      VT.cuenta.google = !!d.google;
      if (d.usuario) await VT.cuenta._conSesion(d.usuario, false);
      else VT.cuenta._avisar();
    })
    .catch(() => VT.cuenta._avisar());

  /* botones "guardar": cualquier elemento con data-save='{"id":...}' */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-save]");
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    try { VT.wishlist.alternar(JSON.parse(b.dataset.save)); } catch {}
  });
  function pintarBotones() {
    document.querySelectorAll("[data-save]").forEach(b => {
      let id; try { id = JSON.parse(b.dataset.save).id; } catch { return; }
      const on = VT.wishlist.tiene(id);
      b.setAttribute("aria-pressed", on);
      const label = b.querySelector(".save-label");
      if (label) label.textContent = on ? (b.dataset.on || VT.t("En tu wishlist", "On your wishlist")) : (b.dataset.off || VT.t("Guardar en wishlist", "Save to wishlist"));
      b.setAttribute("aria-label", on ? VT.t("Quitar de tu wishlist", "Remove from your wishlist") : VT.t("Guardar en tu wishlist", "Save to your wishlist"));
    });
  }
  VT.pintarBotones = pintarBotones;
  VT.wishlist.cambio(pintarBotones);

  /* ---- toast (aviso pequeño abajo) ---- */
  let toastTimer;
  VT.toast = (msg, opts = {}) => {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = `<span>${VT.esc(msg)}</span>` + (opts.accion ? (opts.href ? `<a href="${opts.href}">${opts.accion}</a>` : `<button type="button">${opts.accion}</button>`) : "");
    if (opts.fn) t.querySelector("button").onclick = () => { opts.fn(); t.classList.remove("show"); };
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3800);
  };

  /* =======================================================
     TARJETAS reutilizables
     ======================================================= */
  const icoSave = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>`;
  VT.icoSave = icoSave;

  /* imagen con versiones ligeras (las arma scripts/imagenes.py; el servidor manda la lista en window.VT_IMG) */
  VT.img = (src, alt = "", o = {}) => {
    const m = (window.VT_IMG || {})[src];
    const base = String(src).replace(/^\/img\//, "").replace(/\.[a-z]+$/i, "");
    const ss = m && m.v && m.v.length ? ` srcset="${m.v.map(w => `/img/r/${base}-${w}.webp ${w}w`).join(", ")}, ${src} ${m.w}w" sizes="${o.sizes || "100vw"}"` : "";
    const wh = m ? ` width="${m.w}" height="${m.h}"` : "";
    return `<img src="${VT.esc(src)}"${ss}${wh} alt="${VT.esc(alt)}"${o.prioridad ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
  };
  const SIZES_TARJETA = "(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 30vw";

  VT.tarjetaResena = r => `
    <article class="card">
      <a class="card-link" href="/resenas/${r.slug}">
        <div class="cover">${VT.img(r.portada, VT.t(`Portada del disco ${r.titulo} de ${r.artista}`, `Album cover of ${r.titulo} by ${r.artista}`), { sizes: SIZES_TARJETA })}<span class="score"><span class="sr-only">${VT.t("Calificación: ", "Score: ")}</span>${r.calificacion.toFixed(1)}<span class="sr-only">${VT.t(" de 10", " out of 10")}</span></span></div>
        <span class="meta">${r.anio} · ${VT.esc(r.pais)} · ${VT.esc(r.estilo)}</span>
        <h3>${VT.esc(r.artista)} — ${VT.esc(r.titulo)}</h3>
        <p>${VT.esc(r.extracto)}</p>
        <span class="read" aria-hidden="true">${VT.t("Leer reseña →", "Read review →")}</span>
      </a>
    </article>`;

  VT.tarjetaNoticia = (n, grande = false) => `
    <article class="post${grande ? " post-big" : ""}">
      <a class="card-link" href="/noticias/${n.slug}">
        <div class="post-img">${VT.img(n.imagen, "", { sizes: grande ? "(max-width: 700px) 92vw, 60vw" : SIZES_TARJETA })}</div>
        <div class="post-txt">
          <span class="meta">${VT.esc(n.categoria)} · <time datetime="${VT.esc(n.fecha)}">${VT.fecha(n.fecha)}</time></span>
          <h3>${VT.esc(n.titulo)}</h3>
          <p>${VT.esc(n.extracto)}</p>
          <span class="read" aria-hidden="true">${VT.t("Leer nota →", "Read story →")}</span>
        </div>
      </a>
    </article>`;

  const paleta = [["#d9f86a","#060706"],["#ff5d8f","#ffe066"],["#4cc9f0","#ff5d8f"],["#ffb238","#4cc9f0"],["#b6ff3b","#ff5d8f"],["#eef0e6","#b6ff3b"],["#9b7bff","#d9f86a"]];
  VT.arteVacio = artista => {
    const h = [...(artista || "?")].reduce((s, ch) => s + ch.charCodeAt(0), 0);
    const [c1, c2] = paleta[h % paleta.length];
    const ini = (artista || "?").replace(/^(El|Los|La|Las)\s/, "").split(/\s+/).slice(0, 2).map(w => w[0]).join("");
    return { estilo: `--c1:${c1};--c2:${c2}`, ini };
  };

  /* disco de Discogs → tarjeta con botón de guardar */
  VT.tarjetaVinilo = d => {
    const a = VT.arteVacio(d.artista);
    const guardar = { id: d.id, titulo: d.titulo, artista: d.artista, anio: d.anio, pais: d.pais, portada: d.portada };
    const etiquetas = [...new Set([...(d.generos || []), ...(d.estilos || [])])].slice(0, 2).join(" / ");
    return `<div class="rel">
      <a href="/vinilo/${d.id}">
        <div class="art" style="${a.estilo}"><b>${VT.esc(a.ini)}</b>${d.portada ? `<img src="${VT.esc(d.portada)}" alt="${VT.t("Portada de", "Cover of")} ${VT.esc(d.titulo)}" loading="lazy">` : ""}</div>
        <strong>${VT.esc(d.titulo)}</strong>
        <span>${VT.esc(d.artista)}<br>${d.anio || "—"}${d.pais ? " · " + VT.esc(d.pais) : ""}${etiquetas ? " · " + VT.esc(etiquetas) : ""}</span>
      </a>
      <button class="save" type="button" data-save='${VT.esc(JSON.stringify(guardar))}' aria-pressed="false" aria-label="${VT.t("Guardar en tu wishlist", "Save to your wishlist")}">${icoSave}</button>
    </div>`;
  };

  /* tarjetas de producto (guías). Mismo HTML que rutas/seo.js */
  const linkAmazonProducto = q => `https://www.amazon.com/s?k=${encodeURIComponent(q)}&tag=${VT.AMAZON_TAG}`;
  VT.productos = lista => `<div class="productos">${lista.map((p, i) => `
    <article class="prod">
      <div class="prod-media${p.imagen ? (p.ajuste === "cover" ? " prod-media-cover" : "") : " prod-media-ph"}">
        ${p.imagen ? VT.img(p.imagen, `${p.marca} ${p.modelo}`, { sizes: "(max-width: 700px) 92vw, 320px" }) : `<div class="prod-ph" aria-hidden="true"><span class="prod-ph-disc"></span><b>${VT.esc(p.modelo)}</b><i>${VT.esc(p.marca)}</i></div>`}
        <span class="prod-n" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
      </div>
      <div class="prod-body">
        ${p.etiqueta ? `<span class="prod-tag">${VT.esc(p.etiqueta)}</span>` : ""}
        <h3 class="prod-name"><small>${VT.esc(p.marca)}</small>${VT.esc(p.modelo)}</h3>
        ${p.precio ? `<p class="prod-price"><span>${VT.t("Precio aprox.", "Approx. price")}</span> ${VT.esc(p.precio)}</p>` : ""}
        ${(p.specs || []).length ? `<ul class="prod-specs">${p.specs.map(s => `<li>${VT.esc(s)}</li>`).join("")}</ul>` : ""}
        <p class="prod-d">${VT.esc(p.d)}</p>
        ${p.amazon ? `<a class="btn-primary prod-buy" href="${VT.esc(linkAmazonProducto(p.amazon))}" target="_blank" rel="sponsored noopener">${VT.t("Ver precio en Amazon", "Check price on Amazon")} →</a>` : ""}
      </div>
    </article>`).join("")}</div>`;

  /* bloques de texto de reseñas/noticias */
  VT.cuerpo = bloques => bloques.map(b =>
    b.productos ? VT.productos(b.productos) :
    b.h2 ? `<h2>${VT.esc(b.h2)}</h2>` :
    b.lista ? `<ol>${b.lista.map(i => `<li>${VT.esc(i)}</li>`).join("")}</ol>` :
    b.items ? `<ol class="picks">${b.items.map(i => `<li><strong>${VT.esc(i.t)}</strong><span>${VT.esc(i.d)}</span></li>`).join("")}</ol>` :
    b.cita ? `<blockquote>${VT.esc(b.cita)}</blockquote>` :
    `<p>${VT.esc(b.p)}</p>`
  ).join("");

  VT.slug = () => decodeURIComponent(location.pathname.split("/").filter(Boolean).pop() || "");
})();
