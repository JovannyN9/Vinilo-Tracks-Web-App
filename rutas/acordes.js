/* =========================================================
   Vinilo Tracks — diccionario de acordes de guitarra
   /acordes                → selector + acordes más usados + lista completa
   /acordes/do-menor       → un acorde: notas, fórmula y hasta 4 posiciones
   (y lo mismo en /en/acordes/...)

   Los datos salen de public/contenido/acordes.json, que genera
   scripts/acordes.py (todas las posiciones están revisadas nota por nota).
   Todo se dibuja aquí en el servidor (SVG), así Google lo lee completo.
   En el navegador, js/acordes.js solo agrega el sonido.
   ========================================================= */
const fs = require("fs");
const path = require("path");

module.exports = function crearAcordes({ raiz, esc, tx }) {
  const archivo = path.join(raiz, "public", "contenido", "acordes.json");
  let cache = null;
  function datos() {
    const t = fs.statSync(archivo).mtimeMs;
    if (!cache || cache.t !== t) {
      const d = JSON.parse(fs.readFileSync(archivo, "utf8"));
      cache = { t, d, porSlug: new Map(d.acordes.map(a => [a.slug, a])) };
    }
    return cache;
  }
  const acorde = slug => datos().porSlug.get(slug);
  const lista = () => datos().d.acordes;

  /* ---------- textos de cada tipo ---------- */
  const DESCRIPCION = {
    mayor: ["El acorde básico: suena firme y abierto. Se forma con la raíz, la tercera mayor y la quinta.", "The basic chord: it sounds solid and open. It's built from the root, the major third and the fifth."],
    menor: ["Suena más oscuro o melancólico que el mayor. La diferencia es una sola nota: la tercera baja medio tono.", "It sounds darker or more melancholy than the major. The difference is a single note: the third drops a half step."],
    "5": ["El acorde del rock: solo raíz y quinta, sin tercera. Por eso no es ni mayor ni menor y aguanta mucha distorsión sin ensuciarse.", "The rock chord: just root and fifth, no third. That's why it's neither major nor minor and handles heavy distortion without getting muddy."],
    "7": ["Mayor con la séptima menor agregada. Tiene tensión y pide resolver; es la base del blues y de muchos cambios en el rock.", "A major chord with the minor seventh added. It has tension that wants to resolve; it's the backbone of the blues and many rock changes."],
    maj7: ["Mayor con la séptima mayor: suena suave, elegante y un poco soñador. Muy usado en baladas, bossa y pop.", "A major chord with the major seventh: soft, elegant and a little dreamy. Common in ballads, bossa nova and pop."],
    m7: ["Menor con la séptima menor. Más suave y relajado que el menor solo; muy común en funk, soul y pop.", "A minor chord with the minor seventh. Softer and more relaxed than a plain minor; very common in funk, soul and pop."],
    sus2: ["La tercera se cambia por la segunda. Suena abierto y sin definir si es mayor o menor.", "The third is replaced by the second. It sounds open and doesn't commit to major or minor."],
    sus4: ["La tercera se cambia por la cuarta. Suena suspendido, como si esperara regresar al acorde mayor.", "The third is replaced by the fourth. It sounds suspended, as if waiting to fall back to the major chord."],
    "7sus4": ["Séptima con la cuarta en lugar de la tercera. Tensión sin el choque del 7 normal.", "A seventh chord with the fourth instead of the third. Tension without the bite of a regular 7."],
    "6": ["Mayor con la sexta agregada. Suena dulce y un poco retro.", "A major chord with the sixth added. Sweet and a little retro."],
    m6: ["Menor con la sexta mayor. Suena misterioso; aparece mucho en jazz, tango y bolero.", "A minor chord with the major sixth. It sounds mysterious and shows up a lot in jazz, tango and bolero."],
    add9: ["Mayor con la novena agregada (sin séptima). Más brillo y aire que el mayor normal; muy usado en rock alternativo.", "A major chord with the ninth added (no seventh). More shimmer and air than a plain major; very common in alternative rock."],
    "9": ["Séptima con la novena encima. Suena rico y con groove; típico del funk y el blues.", "A seventh chord with the ninth on top. Rich and groovy; a staple of funk and blues."],
    dim: ["Raíz, tercera menor y quinta disminuida. Suena tenso e inestable; casi siempre se usa de paso entre dos acordes.", "Root, minor third and diminished fifth. Tense and unstable; it's almost always used to pass between two chords."],
    dim7: ["Disminuido con la séptima disminuida. Todas sus notas están a la misma distancia, así que la misma forma se repite cada 3 trastes.", "A diminished chord with the diminished seventh. All its notes are evenly spaced, so the same shape repeats every 3 frets."],
    m7b5: ["Disminuido con la séptima menor. Menos tenso que el dim7; muy común antes de un acorde menor.", "A diminished chord with the minor seventh. Less tense than a dim7; very common right before a minor chord."],
    aum: ["Mayor con la quinta subida medio tono. Suena raro y sin reposo; se usa para crear expectativa.", "A major chord with the fifth raised a half step. Strange and restless; used to build anticipation."]
  };

  /* ---------- diagrama SVG ---------- */
  const X0 = 22, DX = 16, Y0 = 34, DY = 22, FILAS = 5;
  function diagrama(a, f, lang) {
    const pisadas = f.trastes.filter(t => t > 0);
    const max = pisadas.length ? Math.max(...pisadas) : 0;
    const base = max <= FILAS ? 1 : Math.min(...pisadas);
    const raizPc = f.midi[0] % 12;
    const AF = [40, 45, 50, 55, 59, 64];
    const x = c => X0 + c * DX;
    const y = fila => Y0 + (fila - 0.5) * DY;
    let s = `<svg class="ac-svg" viewBox="0 0 124 170" role="img" aria-label="${esc(tx(lang, "Diagrama de", "Diagram of"))} ${esc(a.simbolo)}: ${esc(f.tab)}">`;
    // trastes y cuerdas
    for (let i = 0; i <= FILAS; i++) s += `<line class="ac-traste" x1="${x(0)}" y1="${Y0 + i * DY}" x2="${x(5)}" y2="${Y0 + i * DY}"/>`;
    for (let c = 0; c < 6; c++) s += `<line class="ac-cuerda" x1="${x(c)}" y1="${Y0}" x2="${x(c)}" y2="${Y0 + FILAS * DY}"/>`;
    if (base === 1) s += `<rect class="ac-ceja" x="${x(0) - 1}" y="${Y0 - 4}" width="${DX * 5 + 2}" height="5" rx="1"/>`;
    else s += `<text class="ac-base" x="${x(5) + 9}" y="${y(1) + 4}">${base}</text>`;
    // al aire / apagada
    f.trastes.forEach((t, c) => {
      if (t === 0) s += `<circle class="ac-aire${(AF[c] % 12) === raizPc ? " ac-raiz" : ""}" cx="${x(c)}" cy="${Y0 - 13}" r="4.2"/>`;
      if (t < 0) s += `<path class="ac-x" d="M${x(c) - 4} ${Y0 - 17}l8 8m0-8l-8 8"/>`;
    });
    // cejilla
    if (f.cejilla) {
      const fila = f.cejilla.traste - base + 1;
      s += `<rect class="ac-barra" x="${x(f.cejilla.desde) - 7}" y="${y(fila) - 7}" width="${(f.cejilla.hasta - f.cejilla.desde) * DX + 14}" height="14" rx="7"/>`;
    }
    // dedos
    f.trastes.forEach((t, c) => {
      if (t <= 0) return;
      const fila = t - base + 1;
      const enBarra = f.cejilla && t === f.cejilla.traste && c >= f.cejilla.desde && c <= f.cejilla.hasta;
      const esRaiz = (AF[c] + t) % 12 === raizPc;
      if (!enBarra || c === f.cejilla.desde)
        s += `<circle class="ac-dedo${esRaiz ? " ac-raiz" : ""}" cx="${x(c)}" cy="${y(fila)}" r="7"/>`;
      if (f.dedos[c] && (!enBarra || c === f.cejilla.desde)) s += `<text class="ac-num" x="${x(c)}" y="${y(fila) + 3.5}">${f.dedos[c]}</text>`;
    });
    // nombre de la nota de cada cuerda
    const NOMBRES = lang === "en" ? ["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"] : ["Do","Do♯","Re","Mi♭","Mi","Fa","Fa♯","Sol","La♭","La","Si♭","Si"];
    f.trastes.forEach((t, c) => {
      if (t < 0) return;
      const pc = (AF[c] + t) % 12;
      // usamos el nombre correcto del acorde (ej. Sol♭ y no Fa♯ en Mi♭ menor)
      const nota = a.notas.find(n => notaPc(n.en) === pc);
      s += `<text class="ac-nota" x="${x(c)}" y="${Y0 + FILAS * DY + 15}">${esc(nota ? (lang === "en" ? nota.en : nota.es) : NOMBRES[pc])}</text>`;
    });
    return s + "</svg>";
  }
  function notaPc(en) {
    const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[en[0]];
    let alt = 0;
    for (const ch of en.slice(1)) alt += ch === "♯" ? 1 : ch === "♭" ? -1 : ch === "𝄪" ? 2 : ch === "𝄫" ? -2 : 0;
    return (base + alt + 12) % 12;
  }

  /* ---------- piezas de la página ---------- */
  const tipoDe = slug => datos().d.tipos.find(t => t.slug === slug);
  const raizDe = slug => datos().d.raices.find(r => r.slug === slug);
  const nombre = (a, lang) => lang === "en" ? `${a.simbolo} — ${raizDe(a.raiz).en} ${tipoDe(a.tipo).en}` : `${raizDe(a.raiz).es} ${tipoDe(a.tipo).es}`;
  const titulo = (a, lang) => lang === "en" ? `${raizDe(a.raiz).en} ${tipoDe(a.tipo).en}` : `${raizDe(a.raiz).es} ${tipoDe(a.tipo).es}`;

  function selector(actual, lang) {
    const d = datos().d;
    const tipoActual = actual ? actual.tipo : "mayor";
    return `
    <div class="ac-sel" role="navigation" aria-label="${tx(lang, "Escoge un acorde", "Pick a chord")}">
      <div class="ac-sel-fila"><span class="ac-sel-tit mono">${tx(lang, "Nota", "Root")}</span>
        <div class="ac-chips">${d.raices.map(r => `<a class="chip" href="/acordes/${r.slug}-${tipoActual}"${actual && actual.raiz === r.slug ? ' aria-current="page"' : ""}>${esc(lang === "en" ? r.en : r.es)}${lang === "en" ? "" : `<small>${esc(r.en)}</small>`}</a>`).join("")}</div>
      </div>
      <div class="ac-sel-fila"><span class="ac-sel-tit mono">${tx(lang, "Tipo", "Type")}</span>
        <div class="ac-chips">${d.tipos.map(t => `<a class="chip" href="/acordes/${actual ? actual.raiz : "do"}-${t.slug}"${actual && actual.tipo === t.slug ? ' aria-current="page"' : ""}>${esc(t.suf || tx(lang, "mayor", "major"))}</a>`).join("")}</div>
      </div>
    </div>`;
  }

  function tarjetaForma(a, f, i, lang) {
    const pisadas = f.trastes.filter(t => t > 0);
    const desde = pisadas.length ? Math.min(...pisadas) : 0;
    const lugar = !pisadas.length || (f.trastes.includes(0) && Math.max(...pisadas) <= 3)
      ? tx(lang, "Primera posición, con cuerdas al aire", "Open position")
      : tx(lang, `Desde el traste ${desde}`, `From fret ${desde}`);
    return `
      <figure class="ac-forma">
        ${diagrama(a, f, lang)}
        <figcaption>
          <span class="mono ac-forma-n">${tx(lang, "Forma", "Shape")} ${i + 1}${f.cejilla ? ` · ${tx(lang, "con cejilla", "barre")}` : ""}</span>
          <span class="ac-forma-lugar">${lugar}</span>
          <code class="ac-tab" title="${tx(lang, "De la 6ª cuerda (Mi grave) a la 1ª", "From the 6th string (low E) to the 1st")}">${esc(f.tab)}</code>
          <button class="pill pill-sm ac-play" type="button" data-midi="${f.midi.join(",")}" aria-label="${tx(lang, "Escuchar", "Play")} ${esc(a.simbolo)} ${tx(lang, "forma", "shape")} ${i + 1}">▶ ${tx(lang, "Escuchar", "Play")}</button>
        </figcaption>
      </figure>`;
  }

  /* lo que se necesita para tocar: links de Amazon (para todos) */
  const AMAZON = q => `https://www.amazon.com/s?k=${encodeURIComponent(q)}&tag=jovannygarc08-20`;
  const equipo = lang => `
    <section class="ac-equipo" aria-labelledby="ac-equipo-t">
      <h2 id="ac-equipo-t">${tx(lang, "Lo básico para tocar", "The basics for playing")}</h2>
      <div class="ac-equipo-grid">
        ${[
          [tx(lang, "Cuerdas para guitarra acústica", "Acoustic guitar strings"), tx(lang, "Si suenan opacas o no afinan, ya toca cambiarlas.", "If they sound dull or won't stay in tune, it's time."), "acoustic guitar strings"],
          [tx(lang, "Cuerdas para guitarra eléctrica", "Electric guitar strings"), tx(lang, "Para empezar, un calibre 9 o 10 es más fácil de pisar.", "To start, 9 or 10 gauge is easier on your fingers."), "electric guitar strings 10-46"],
          [tx(lang, "Capotraste (capo)", "Capo"), tx(lang, "Para tocar en otro tono con las mismas formas abiertas.", "Play in another key with the same open shapes."), "guitar capo"],
          [tx(lang, "Afinador de clip", "Clip-on tuner"), tx(lang, "Se pone en la cabeza de la guitarra y afina por vibración.", "Clips on the headstock and tunes by vibration."), "clip on guitar tuner"]
        ].map(([t, d, q]) => `<a class="ac-equipo-item" href="${esc(AMAZON(q))}" target="_blank" rel="sponsored noopener"><strong>${t}</strong><span>${d}</span><em class="mono">${tx(lang, "Ver en Amazon →", "See on Amazon →")}</em></a>`).join("")}
      </div>
    </section>`;

  const leyenda = lang => `
    <section class="ac-leyenda" aria-labelledby="ac-ley-t">
      <h2 id="ac-ley-t">${tx(lang, "Cómo leer el diagrama", "How to read the diagram")}</h2>
      <ul>
        <li>${tx(lang, "Las líneas verticales son las cuerdas: la de la izquierda es la 6ª (Mi grave) y la de la derecha la 1ª (Mi aguda).", "The vertical lines are the strings: the far left is the 6th (low E) and the far right is the 1st (high E).")}</li>
        <li>${tx(lang, "Los números dentro de los puntos son los dedos: 1 índice, 2 medio, 3 anular y 4 meñique.", "The numbers inside the dots are your fingers: 1 index, 2 middle, 3 ring and 4 pinky.")}</li>
        <li>${tx(lang, "<b>○</b> arriba de una cuerda: se toca al aire. <b>✕</b>: esa cuerda no suena. La barra es una cejilla: un dedo pisa varias cuerdas.", "<b>○</b> above a string: play it open. <b>✕</b>: don't play that string. The bar is a barre: one finger presses several strings.")}</li>
        <li>${tx(lang, "Los puntos en verde claro son la raíz del acorde. El número al lado indica en qué traste empieza el diagrama.", "The light green dots are the chord's root. The number on the side shows which fret the diagram starts on.")}</li>
        <li>${tx(lang, "El código (ej. x32010) es el mismo acorde en texto: de la 6ª a la 1ª cuerda.", "The code (e.g. x32010) is the same chord as text: from the 6th string to the 1st.")}</li>
      </ul>
    </section>`;

  /* ---------- página de un acorde ---------- */
  function paginaAcorde(a, lang) {
    const t = tipoDe(a.tipo);
    const desc = DESCRIPCION[a.tipo] || ["", ""];
    const notas = a.notas.map(n => `<span${n.opcional ? ` class="ac-opc" title="${tx(lang, "Se puede omitir", "Can be left out")}"` : ""}>${esc(lang === "en" ? n.en : n.es)}</span>`).join("");
    const formula = a.notas.map(n => `<span>${esc(n.intervalo)}</span>`).join("");
    const mismos = lista().filter(x => x.raiz === a.raiz && x.slug !== a.slug && ["mayor", "menor", "7", "m7", "maj7", "sus4", "5"].includes(x.tipo));
    return `
    <div class="wrap ac" data-ssr>
      <div class="page-head ac-head">
        <a class="crumb mono" href="/acordes">← ${tx(lang, "Diccionario de acordes", "Chord dictionary")}</a>
        <span class="eyebrow">${tx(lang, "Acorde de guitarra", "Guitar chord")}</span>
        <h1><span class="ac-simbolo">${esc(a.simbolo)}</span> ${esc(titulo(a, lang))}</h1>
        <p>${esc(lang === "en" ? desc[1] : desc[0])}</p>
        <dl class="ac-datos">
          <div><dt class="mono">${tx(lang, "Notas", "Notes")}</dt><dd class="ac-notas">${notas}</dd></div>
          <div><dt class="mono">${tx(lang, "Fórmula", "Formula")}</dt><dd class="ac-notas ac-formula">${formula}</dd></div>
        </dl>
      </div>
      ${selector(a, lang)}
      <section aria-labelledby="ac-formas-t">
        <h2 class="sr-only" id="ac-formas-t">${tx(lang, `Cómo tocar ${a.simbolo} en guitarra`, `How to play ${a.simbolo} on guitar`)}</h2>
        <div class="ac-formas">${a.formas.map((f, i) => tarjetaForma(a, f, i, lang)).join("")}</div>
      </section>
      ${mismos.length ? `<section class="ac-rel" aria-labelledby="ac-rel-t"><h2 id="ac-rel-t">${tx(lang, `Más acordes en ${raizDe(a.raiz).es}`, `More ${raizDe(a.raiz).en} chords`)}</h2>
        <div class="ac-mini-grid">${mismos.map(x => mini(x, lang)).join("")}</div></section>` : ""}
      ${leyenda(lang)}
      ${equipo(lang)}
    </div>`;
  }

  /* tarjeta chiquita con la primera forma */
  const mini = (a, lang) => `<a class="ac-mini" href="/acordes/${a.slug}">${diagrama(a, a.formas[0], lang)}<strong>${esc(a.simbolo)}</strong><span>${esc(titulo(a, lang))}</span></a>`;

  /* ---------- página principal ---------- */
  function paginaIndice(lang) {
    const d = datos().d;
    const populares = ["do-mayor", "re-mayor", "mi-mayor", "fa-mayor", "sol-mayor", "la-mayor", "si-mayor", "la-menor", "mi-menor", "re-menor", "si-menor", "fa-sostenido-menor", "mi-7", "la-7", "re-7", "sol-7"].map(acorde).filter(Boolean);
    return `
    <div class="wrap ac" data-ssr>
      <div class="page-head ac-head">
        <span class="eyebrow">${tx(lang, "Herramienta para guitarristas", "A tool for guitarists")}</span>
        <h1>${tx(lang, "Diccionario de acordes", "Guitar chord dictionary")}</h1>
        <p>${tx(lang, `${d.acordes.length} acordes de guitarra con hasta cuatro formas cada uno, los dedos que van en cada cuerda y el sonido para que compares. Escoge la nota y el tipo.`, `${d.acordes.length} guitar chords with up to four shapes each, which finger goes on every string and audio so you can check yourself. Pick the root and the type.`)}</p>
      </div>
      ${selector(null, lang)}
      <section class="ac-rel" aria-labelledby="ac-pop-t">
        <h2 id="ac-pop-t">${tx(lang, "Los acordes que más vas a usar", "The chords you'll use most")}</h2>
        <div class="ac-mini-grid">${populares.map(a => mini(a, lang)).join("")}</div>
      </section>
      ${leyenda(lang)}
      <section class="ac-todos" aria-labelledby="ac-todos-t">
        <h2 id="ac-todos-t">${tx(lang, "Todos los acordes", "All chords")}</h2>
        <div class="ac-todos-grid">${d.raices.map(r => `
          <div><h3>${esc(lang === "en" ? r.en : `${r.es} (${r.en})`)}</h3>
            <ul>${lista().filter(a => a.raiz === r.slug).map(a => `<li><a href="/acordes/${a.slug}">${esc(a.simbolo)}</a></li>`).join("")}</ul></div>`).join("")}
        </div>
      </section>
      ${equipo(lang)}
    </div>`;
  }

  /* ---------- metadatos para rutas/seo.js ---------- */
  function meta(slug, lang) {
    if (!slug) return {
      titulo: tx(lang, "Diccionario de acordes de guitarra: diagramas, dedos y sonido · Vinilo Tracks", "Guitar Chord Dictionary: Diagrams, Fingerings and Audio · Vinilo Tracks"),
      desc: tx(lang, `${lista().length} acordes de guitarra con diagramas, qué dedo va en cada cuerda, varias posiciones y el sonido de cada uno. Mayores, menores, séptimas, power chords y más.`, `${lista().length} guitar chords with diagrams, which finger goes where, several positions and audio for each one. Major, minor, sevenths, power chords and more.`),
      contenido: paginaIndice(lang)
    };
    const a = acorde(slug);
    if (!a) return null;
    const notas = a.notas.map(n => lang === "en" ? n.en : n.es).join(", ");
    return {
      titulo: lang === "en"
        ? `${a.simbolo} Guitar Chord (${titulo(a, lang)}): Diagrams and Fingerings · Vinilo Tracks`
        : `Acorde ${a.simbolo} en guitarra (${titulo(a, lang)}): diagramas y dedos · Vinilo Tracks`,
      desc: lang === "en"
        ? `How to play ${a.simbolo} (${titulo(a, lang)}) on guitar: ${a.formas.length} shapes with fingerings, the notes (${notas}) and audio. First shape: ${a.formas[0].tab}.`
        : `Cómo tocar ${a.simbolo} (${titulo(a, lang)}) en guitarra: ${a.formas.length} formas con los dedos, sus notas (${notas}) y el sonido. Forma más fácil: ${a.formas[0].tab}.`,
      contenido: paginaAcorde(a, lang),
      acorde: a
    };
  }

  return { meta, lista, acorde, nombre };
};
