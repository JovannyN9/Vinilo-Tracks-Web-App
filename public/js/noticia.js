/* Vinilo Tracks — template de UNA noticia / post: /noticias/:slug */
(function () {
  const { noticias, esc, fecha, cuerpo, slug, tarjetaNoticia, t } = window.VT;
  const main = document.getElementById("contenido");

  noticias().then(lista => {
    const n = lista.find(x => x.slug === slug());
    if (!n) {
      main.innerHTML = `<div class="wrap notfound"><h1>${t("Nota no encontrada", "Story not found")}</h1><a class="pill" href="/noticias">${t("Ver todas las noticias", "See all stories")}</a></div>`;
      return;
    }
    if (main.querySelector("[data-ssr]")) return; // el servidor ya la mandó escrita
    main.innerHTML = `
    <article class="article">
      <div class="hero-bleed">
        <div class="article-hero">
          ${VT.img(n.imagen, "", { sizes: "100vw", prioridad: true })}
          <div class="article-hero-txt">
            <a class="crumb mono" href="/noticias">← Blog &amp; ${t("Noticias", "News")}</a>
            <span class="eyebrow">${esc(n.categoria)}</span>
            <h1>${esc(n.titulo)}</h1>
            <div class="mono">${esc(n.autor)} · ${fecha(n.fecha)}</div>
          </div>
        </div>
      </div>
      <div class="wrap article-body">
        <p class="article-lede">${esc(n.extracto)}</p>
        <div class="prose">${cuerpo(n.cuerpo)}</div>
      </div>
    </article>
    <section class="wrap more-section">
      <div class="head head-sm"><h2>${t("Sigue leyendo", "Keep reading")}</h2><a class="pill" href="/noticias">${t("Todas las notas", "All stories")}</a></div>
      <div class="news-grid">${lista.filter(x => x.slug !== n.slug).slice(0, 3).map(x => tarjetaNoticia(x)).join("")}</div>
    </section>`;
  });
})();
