/* =========================================================
   Vinilo Tracks — español / English
   ---------------------------------------------------------
   - Español: las URLs de siempre (/resenas/...). Es la versión principal.
   - English: las mismas páginas con /en adelante (/en/resenas/...).
   - La primera visita a una página en español revisa el idioma del
     celular o la compu (Accept-Language). Si prefiere inglés y la persona
     nunca ha escogido idioma, la mandamos a /en. Google no manda idioma,
     así que siempre ve el español (y encuentra el inglés por hreflang).
   - El botón ES / EN guarda la cookie vt_lang y eso manda sobre todo.
   - Los textos fijos de las plantillas HTML se traducen aquí abajo (HTML_EN).
     Si cambias un texto en un .html, cámbialo también aquí.
   ========================================================= */

const COOKIE = "vt_lang";
const esIngles = ruta => ruta === "/en" || ruta.startsWith("/en/");
const sinPrefijo = ruta => (esIngles(ruta) ? ruta.slice(3) || "/" : ruta);
const conPrefijo = (ruta, lang) => (lang === "en" ? (ruta === "/" ? "/en" : "/en" + ruta) : ruta);

function leerCookie(req, nombre) {
  const m = (req.headers.cookie || "").match(new RegExp("(?:^|;\\s*)" + nombre + "=([^;]+)"));
  return m ? decodeURIComponent(m[1]) : null;
}

/* ¿Esta visita a una página en español se va a /en? */
/* Solo se redirige a navegadores de personas. Bots, buscadores y agentes de IA
   siempre reciben la página que pidieron (si no, algunos no siguen el 302 y ven el sitio vacío). */
const NO_PERSONA = /bot|crawl|spider|slurp|agent|gpt|claude|anthropic|perplexity|headless|preview|lighthouse|python|curl|wget|fetch|scan|monitor/i;
const esPersona = req => { const ua = req.get("user-agent") || ""; return /Mozilla\//.test(ua) && !NO_PERSONA.test(ua); };

function redireccionPorIdioma(req, res, next) {
  if (req.method !== "GET" || esIngles(req.path)) return next();
  res.vary("Accept-Language");
  if (!esPersona(req)) return next();
  const elegido = leerCookie(req, COOKIE);
  if (elegido === "es" || elegido === "en") {
    if (elegido === "en") return res.redirect(302, conPrefijo(req.path, "en") + (req.originalUrl.slice(req.path.length) || ""));
    return next();
  }
  // sin cookie: idioma del dispositivo. Sin encabezado (bots, Google) → español.
  if (req.headers["accept-language"] && req.acceptsLanguages("es", "en") === "en")
    return res.redirect(302, conPrefijo(req.path, "en") + (req.originalUrl.slice(req.path.length) || ""));
  next();
}

/* ---------- textos fijos de las plantillas (español → English) ---------- */
const HTML_EN = [
  /* comunes */
  ['<p class="mono muted">Cargando…</p>', '<p class="mono muted">Loading…</p>'],
  ['id="cb-msg">Entrando a tu cuenta…', 'id="cb-msg">Signing you in…'],
  ['aria-label="Filtrar"', 'aria-label="Filter"'],
  ['>Todo</button>', '>All</button>'],
  ['>Todas</button>', '>All</button>'],
  ['>Alternativo</button>', '>Alternative</button>'],

  /* home */
  ['aria-label="Ir a las reseñas"', 'aria-label="Go to the reviews"'],
  ['<b>Vinilo Tracks</b> es una revista digital de <b>música</b> y cultura del <b>vinilo</b> en español: noticias, reseñas, lanzamientos y recomendaciones curadas. Del rock alternativo al pop, reunimos historias, discos y escenas que vale la pena escuchar con calma.',
   '<b>Vinilo Tracks</b> is a digital magazine about <b>music</b> and <b>vinyl</b> culture in Spanish: news, reviews, new releases and curated picks. From alternative rock to pop, we bring together the stories, records and scenes worth slowing down for.'],
  ['alt="Cantante con smoking y micrófono, en blanco y negro"', 'alt="Singer in a tuxedo holding a microphone, black and white"'],
  ['<b>Playlist oficial: Vinilo Tracks</b>', '<b>Official playlist: Vinilo Tracks</b>'],
  ['Una curaduría en constante actualización de <b>rock en español</b>: clásicos, joyas escondidas y nuevas canciones para acompañar el día. Dale follow y escucha la selección completa.',
   'An always-updating selection of <b>rock en español</b>: classics, hidden gems and new songs to soundtrack your day. Hit follow and play the whole thing.'],
  ['aria-label="Escuchar la playlist en Spotify"', 'aria-label="Listen to the playlist on Spotify"'],
  ['ROCK · ALTERNATIVO · EN ESPAÑOL · ', 'ROCK · ALT · VINYL · EN ESPAÑOL · '],
  ['<div class="eyebrow">Reseñas</div><h2>De nuestra colección</h2>', '<div class="eyebrow">Reviews</div><h2>From our collection</h2>'],
  ['<p>Discos que sacamos del estante y escuchamos completos, lado A y lado B. Cada reseña lleva año, país y escena.</p>',
   '<p>Records we pull off the shelf and play all the way through, side A and side B. Every review comes with the year, country and scene.</p>'],
  ['>Leer más reseñas<', '>Read more reviews<'],
  ['<div class="eyebrow">Blog &amp; Noticias</div><h2>Del surco</h2>', '<div class="eyebrow">Blog &amp; News</div><h2>From the groove</h2>'],
  ['<p>Guías para coleccionar, listas y notas sobre la escena en español.</p>', '<p>Collecting guides, lists and stories from the Spanish-language scene.</p>'],
  ['>Ver todas las notas<', '>See all stories<'],
  ['<h2>Reseñas, lanzamientos y joyas para coleccionistas.</h2>', '<h2>Reviews, new releases and hidden gems for collectors.</h2>'],
  ['alt="Músico iluminado por una luz blanca en la oscuridad"', 'alt="Musician lit by a white light in the dark"'],
  ['alt="Músico con barba y chamarra negra frente a un fondo terracota"', 'alt="Bearded musician in a black jacket against a terracotta background"'],
  ['alt="Integrantes de una banda con lentes oscuros y ropa clara"', 'alt="Band members in sunglasses and light-colored clothes"'],
  ['alt="Músico de pelo largo en una foto antigua en blanco y negro"', 'alt="Long-haired musician in an old black-and-white photo"'],
  ['alt="Dos músicos sentados en un muro blanco bajo el sol"', 'alt="Two musicians sitting on a white wall in the sun"'],
  ['<p>Momentos en<br>loop</p>', '<p>Moments on<br>loop</p>'],
  ['<div class="eyebrow">Archivo curado</div><h2>Busca un vinilo</h2>', '<div class="eyebrow">Curated archive</div><h2>Find a record</h2>'],
  ['<p>Rock, pop rock y alternativo en español, de cualquier época y país. Abre cualquier disco para ver su ficha completa o guárdalo en tu wishlist.</p>',
   '<p>Rock, pop rock and alternative music in Spanish, from any era and any country. Open any record to see its full details, or save it to your wishlist.</p>'],
  ['aria-label="Buscar artista o disco"', 'aria-label="Search for an artist or album"'],
  ['aria-label="Género"', 'aria-label="Genre"'],
  ['aria-label="País"><option value="">Todos los países</option>', 'aria-label="Country"><option value="">All countries</option>'],
  ['aria-label="Orden"><option value="new">Más recientes</option><option value="old">Más antiguos</option>', 'aria-label="Sort"><option value="new">Newest first</option><option value="old">Oldest first</option>'],
  ['<span>Resultados vía Discogs · curado en español</span>', '<span>Results via Discogs · curated for Spanish-language music</span>'],

  /* reseñas */
  ['<span class="eyebrow">Archivo</span>', '<span class="eyebrow">Archive</span>'],
  ['<h1>Reseñas</h1>', '<h1>Reviews</h1>'],
  ['<p>Cada disco escuchado completo, con calificación, contexto y la ficha del vinilo.</p>', '<p>Every record played start to finish, with a score, some context and the full vinyl details.</p>'],
  ['<h2 class="sr-only">Todas las reseñas</h2>', '<h2 class="sr-only">All reviews</h2>'],

  /* noticias */
  ['<span class="eyebrow">Blog & Noticias</span>', '<span class="eyebrow">Blog & News</span>'],
  ['<h1>Del surco</h1>', '<h1>From the groove</h1>'],
  ['<p>Guías para coleccionar, listas y notas de la escena en español.</p>', '<p>Collecting guides, lists and stories from the Spanish-language scene.</p>'],
  ['<h2 class="sr-only">Todas las notas</h2>', '<h2 class="sr-only">All stories</h2>'],

  /* wishlist */
  ['<span class="eyebrow">Guardados</span>', '<span class="eyebrow">Saved</span>'],
  ['<h1>Tu wishlist</h1>', '<h1>Your wishlist</h1>'],
  ['<p>Los vinilos que quieres conseguir. Se guardan en este navegador.</p>', '<p>The records you want to find. Saved in this browser.</p>'],
  ['aria-label="Ordenar"><option value="reciente">Guardados recientemente</option><option value="artista">Artista A – Z</option><option value="anio">Año</option>',
   'aria-label="Sort"><option value="reciente">Recently saved</option><option value="artista">Artist A – Z</option><option value="anio">Year</option>'],
  ['>Copiar lista<', '>Copy list<'],
  ['>Vaciar lista<', '>Clear list<'],

  /* about */
  ['<p>Revista digital de vinilo y música en español, hecha en Los Angeles.</p>', '<p>A digital magazine about vinyl and Spanish-language music, made in Los Angeles.</p>'],
  ['<h2>Qué hacemos</h2>', '<h2>What we do</h2>'],
  ['<p>Escuchamos discos completos y escribimos sobre ellos. Nos enfocamos en rock, pop rock y alternativo en español, de cualquier época y de cualquier país.</p>',
   '<p>We listen to whole albums and write about them. Our focus is rock, pop rock and alternative music sung in Spanish, from any era and any country.</p>'],
  ['<h2>El buscador</h2>', '<h2>The record finder</h2>'],
  ['<p>Nuestro buscador usa la base de datos de Discogs, pero filtrado para mostrar solo rock en español: una lista de cientos de artistas elegidos a mano, más discos de rock editados en países hispanohablantes. Así encuentras vinilos de la escena sin perderte entre millones de resultados.</p>',
   '<p>Our search runs on the Discogs database, filtered to show only rock en español: a hand-picked list of hundreds of artists, plus rock records released in Spanish-speaking countries. That way you find records from the scene without digging through millions of results.</p>'],
  ['<p>Vinilo Tracks se puede usar completo sin cuenta: el buscador, las fichas, el identificador y las reseñas.</p>',
   '<p>You can use all of Vinilo Tracks without an account: the search, the record pages, the identifier and the reviews.</p>'],
  ['<p>Si no tienes cuenta, tu wishlist se guarda solo en tu navegador. Si borras los datos del navegador, se borra también.</p>',
   '<p>Without an account, your wishlist is stored only in your browser. If you clear your browser data, it goes away too.</p>'],
  ['<p>Si creas una cuenta, guardamos tu correo y los discos de tu wishlist, y nada más. La cuenta existe solo para que tu wishlist te siga a todos tus dispositivos. No vendemos tus datos ni te mandamos publicidad.</p>',
   '<p>If you create an account, we store your email and the records on your wishlist, nothing else. The account only exists so your wishlist follows you to all your devices. We don\'t sell your data or send you ads.</p>'],

  ['<h2 id="contacto">Contacto</h2>\n      <p>Escríbenos a <a href="mailto:hello@vinilotracks.com">hello@vinilotracks.com</a> para dudas, correcciones o colaboraciones. Lee también los <a href="/terminos">términos de uso</a>.</p>',
   '<h2 id="contacto">Contact</h2>\n      <p>Write to us at <a href="mailto:hello@vinilotracks.com">hello@vinilotracks.com</a> for questions, corrections or collaborations. See also our <a href="/terminos">terms of use</a>.</p>'],

  /* 404 */
  ['<h1>Este surco está vacío</h1><p>La página que buscas no existe o se movió.</p><a class="btn-primary" href="/">Volver al inicio</a>',
   '<h1>This groove is empty</h1><p>The page you\'re looking for doesn\'t exist or has moved.</p><a class="btn-primary" href="/">Back to home</a>'],

  /* identificador (el resto lo traduce identificar.js) */
  ['data-i18n="eyebrow">Herramienta para coleccionistas<', 'data-i18n="eyebrow">A tool for collectors<'],
  ['data-i18n="titulo">¿Qué disco tienes en la mano?<', 'data-i18n="titulo">What record are you holding?<'],
  ['aria-label="Tipo de código"', 'aria-label="Code type"'],
  ['placeholder="Código de barras o catálogo"', 'placeholder="Barcode or catalog number"'],
  ['aria-label="Escanear código de barras con la cámara"', 'aria-label="Scan the barcode with your camera"'],
  ['aria-label="Dónde encontrar cada código"', 'aria-label="Where to find each code"'],
  ['aria-label="Escanear código de barras" hidden', 'aria-label="Scan barcode" hidden']
];

/* links internos → versión /en (no toca imágenes, scripts, API ni links externos) */
const NO_TRADUCIR = /^\/(en(\/|$|[?#])|img\/|js\/|css\/|api\/|contenido\/|video\/|favicon|site\.webmanifest|feed|sitemap|robots)/;
function linkEn(href) {
  if (!href.startsWith("/") || href.startsWith("//") || NO_TRADUCIR.test(href)) return href;
  if (href === "/") return "/en";
  if (href[1] === "#" || href[1] === "?") return "/en" + href.slice(1);
  return "/en" + href;
}
const enlacesEn = html => html.replace(/\bhref="(\/[^"]*)"/g, (t, h) => `href="${linkEn(h)}"`);

/* Bloques largos (como los términos): en el .html va
     <!--es--> texto en español <!--/es--><template data-en> English text </template>
   En inglés se queda el de adentro del template; en español se borra el template. */
const bloquesEs = html => html.replace(/<template data-en>[\s\S]*?<\/template>/g, "").replace(/<!--\/?es-->/g, "");
const bloquesEn = html => html.replace(/<!--es-->[\s\S]*?<!--\/es-->\s*<template data-en>([\s\S]*?)<\/template>/g, (t, en) => en);

function traducirHtml(html) {
  let out = bloquesEn(html).replace('<html lang="es">', '<html lang="en">');
  for (const [es, en] of HTML_EN) out = out.split(es).join(en);
  return out;
}

/* ---------- mensajes de error de la API ---------- */
const ERRORES_EN = {
  "Falta configurar el token de Discogs en el servidor.": "The Discogs token isn't set up on the server.",
  "Falta el token de Discogs.": "The Discogs token isn't set up on the server.",
  "No pudimos hablar con Discogs.": "We couldn't reach Discogs.",
  "Discogs pidió esperar un momento (límite de peticiones).": "Discogs asked us to wait a moment (rate limit).",
  "Ese disco no existe en Discogs.": "That record doesn't exist on Discogs.",
  "ID de disco inválido.": "Invalid record ID.",
  "Faltan artista o título.": "Artist or title is missing.",
  "Escribe un código de al menos 2 caracteres.": "Type a code with at least 2 characters.",
  "El login no está configurado en el servidor.": "Login isn't set up on this server.",
  "El login no está configurado.": "Login isn't set up on this server.",
  "Inicia sesión para continuar.": "Sign in to continue.",
  "Tu sesión expiró. Entra otra vez.": "Your session expired. Please sign in again.",
  "Escribe tu correo y una contraseña.": "Enter your email and a password.",
  "Escribe tu correo.": "Enter your email.",
  "Falta la sesión.": "The session is missing.",
  "La sesión no es válida.": "That session isn't valid.",
  "Correo o contraseña incorrectos.": "Wrong email or password.",
  "Primero confirma tu correo. Revisa tu bandeja de entrada (y spam).": "Please confirm your email first. Check your inbox (and spam).",
  "Ya existe una cuenta con ese correo. Intenta entrar.": "There's already an account with that email. Try signing in.",
  "La contraseña debe tener al menos 6 caracteres.": "Your password needs at least 6 characters.",
  "Demasiados intentos. Espera un minuto e intenta otra vez.": "Too many attempts. Wait a minute and try again.",
  "Ese correo no parece válido.": "That email doesn't look valid.",
  "No pudimos leer tu wishlist.": "We couldn't load your wishlist.",
  "No hay discos para guardar.": "There are no records to save.",
  "No pudimos guardar en tu wishlist.": "We couldn't save to your wishlist.",
  "ID inválido.": "Invalid ID.",
  "No pudimos quitarlo de tu wishlist.": "We couldn't remove it from your wishlist.",
  "No pudimos vaciar tu wishlist.": "We couldn't clear your wishlist."
};
const traducirError = s => ERRORES_EN[s] || (/^No pudimos (crear la cuenta|iniciar sesión)/.test(s || "") ? "Something went wrong. Please try again." : s);

/* el navegador manda X-Idioma: en desde las páginas en inglés */
function erroresApi(req, res, next) {
  if (req.get("X-Idioma") !== "en") return next();
  const json = res.json.bind(res);
  res.json = data => {
    if (data && typeof data === "object") {
      if (typeof data.error === "string") data = { ...data, error: traducirError(data.error) };
      if (typeof data.mensaje === "string") data = { ...data, mensaje: traducirError(data.mensaje) };
    }
    return json(data);
  };
  next();
}

module.exports = { bloquesEs, COOKIE, esIngles, sinPrefijo, conPrefijo, redireccionPorIdioma, traducirHtml, enlacesEn, erroresApi };
