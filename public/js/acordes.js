/* =========================================================
   Vinilo Tracks — sonido de los acordes (/acordes)
   Los diagramas ya vienen dibujados del servidor; aquí solo
   hacemos sonar cada forma con una guitarra sintetizada
   (Karplus-Strong: una ráfaga de ruido que se repite y se apaga, como una cuerda).
   No se carga ningún archivo de audio.
   ========================================================= */
(function () {
  let ctx = null;
  const cache = new Map();

  /* una cuerda: ruido filtrado que se repite cada "periodo" y pierde energía poco a poco */
  function cuerda(midi) {
    if (cache.has(midi)) return cache.get(midi);
    const sr = ctx.sampleRate;
    const frec = 440 * Math.pow(2, (midi - 69) / 12);
    const periodo = Math.max(2, Math.round(sr / frec));
    const dur = 2.6;
    const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
    const out = buf.getChannelData(0);
    const linea = new Float32Array(periodo);
    for (let i = 0; i < periodo; i++) linea[i] = Math.random() * 2 - 1;
    const amortiguar = 0.996 - (midi - 40) * 0.00012; // las cuerdas agudas se apagan un poco antes
    let p = 0;
    for (let i = 0; i < out.length; i++) {
      const sig = (p + 1) % periodo;
      const v = (linea[p] + linea[sig]) * 0.5 * amortiguar;
      out[i] = linea[p];
      linea[p] = v;
      p = sig;
    }
    cache.set(midi, buf);
    return buf;
  }

  function rasguear(notas) {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const master = ctx.createGain();
    master.gain.value = 0.32;
    const filtro = ctx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 3800;
    master.connect(filtro).connect(ctx.destination);
    const ahora = ctx.currentTime + 0.02;
    notas.forEach((m, i) => {
      const src = ctx.createBufferSource();
      src.buffer = cuerda(m);
      const g = ctx.createGain();
      const t = ahora + i * 0.035;              // de la cuerda grave a la aguda, como un rasgueo
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
      src.connect(g).connect(master);
      src.start(t);
      src.stop(t + 2.5);
    });
  }

  document.addEventListener("click", e => {
    const b = e.target.closest(".ac-play");
    if (!b) return;
    const notas = b.dataset.midi.split(",").map(Number).filter(n => !isNaN(n));
    rasguear(notas);
    const forma = b.closest(".ac-forma");
    forma?.classList.remove("sonando");
    void forma?.offsetWidth;               // reinicia la animación si le pican varias veces
    forma?.classList.add("sonando");
  });
})();
