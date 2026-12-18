/* Vinilo Tracks — página /wishlist */
(function () {
  const { wishlist, esc, arteVacio, toast, t } = window.VT;
  const grid = document.getElementById("wl-grid");
  const $orden = document.getElementById("wl-orden");
  const $total = document.getElementById("wl-total");
  const $acciones = document.getElementById("wl-acciones");
  let confirmar = false;

  function ordenar(l) {
    const o = $orden.value;
    return [...l].sort(
      o === "artista" ? (a, b) => a.artista.localeCompare(b.artista) :
      o === "anio" ? (a, b) => (b.anio || 0) - (a.anio || 0) :
      (a, b) => (b.guardado || 0) - (a.guardado || 0)
    );
  }

  function pintar(lista = wishlist.todos()) {
    $total.textContent = t(`${lista.length} ${lista.length === 1 ? "vinilo guardado" : "vinilos guardados"}`, `${lista.length} ${lista.length === 1 ? "record saved" : "records saved"}`);
    $acciones.hidden = lista.length === 0;
    grid.innerHTML = lista.length
      ? ordenar(lista).map(d => {
          const a = arteVacio(d.artista);
          const fecha = d.guardado ? new Date(d.guardado).toLocaleDateString(VT.locale, { day: "numeric", month: "short" }).replace(".", "") : "";
          return `<article class="wl-card">
            <a href="/vinilo/${d.id}" class="art" style="${a.estilo}"><b>${esc(a.ini)}</b>${d.portada ? `<img src="${esc(d.portada)}" alt="${t("Portada de", "Cover of")} ${esc(d.titulo)}" loading="lazy">` : ""}</a>
            <div class="wl-card-txt">
              <a href="/vinilo/${d.id}"><strong>${esc(d.titulo)}</strong></a>
              <span>${esc(d.artista)} · ${d.anio || "—"}${d.pais ? " · " + esc(d.pais) : ""}</span>
              ${fecha ? `<span class="mono muted">${t("Guardado el", "Saved")} ${fecha}</span>` : ""}
            </div>
            <div class="wl-card-actions">
              <a class="pill pill-sm" href="https://www.discogs.com/sell/release/${d.id}" target="_blank" rel="noopener">${t("Buscar precio", "Check price")}</a>
              ${VT.botonAmazon(d.artista, d.titulo, "pill pill-sm")}
              <button class="x" type="button" data-quitar="${d.id}" aria-label="${t("Quitar", "Remove")} ${esc(d.titulo)}">✕</button>
            </div>
          </article>`;
        }).join("")
      : `<div class="wl-empty wl-empty-big">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>
          <h2>${t("Tu wishlist está vacía", "Your wishlist is empty")}</h2>
          <p>${t("Busca un vinilo y toca el ícono de guardar. Aquí vas a ver todo lo que quieres conseguir.", "Find a record and tap the save icon. Everything you want to track down will show up here.")}</p>
          <a class="btn-primary" href="/#buscador">${t("Buscar vinilos", "Find records")}</a>
        </div>`;
  }

  grid.addEventListener("click", e => {
    const b = e.target.closest("[data-quitar]");
    if (b) wishlist.quitar(b.dataset.quitar);
  });
  $orden.addEventListener("change", () => pintar());

  /* copiar la lista como texto (para mandarla por WhatsApp, por ejemplo) */
  document.getElementById("wl-copiar").addEventListener("click", async () => {
    const texto = t("Mi wishlist de vinilos (Vinilo Tracks):\n", "My vinyl wishlist (Vinilo Tracks):\n") + ordenar(wishlist.todos()).map(d => `• ${d.artista} — ${d.titulo} (${d.anio || t("s/f", "n.d.")})`).join("\n");
    try { await navigator.clipboard.writeText(texto); toast(t("Lista copiada", "List copied")); }
    catch { toast(t("No se pudo copiar. Intenta de nuevo.", "Couldn't copy. Try again.")); }
  });

  /* vaciar con confirmación en dos toques */
  const $vaciar = document.getElementById("wl-vaciar");
  $vaciar.addEventListener("click", () => {
    if (!confirmar) {
      confirmar = true;
      $vaciar.textContent = t("Toca otra vez para vaciar", "Tap again to clear");
      $vaciar.classList.add("danger");
      setTimeout(() => { confirmar = false; $vaciar.textContent = t("Vaciar lista", "Clear list"); $vaciar.classList.remove("danger"); }, 3000);
      return;
    }
    wishlist.vaciar();
    confirmar = false;
  });

  /* invitación a crear cuenta (solo si el login está activo y no hay sesión) */
  const cabeza = document.querySelector(".page-head p");
  cabeza?.insertAdjacentHTML("afterend", `<div class="wl-login" id="wl-login" hidden>
      <span>${t("Ahora tu lista solo vive en este navegador: si borras el caché o cambias de celular, se pierde. <strong>Crea una cuenta gratis</strong> y te sigue a todos tus dispositivos. Solo la usamos para tu wishlist.", "Right now your list only lives in this browser: clear your cache or switch phones and it's gone. <strong>Create a free account</strong> and it follows you to all your devices. We only use it for your wishlist.")}</span>
      <button class="btn-primary" type="button" data-auth="registro">${t("Crear cuenta", "Create account")}</button>
    </div>`);
  VT.cuenta.cambio(u => {
    document.getElementById("wl-login").hidden = !!u || !VT.cuenta.login;
    cabeza.textContent = u ? t(`Los vinilos que quieres conseguir. Guardados en tu cuenta (${u.email}).`, `The records you want to find. Saved to your account (${u.email}).`) : t("Los vinilos que quieres conseguir. Se guardan en este navegador.", "The records you want to find. Saved in this browser.");
  });

  wishlist.cambio(pintar);
  pintar();
})();
