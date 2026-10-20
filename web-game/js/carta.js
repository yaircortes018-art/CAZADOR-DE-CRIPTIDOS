/* ==========================================================================
   Componente de carta
   CC.crearCarta(carta, opciones) devuelve un <article class="carta"> listo
   para insertar. El tamaño se controla con la variable CSS --w.
   ========================================================================== */

window.CC = window.CC || {};

CC.crearCarta = function (carta, opciones = {}) {
    const {
        vario = false,        // versión Variocolor (brillo arcoíris)
        bloqueada = false,    // aún no avistada
        compacta = false,     // sin texto de habilidades (para cuadrículas)
        mini = false,         // solo arte, emblema y estadísticas (tiras pequeñas)
        interactiva = true,   // inclinación 3D con el puntero
        ancho = null          // px; si no se indica, lo decide el CSS
    } = opciones;

    const mazo = CC.MAZOS[carta.mazo];
    const rareza = CC.RAREZAS[carta.rareza];
    const esHabilidad = carta.tipo === "habilidad";
    const arte = vario && carta.arteVario ? carta.arteVario : carta.arte;
    const numero = "#" + String(carta.n).padStart(3, "0");

    const el = document.createElement("article");
    el.className = [
        "carta",
        "m-" + carta.mazo,
        "r-" + carta.rareza,
        "t-" + carta.tipo,
        vario ? "vario" : "",
        vario && !carta.arteVario ? "vario-filtro" : "",
        bloqueada ? "bloqueada" : "",
        compacta || mini ? "compacta" : "",
        mini ? "mini" : "",
        arte ? "" : "sin-arte"
    ].filter(Boolean).join(" ");
    el.style.setProperty("--mazo", mazo.color);
    el.style.setProperty("--rareza", rareza.color);
    if (ancho) el.style.setProperty("--w", ancho + "px");
    el.dataset.n = carta.n;
    el.tabIndex = 0;
    el.setAttribute("aria-label", `${carta.nombre}, ${rareza.nombre}, ${mazo.corto}${bloqueada ? ", no avistada" : ""}`);

    const ilustracion = arte
        ? `<img src="assets/cartas/${arte}.jpg" alt="" loading="lazy" decoding="async">`
        : `<div class="arte-vacio" style="--v:${carta.n % 7}">${CC.icono("e-" + carta.mazo)}</div>`;

    const textos = carta.habilidades
        .map((h) => (esHabilidad ? `<p>${h.texto}</p>` : `<p><b>${h.nombre}.</b> ${h.texto}</p>`))
        .join("");

    const pie = esHabilidad
        ? `<span class="carta-set">${CC.icono("destello")} Habilidad de apoyo · un solo uso</span>`
        : `<span class="carta-stat dano" title="Daño">${CC.icono("espada")}<b>${carta.dano}</b></span>
           <span class="carta-set">TC1 · ${mazo.corto}</span>
           <span class="carta-stat ps" title="Puntos de Salud">${CC.icono("corazon", "relleno")}<b>${carta.ps}</b></span>`;

    el.innerHTML = `
        <div class="carta-giro">
            <div class="carta-cara carta-frente">
                <div class="carta-arte">${ilustracion}</div>
                <div class="carta-marco"></div>
                <header class="carta-cabecera">
                    <span class="carta-emblema" title="${mazo.nombre}">${CC.icono("e-" + carta.mazo)}</span>
                    <h3 class="carta-nombre">${carta.nombre}</h3>
                    <span class="carta-num">${numero}</span>
                </header>
                <div class="carta-cuerpo">
                    <div class="carta-tipo"><i class="gema-rareza"></i>${esHabilidad ? "Habilidad" : "Monstruo"} · ${rareza.nombre}</div>
                    <div class="carta-texto">${textos}</div>
                </div>
                <footer class="carta-pie">${pie}</footer>
                <div class="carta-foil"></div>
                <div class="carta-reflejo"></div>
                ${vario ? '<span class="sello-vario">Variocolor</span>' : ""}
                ${bloqueada ? `<div class="carta-candado">${CC.icono("candado")}<span>No avistada</span></div>` : ""}
            </div>
            <div class="carta-cara carta-dorso">
                <img class="dorso-logo" src="assets/logo.png" alt="">
            </div>
        </div>`;

    if (interactiva) CC.activarInclinacion(el);
    return el;
};

/* Inclinación 3D + reflejo que sigue al puntero */
CC.activarInclinacion = function (el) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fuerza = 1;

    function mover(e) {
        const r = el.getBoundingClientRect();
        const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        el.classList.add("inclinando");
        el.style.setProperty("--rx", ((0.5 - py) * 18 * fuerza).toFixed(2) + "deg");
        el.style.setProperty("--ry", ((px - 0.5) * 22 * fuerza).toFixed(2) + "deg");
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        el.style.setProperty("--brillo", "1");
    }

    function soltar() {
        el.classList.remove("inclinando");
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--brillo", "0");
    }

    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerleave", soltar);
    el.addEventListener("pointercancel", soltar);
};

CC.voltearCarta = function (el, volteada) {
    el.classList.toggle("volteada", volteada ?? !el.classList.contains("volteada"));
};
