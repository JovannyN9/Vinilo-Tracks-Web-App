"""
Vinilo Tracks — genera el diccionario de acordes de guitarra
(public/contenido/acordes.json)

No hay acordes escritos a mano: el script prueba todas las posiciones posibles
en el diapasón y se queda con las que:
  - solo tocan notas del acorde y tienen todas las notas necesarias,
  - tienen la raíz en el bajo,
  - caben en la mano (máximo 4 dedos, contando la cejilla, y 4 trastes de abertura),
  - no apagan cuerdas en medio (solo en las orillas).
Luego escoge hasta 4 posiciones en distintas partes del diapasón y calcula los dedos.

Cuándo correrlo: solo si cambias la lista de tipos o las reglas.
  python3 scripts/acordes.py
"""
import json, os, itertools

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AFINACION = [40, 45, 50, 55, 59, 64]          # E2 A2 D3 G3 B3 E4 (de la 6ª a la 1ª cuerda)

# raíz: (slug, letra, alteración, nombre en español)
RAICES = [
    ("do", "C", 0, "Do"), ("do-sostenido", "C", 1, "Do♯"), ("re", "D", 0, "Re"), ("mi-bemol", "E", -1, "Mi♭"),
    ("mi", "E", 0, "Mi"), ("fa", "F", 0, "Fa"), ("fa-sostenido", "F", 1, "Fa♯"), ("sol", "G", 0, "Sol"),
    ("la-bemol", "A", -1, "La♭"), ("la", "A", 0, "La"), ("si-bemol", "B", -1, "Si♭"), ("si", "B", 0, "Si"),
]
LETRAS = ["C", "D", "E", "F", "G", "A", "B"]
PC_LETRA = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
ES_LETRA = {"C": "Do", "D": "Re", "E": "Mi", "F": "Fa", "G": "Sol", "A": "La", "B": "Si"}

# tipo: slug, sufijo, intervalos [(semitonos, grado, nombre del intervalo)], opcionales (semitonos), nombres
T = lambda s, g, n: (s, g, n)
TIPOS = [
    dict(slug="mayor", suf="", iv=[T(0,1,"1"), T(4,3,"3"), T(7,5,"5")], es="mayor", en="major"),
    dict(slug="menor", suf="m", iv=[T(0,1,"1"), T(3,3,"♭3"), T(7,5,"5")], es="menor", en="minor"),
    dict(slug="5", suf="5", iv=[T(0,1,"1"), T(7,5,"5")], es="quinta (power chord)", en="power chord"),
    dict(slug="7", suf="7", iv=[T(0,1,"1"), T(4,3,"3"), T(7,5,"5"), T(10,7,"♭7")], opc=[7], es="séptima", en="dominant seventh"),
    dict(slug="maj7", suf="maj7", iv=[T(0,1,"1"), T(4,3,"3"), T(7,5,"5"), T(11,7,"7")], opc=[7], es="mayor séptima", en="major seventh"),
    dict(slug="m7", suf="m7", iv=[T(0,1,"1"), T(3,3,"♭3"), T(7,5,"5"), T(10,7,"♭7")], opc=[7], es="menor séptima", en="minor seventh"),
    dict(slug="sus2", suf="sus2", iv=[T(0,1,"1"), T(2,2,"2"), T(7,5,"5")], es="suspendido segunda", en="suspended second"),
    dict(slug="sus4", suf="sus4", iv=[T(0,1,"1"), T(5,4,"4"), T(7,5,"5")], es="suspendido cuarta", en="suspended fourth"),
    dict(slug="7sus4", suf="7sus4", iv=[T(0,1,"1"), T(5,4,"4"), T(7,5,"5"), T(10,7,"♭7")], opc=[7], es="séptima suspendido cuarta", en="seventh suspended fourth"),
    dict(slug="6", suf="6", iv=[T(0,1,"1"), T(4,3,"3"), T(7,5,"5"), T(9,6,"6")], opc=[7], es="sexta", en="sixth"),
    dict(slug="m6", suf="m6", iv=[T(0,1,"1"), T(3,3,"♭3"), T(7,5,"5"), T(9,6,"6")], opc=[7], es="menor sexta", en="minor sixth"),
    dict(slug="add9", suf="add9", iv=[T(0,1,"1"), T(4,3,"3"), T(7,5,"5"), T(2,9,"9")], opc=[7], es="novena agregada", en="add nine"),
    dict(slug="9", suf="9", iv=[T(0,1,"1"), T(4,3,"3"), T(7,5,"5"), T(10,7,"♭7"), T(2,9,"9")], opc=[7], es="novena", en="ninth"),
    dict(slug="dim", suf="dim", iv=[T(0,1,"1"), T(3,3,"♭3"), T(6,5,"♭5")], es="disminuido", en="diminished"),
    dict(slug="dim7", suf="dim7", iv=[T(0,1,"1"), T(3,3,"♭3"), T(6,5,"♭5"), T(9,7,"𝄫7")], es="disminuido séptima", en="diminished seventh"),
    dict(slug="m7b5", suf="m7♭5", iv=[T(0,1,"1"), T(3,3,"♭3"), T(6,5,"♭5"), T(10,7,"♭7")], es="semidisminuido (m7♭5)", en="half-diminished (m7♭5)"),
    dict(slug="aum", suf="aug", iv=[T(0,1,"1"), T(4,3,"3"), T(8,5,"♯5")], es="aumentado", en="augmented"),
]

ALT = {-2: "𝄫", -1: "♭", 0: "", 1: "♯", 2: "𝄪"}

def deletrear(letra_raiz, alt_raiz, semitonos, grado):
    """Nombre correcto de la nota (ej. en Mi♭ menor la 3ª es Sol♭, no Fa♯)."""
    i = (LETRAS.index(letra_raiz) + (grado - 1)) % 7
    letra = LETRAS[i]
    pc_objetivo = (PC_LETRA[letra_raiz] + alt_raiz + semitonos) % 12
    alt = (pc_objetivo - PC_LETRA[letra]) % 12
    if alt > 6: alt -= 12
    return letra, alt

def digitar(trastes):
    """Dedos para cada cuerda (0 = al aire o apagada) y la cejilla si hay."""
    pisadas = [(c, f) for c, f in enumerate(trastes) if f > 0]
    if not pisadas: return [0] * 6, None
    minf = min(f for _, f in pisadas)
    en_min = [c for c, f in pisadas if f == minf]
    cejilla = None
    if len(en_min) >= 2:
        desde = min(en_min)
        sonando = [c for c, f in enumerate(trastes) if f >= 0]
        hasta = max(sonando)
        # la cejilla solo sirve si ninguna cuerda entre "desde" y la última suena al aire
        if all(trastes[c] >= minf for c in range(desde, hasta + 1)):
            cejilla = {"traste": minf, "desde": desde, "hasta": hasta}
    dedos = [0] * 6
    resto = [(f, c) for c, f in pisadas if not (cejilla and f == minf and cejilla["desde"] <= c <= cejilla["hasta"])]
    siguiente = 2 if cejilla else 1
    for f, c in sorted(resto):
        dedos[c] = siguiente; siguiente += 1
    if cejilla:
        for c in range(cejilla["desde"], cejilla["hasta"] + 1):
            if trastes[c] == minf: dedos[c] = 1
    return dedos, cejilla

def dedos_necesarios(trastes):
    dedos, cejilla = digitar(trastes)
    return max(dedos) if any(dedos) else 0

def posiciones(raiz_pc, tipo):
    requeridos = {(raiz_pc + s) % 12 for s, g, n in tipo["iv"] if s not in tipo.get("opc", [])}
    permitidos = {(raiz_pc + s) % 12 for s, g, n in tipo["iv"]}
    es_quinta = tipo["slug"] == "5"
    vistos, salida = set(), []
    for inicio in range(0, 13):
        rango = [0] + list(range(max(1, inicio), inicio + 4)) if inicio <= 4 else list(range(inicio, inicio + 4))
        opciones = [[-1] + sorted({f for f in rango if (AFINACION[c] + f) % 12 in permitidos}) for c in range(6)]
        for trastes in itertools.product(*opciones):
            if trastes in vistos: continue
            vistos.add(trastes)
            sonando = [c for c in range(6) if trastes[c] >= 0]
            if not sonando: continue
            # cuerdas apagadas solo en las orillas
            if sonando != list(range(sonando[0], sonando[-1] + 1)): continue
            n = len(sonando)
            if es_quinta:
                if not 2 <= n <= 3 or sonando[0] > 2: continue      # raíz en la 6ª, 5ª o 4ª cuerda
            else:
                if n < 4 or 5 - sonando[-1] > 1: continue          # máximo una cuerda apagada arriba
            notas = [AFINACION[c] + trastes[c] for c in sonando]
            if notas[0] % 12 != raiz_pc: continue                  # raíz en el bajo
            if not requeridos <= {x % 12 for x in notas}: continue
            pisadas = [f for f in trastes if f > 0]
            if pisadas and max(pisadas) - min(pisadas) > 3: continue
            if pisadas and max(pisadas) > 3 and 0 in [trastes[c] for c in sonando]: continue  # cuerdas al aire solo en primera posición (traste 3 máximo)
            if dedos_necesarios(trastes) > 4: continue
            salida.append(trastes)
    return salida

def puntaje(trastes, quinta=False):
    sonando = [f for f in trastes if f >= 0]
    primera = next(c for c in range(6) if trastes[c] >= 0)
    pisadas = [f for f in trastes if f > 0]
    minf = min(pisadas) if pisadas else 0
    abierto = 0 in sonando and (max(pisadas) if pisadas else 0) <= 4
    dedos, cejilla = digitar(trastes)
    abertura = (max(pisadas) - min(pisadas)) if pisadas else 0
    return (minf * 0.9 + max(dedos) * 0.45 + (6 - len(sonando)) * 0.9 + abertura * 0.35
            + (0.4 if cejilla else 0) - (2.2 if abierto else 0)
            + (primera * 1.5 if quinta else 0))                 # power chords: con la raíz en las cuerdas graves

# Las formas abiertas que todo guitarrista conoce: si son válidas para el acorde, van primero.
# (El script igual las revisa nota por nota; si alguna estuviera mal, no entra.)
CLASICAS = {
    "C": "x32010", "D": "xx0232", "E": "022100", "F": "133211", "G": "320003", "A": "x02220", "B": "x24442",
    "Cm": "x35543", "Dm": "xx0231", "Em": "022000", "Fm": "133111", "Gm": "355333", "Am": "x02210", "Bm": "x24432",
    "C7": "x32310", "D7": "xx0212", "E7": "020100", "F7": "131211", "G7": "320001", "A7": "x02020", "B7": "x21202",
    "Cmaj7": "x32000", "Dmaj7": "xx0222", "Emaj7": "021100", "Fmaj7": "xx3210", "Gmaj7": "320002", "Amaj7": "x02120",
    "Am7": "x02010", "Dm7": "xx0211", "Em7": "020000", "Dsus4": "xx0233", "Dsus2": "xx0230", "Asus4": "x02230",
    "Asus2": "x02200", "Esus4": "022200", "Cadd9": "x32030", "E5": "022xxx", "A5": "x022xx",
}
def leer_tab(tab):
    return tuple(-1 if ch == "x" else int(ch) for ch in tab)

def escoger(cands, cuantas=4, quinta=False, clasica=None):
    cands = sorted(cands, key=lambda t: puntaje(t, quinta))
    if clasica:
        t = leer_tab(clasica)
        if t in cands: cands = [t] + [c for c in cands if c != t]
        else: print("⚠️  la forma clásica no pasó la revisión:", clasica)
    elegidas = []
    pos = lambda t: min([f for f in t if f > 0] or [0])
    for t in cands:
        if all(abs(pos(t) - pos(e)) >= 2 for e in elegidas):
            elegidas.append(t)
        if len(elegidas) == cuantas: break
    return sorted(elegidas, key=pos)

acordes = []
for slug_r, letra, alt, es_r in RAICES:
    raiz_pc = (PC_LETRA[letra] + alt) % 12
    simbolo_r = letra + ALT[alt]
    for tipo in TIPOS:
        notas = []
        for s, g, nombre_iv in tipo["iv"]:
            l, a = deletrear(letra, alt, s, g)
            notas.append({"en": l + ALT[a], "es": ES_LETRA[l] + ALT[a], "intervalo": nombre_iv, "opcional": s in tipo.get("opc", [])})
        formas = []
        for t in escoger(posiciones(raiz_pc, tipo), quinta=tipo["slug"] == "5", clasica=CLASICAS.get(simbolo_r + tipo["suf"])):
            dedos, cejilla = digitar(t)
            formas.append({
                "trastes": list(t), "dedos": dedos, "cejilla": cejilla,
                "midi": [AFINACION[c] + t[c] for c in range(6) if t[c] >= 0],
                "tab": "".join("x" if f < 0 else (str(f) if f < 10 else f"({f})") for f in t)
            })
        acordes.append({
            "slug": f"{slug_r}-{tipo['slug']}", "raiz": slug_r, "tipo": tipo["slug"],
            "simbolo": simbolo_r + tipo["suf"],
            "nombre_es": f"{es_r} {tipo['es']}", "nombre_en": f"{simbolo_r} {tipo['en']}",
            "notas": notas, "formas": formas
        })

datos = {
    "raices": [{"slug": s, "en": l + ALT[a], "es": e} for s, l, a, e in RAICES],
    "tipos": [{"slug": t["slug"], "suf": t["suf"], "es": t["es"], "en": t["en"]} for t in TIPOS],
    "acordes": acordes
}
ruta = os.path.join(RAIZ, "public", "contenido", "acordes.json")
with open(ruta, "w", encoding="utf-8") as f:
    json.dump(datos, f, ensure_ascii=False, separators=(",", ":"))
sin = [a["simbolo"] for a in acordes if not a["formas"]]
print(f"Listo: {len(acordes)} acordes · {sum(len(a['formas']) for a in acordes)} posiciones · sin posiciones: {sin or 'ninguno'}")
