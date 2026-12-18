/* =========================================================
   Vinilo Tracks — header, footer y panel de wishlist
   Se insertan en todas las páginas para no repetir código.
   ========================================================= */
(function () {
  const { esc, wishlist, icoSave, t } = window.VT;
  const ruta = location.pathname.replace(/^\/en(?=\/|$)/, "") || "/"; // misma lógica en español y en /en
  const activo = p => (p === "/" ? ruta === "/" || ruta.endsWith("index.html") : ruta.startsWith(p)) ? ' aria-current="page"' : "";

  const logo = `
    <svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor">
      <circle cx="50" cy="50" r="46" stroke-width="6"/><circle cx="50" cy="50" r="38" stroke-width="2"/>
      <path d="M26 38a28 28 0 0 1 12-12M22 42a32 32 0 0 1 20-20M74 62a28 28 0 0 1-12 12M78 58a32 32 0 0 1-20 20" stroke-width="2.4"/>
      <circle cx="50" cy="50" r="10" stroke-width="3"/><circle cx="50" cy="50" r="2" fill="currentColor"/>
    </svg>`;

  /* ---------- HEADER ---------- */
  const otroIdioma = VT.lang === "en" ? "es" : "en";
  /* el botón ES / EN guarda la elección (cookie) antes de cambiar de página */
  document.addEventListener("click", e => {
    const a = e.target.closest("a[data-idioma]");
    if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    VT.cambiarIdioma(a.dataset.idioma);
  });
  const header = document.getElementById("site-header");
  if (header) {
    header.outerHTML = `
    <header class="site-header">
      <div class="wrap bar">
        <a class="logo" href="/" aria-label="${t("Vinilo Tracks, inicio", "Vinilo Tracks, home")}">${logo}<span translate="no">VINILO TRACKS</span></a>
        <nav id="menu" aria-label="${t("Principal", "Main")}"><ul>
          <li><a href="/"${activo("/")}>Home</a></li>
          <li><a href="/resenas"${activo("/resenas")}>${t("Reseñas", "Reviews")}</a></li>
          <li><a href="/noticias"${activo("/noticias")}>Blog &amp; ${t("Noticias", "News")}</a></li>
          <li><a href="/identificar"${activo("/identificar")} class="nav-tool">${t("Identificador", "Identifier")}</a></li>
          <li><a href="/acordes"${activo("/acordes")} class="nav-tool">${t("Acordes", "Chords")}<span class="nav-new">${t("Nuevo", "New")}</span></a></li>
          <li><a href="/about"${activo("/about")}>About Tracks</a></li>
          <li class="lang-menu"><a href="${esc(VT.urlEnIdioma(otroIdioma))}" data-idioma="${otroIdioma}" hreflang="${otroIdioma}" lang="${otroIdioma}">${otroIdioma === "en" ? "English version" : "Versión en español"}</a></li>
        </ul></nav>
        <div class="bar-actions">
          <a class="btn-search" href="/#buscador">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
            <span>${t("Buscar vinilos", "Find records")}</span>
          </a>
          <a class="lang-btn" href="${esc(VT.urlEnIdioma(otroIdioma))}" data-idioma="${otroIdioma}" hreflang="${otroIdioma}" lang="${otroIdioma}" aria-label="${otroIdioma === "en" ? "Switch to English" : "Cambiar a español"}">${otroIdioma.toUpperCase()}</a>
          <button class="wl-btn" id="wl-open" type="button" aria-label="${t("Abrir tu wishlist", "Open your wishlist")}" aria-controls="wl-drawer" aria-expanded="false">
            ${icoSave}<span class="badge" id="wl-count" hidden>0</span>
          </button>
          <div class="acct" id="acct"></div>
          <button class="menu-btn" id="menu-btn" type="button" aria-label="${t("Abrir menú", "Open menu")}" aria-expanded="false" aria-controls="menu">
            <span></span><span></span>
          </button>
        </div>
      </div>
    </header>`;
  }

  /* menú en celular */
  const menuBtn = document.getElementById("menu-btn");
  menuBtn?.addEventListener("click", () => {
    const abierto = document.body.classList.toggle("menu-open");
    menuBtn.setAttribute("aria-expanded", abierto);
  });
  document.querySelectorAll("#menu a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu-open")));

  /* ---------- PANEL DE WISHLIST ---------- */
  document.body.insertAdjacentHTML("beforeend", `
    <div class="wl-backdrop" id="wl-backdrop" hidden></div>
    <aside class="drawer" id="wl-drawer" aria-label="${t("Tu wishlist", "Your wishlist")}" aria-hidden="true" tabindex="-1">
      <div class="drawer-head">
        <div><span class="eyebrow">${t("Guardados", "Saved")}</span><h2>${t("Tu wishlist", "Your wishlist")}</h2></div>
        <button class="x" id="wl-close" type="button" aria-label="${t("Cerrar wishlist", "Close wishlist")}">✕</button>
      </div>
      <div class="drawer-list" id="wl-list"></div>
      <div class="drawer-foot"><p class="drawer-note" id="wl-note" hidden>${t("Esta lista solo vive en este navegador: si borras el caché, se pierde. Con una cuenta gratis te sigue al celular y a la compu.", "This list only lives in this browser: clear your cache and it's gone. With a free account it follows you to your phone and computer.")} <button type="button" class="link-btn" data-auth="registro">${t("Crear cuenta", "Create account")}</button></p><a class="pill pill-solid" href="/wishlist">${t("Ver wishlist completa", "See full wishlist")}</a></div>
    </aside>`);

  const drawer = document.getElementById("wl-drawer");
  const backdrop = document.getElementById("wl-backdrop");
  const openBtn = document.getElementById("wl-open");
  drawer.inert = true; // cerrado: ni el teclado ni el lector de pantalla entran ahí
  function abrir() {
    drawer.inert = false;
    backdrop.hidden = false;
    requestAnimationFrame(() => document.body.classList.add("wl-open"));
    drawer.setAttribute("aria-hidden", "false");
    openBtn.setAttribute("aria-expanded", "true");
    drawer.focus();
  }
  function cerrar() {
    if (drawer.inert) return;
    const estabaAdentro = drawer.contains(document.activeElement);
    drawer.inert = true;
    if (estabaAdentro) openBtn?.focus(); // regresamos el foco al botón que lo abrió
    document.body.classList.remove("wl-open");
    drawer.setAttribute("aria-hidden", "true");
    openBtn.setAttribute("aria-expanded", "false");
    setTimeout(() => (backdrop.hidden = true), 300);
  }
  VT.cerrarWishlist = cerrar;
  openBtn?.addEventListener("click", abrir);
  document.getElementById("wl-close").addEventListener("click", cerrar);
  backdrop.addEventListener("click", cerrar);
  document.addEventListener("keydown", e => { if (e.key === "Escape") { cerrar(); document.body.classList.remove("menu-open"); } });

  function pintarWishlist(lista = wishlist.todos()) {
    const n = lista.length;
    const badge = document.getElementById("wl-count");
    if (badge) { badge.textContent = n; badge.hidden = n === 0; }
    const cont = document.getElementById("wl-list");
    cont.innerHTML = n
      ? lista.slice(0, 8).map(d => `
        <div class="wl-item">
          <a href="/vinilo/${d.id}" class="wl-thumb">${d.portada ? `<img src="${esc(d.portada)}" alt="">` : ""}</a>
          <a href="/vinilo/${d.id}" class="wl-info"><strong>${esc(d.titulo)}</strong><span>${esc(d.artista)} · ${d.anio || "—"}</span></a>
          <button type="button" class="x" data-quitar="${d.id}" aria-label="${t("Quitar", "Remove")} ${esc(d.titulo)}">✕</button>
        </div>`).join("") + (n > 8 ? `<p class="mono wl-more">+ ${n - 8} ${t("más en tu wishlist", "more on your wishlist")}</p>` : "")
      : `<div class="wl-empty">${icoSave}<p><strong>${t("Todavía no guardas nada.", "Nothing saved yet.")}</strong><br>${t("Busca un vinilo y toca el ícono de guardar para tenerlo aquí.", "Find a record and tap the save icon to keep it here.")}</p><a class="pill" href="/#buscador">${t("Ir al buscador", "Go to the record finder")}</a></div>`;
  }
  document.getElementById("wl-list").addEventListener("click", e => {
    const b = e.target.closest("[data-quitar]");
    if (b) wishlist.quitar(b.dataset.quitar);
  });
  wishlist.cambio(pintarWishlist);
  pintarWishlist();

  /* ---------- FOOTER ---------- */
  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.outerHTML = `
    <footer class="site-footer" id="footer">
      <div class="wrap">
        <p class="big" aria-hidden="true" translate="no">Vinilo Tracks</p>
        <div class="fcols">
          <div><h2 class="ftit">About Tracks</h2><p class="fabout">${t("Revista digital de vinilo y música en español, curada desde Los Angeles para coleccionistas y escuchas pacientes.", "A digital magazine about vinyl and Spanish-language music, curated from Los Angeles for collectors and patient listeners.")}</p></div>
          <div><h2 class="ftit">${t("Secciones", "Sections")}</h2><ul><li><a href="/resenas">${t("Reseñas", "Reviews")}</a></li><li><a href="/noticias">Blog &amp; ${t("Noticias", "News")}</a></li><li><a href="/#buscador">${t("Buscador", "Record finder")}</a></li><li><a href="/identificar">${t("Identificador de discos", "Record identifier")}</a></li><li><a href="/acordes">${t("Acordes de guitarra", "Guitar chords")}</a></li><li><a href="/wishlist">Wishlist</a></li></ul></div>
          <div><h2 class="ftit">${t("Escenas", "Scenes")}</h2><ul><li><a href="/resenas#Rock">Rock en español</a></li><li><a href="/resenas#Pop">Pop</a></li><li><a href="/resenas#Alternativo">${t("Alternativo", "Alternative")}</a></li></ul></div>
          <div><h2 class="ftit">${t("Sitio", "Site")}</h2><ul><li><a href="/about">About Tracks</a></li><li><a href="/about#privacidad">Privacy Policy</a></li><li><a href="/terminos">${t("Términos", "Terms")}</a></li><li><a href="mailto:hello@vinilotracks.com">${t("Contacto", "Contact")}</a></li><li><a href="${esc(VT.urlEnIdioma(otroIdioma))}" data-idioma="${otroIdioma}" hreflang="${otroIdioma}" lang="${otroIdioma}">${otroIdioma === "en" ? "English" : "Español"}</a></li></ul></div>
        </div>
        <p class="afiliado mono">${t("Como afiliado de Amazon, Vinilo Tracks gana comisiones por compras que califiquen. Los links a Amazon no te cuestan nada extra.", "As an Amazon Associate, Vinilo Tracks earns from qualifying purchases. Amazon links don't cost you anything extra.")}</p>
        <div class="legal mono"><span>© ${new Date().getFullYear()} Vinilo Tracks · vinilotracks.com</span><span>${t("Datos de discos vía Discogs", "Record data via Discogs")}</span></div>
      </div>
    </footer>`;
  }

  /* el título gigante del footer se ajusta para caber completo en cualquier pantalla */
  function ajustarFooter() {
    const big = document.querySelector(".site-footer .big");
    if (!big) return;
    big.style.fontSize = "";
    const disponible = big.clientWidth;
    const actual = big.scrollWidth;
    if (actual > disponible) {
      const tam = parseFloat(getComputedStyle(big).fontSize);
      big.style.fontSize = Math.floor(tam * (disponible / actual) * 0.98) + "px";
    }
  }
  ajustarFooter();
  document.fonts?.ready.then(ajustarFooter);
  window.addEventListener("resize", ajustarFooter);

  /* =======================================================
     ANIMACIONES AL HACER SCROLL
     - títulos grandes: suben desde una "máscara"
     - tarjetas, imágenes y bloques: fade in up, en cascada
     Se activan solas en todo lo que coincida con estos selectores,
     incluso en lo que se carga después (reseñas, resultados, etc).
     ======================================================= */
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!sinMovimiento && "IntersectionObserver" in window) {
    const TITULOS = ".head h2, .page-head h1, .review-head h1, .vinyl-info h1, .article-hero-txt h1, .notfound h1, .block h2";
    const BLOQUES = [
      ".head p", ".head .eyebrow", ".page-head p", ".page-head .eyebrow", ".list-bar",
      ".card", ".post", ".wl-card", ".rel",
      ".review-cover", ".review-score", ".review-lede", ".review-actions", ".pull", ".ficha",
      ".gallery", ".tags", ".stats", ".vinyl-actions", ".tracklist li",
      ".loop h2", ".loop-foot", ".prose > *", ".article-lede",
      ".fcols > div", ".more", "#caps .cap",
      ".where-card", ".id-box", ".tile", ".ed", ".rec", ".check li", ".rep-cover", ".rep-info", ".id-cta-in"
    ].join(",");

    document.documentElement.classList.add("anim");
    const io = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
    // threshold 0: basta con que asome 1px. Con un porcentaje, los bloques muy altos
    // (como la lista de resultados en el celular) nunca llegaban a "verse" y se quedaban invisibles.

    function preparar(raiz) {
      const nuevos = [];
      raiz.querySelectorAll?.(TITULOS).forEach(el => { if (!el.dataset.anim) { el.dataset.anim = "titulo"; nuevos.push(el); } });
      raiz.querySelectorAll?.(BLOQUES).forEach(el => { if (!el.dataset.anim) { el.dataset.anim = "sube"; nuevos.push(el); } });
      // cascada: cada hermano espera un poquito más (máximo 6)
      nuevos.forEach(el => {
        const hermanos = [...el.parentElement.children].filter(x => x.dataset.anim);
        el.style.setProperty("--i", Math.min(hermanos.indexOf(el), 6));
        io.observe(el);
      });
    }
    preparar(document);
    new MutationObserver(cambios => cambios.forEach(c => c.addedNodes.forEach(n => n.nodeType === 1 && preparar(n.parentElement || n))))
      .observe(document.body, { childList: true, subtree: true });
  }

  VT.pintarBotones();
})();
