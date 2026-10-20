/* ==========================================================================
   Mapa del mundo: zonas, desplazamiento/zoom y ficha de cada zona
   ========================================================================== */

CC.montarInterfaz({ titulo: "Tierra Críptida", subtitulo: "Mapa del mundo", atras: "index.html", activo: "mapa" });

const MAPA_ANCHO = 1448;
const MAPA_ALTO = 1086;

/* Coordenadas en píxeles de assets/mapa/mapa-mundo.jpg
   x, y   = centro del ícono de la zona
   px, py = centro de la etiqueta pintada en la imagen (la tapamos con nuestra placa) */
const ZONAS = {
    asentamiento: {
        nombre: "Asentamiento", x: 300, y: 668, px: 297, py: 782,
        tipo: "base", color: "#d9b45f", estado: "Base segura", peligro: 0,
        desc: "El último bastión de los cazadores. Aquí reparas el equipo, preparas tus mazos y estudias los expedientes que traes de cada expedición."
    },
    lago: {
        nombre: "Lago sin Fondo", x: 730, y: 808, px: 731, py: 899,
        mazo: "abismo", estado: "En exploración", peligro: 3,
        desc: "Su profundidad nunca ha sido medida. El sonar de la Profesora Vance detecta una biomasa enorme moviéndose bajo la superficie."
    },
    bosque: {
        nombre: "Bosque Oscuro", x: 1015, y: 505, px: 1016, py: 593,
        mazo: "bosque", estado: "Rastros recientes", peligro: 3,
        desc: "Huellas de cuarenta centímetros y árboles marcados a tres metros de altura. Algo enorme vigila desde la espesura."
    },
    cripta: {
        nombre: "La Cripta", x: 1105, y: 245, px: 1103, py: 317,
        mazo: "sangre", estado: "Peligrosa", peligro: 4,
        desc: "Un templo de piedra azul bajo la nieve. Sus cámaras huelen a hierro y las velas se encienden solas al caer la noche."
    },
    ruinas: {
        nombre: "Ruinas Antiguas", x: 1243, y: 845, px: 1246, py: 939,
        mazo: "antiguos", estado: "Inestable", peligro: 4,
        desc: "Columnas de obsidiana rodeadas de fuego eterno. Las inscripciones invocan a dioses que todavía exigen ofrendas."
    },
    abduccion: {
        nombre: "Zona de Abducción", x: 724, y: 160, px: 724, py: 231,
        mazo: "no-terrestres", estado: "Actividad anómala", peligro: 5,
        desc: "Un claro donde la gravedad se distorsiona. Luces surcan el cielo y quienes entran vuelven con horas de memoria perdidas."
    },
    desconocido: {
        nombre: "Punto Desconocido", x: 182, y: 392, px: 198, py: 486,
        tipo: "bloqueada", color: "#a97dff", estado: "Sin catalogar", peligro: 5,
        desc: "Una tormenta estática que nunca se disipa. Los instrumentos enloquecen y figuras de luz se mueven entre los relámpagos."
    }
};

const mapa = document.querySelector(".mapa");
const vista = document.getElementById("vista");
const mundo = document.getElementById("mundo");
const ficha = document.getElementById("ficha");
const ruta = document.getElementById("ruta-activa");
const esMovil = () => window.matchMedia("(max-width: 760px)").matches;

function colorZona(z) {
    return z.mazo ? CC.MAZOS[z.mazo].color : z.color;
}

/* --------------------------------------------------------------------------
   Crear zonas sobre el mapa
   -------------------------------------------------------------------------- */
for (const [id, z] of Object.entries(ZONAS)) {
    const color = colorZona(z);
    const nombreAccesible = `${z.nombre}: ${z.estado}`;

    const anillo = document.createElement("button");
    anillo.type = "button";
    anillo.className = "zona" + (z.tipo === "bloqueada" ? " bloqueada" : "");
    anillo.dataset.zona = id;
    anillo.style.cssText = `left:${z.x}px;top:${z.y}px;--zc:${color}`;
    anillo.setAttribute("aria-label", nombreAccesible);
    anillo.innerHTML = '<span class="zona-onda"></span><span class="zona-anillo"></span>';

    const placa = document.createElement("button");
    placa.type = "button";
    placa.className = "zona-placa";
    placa.dataset.zona = id;
    placa.tabIndex = -1;
    placa.style.cssText = `left:${z.px}px;top:${z.py}px;--zc:${color}`;
    placa.setAttribute("aria-hidden", "true");
    placa.innerHTML = `<span class="nombre">${z.nombre}</span><span class="estado">${z.estado}</span>`;

    mundo.append(anillo, placa);
}

mundo.addEventListener("click", (e) => {
    const objetivo = e.target.closest("[data-zona]");
    if (!objetivo || arrastrado) return;
    seleccionarZona(objetivo.dataset.zona);
});

/* --------------------------------------------------------------------------
   Desplazamiento y zoom (ratón, rueda, táctil con pellizco)
   -------------------------------------------------------------------------- */
let escala = 1;
let tx = 0;
let ty = 0;
let arrastrado = false;
const punteros = new Map();
let inicio = null;
let inercia = null;

const escalaMin = () => Math.max(vista.clientWidth / MAPA_ANCHO, vista.clientHeight / MAPA_ALTO);
const escalaMax = () => Math.max(escalaMin() * 2.6, 1.6);

// Con la ficha abierta se permite mover el mapa un poco más allá del borde,
// para que las zonas de las orillas puedan quedar a la vista junto a la ficha
function margenFicha() {
    if (!ficha.classList.contains("abierta")) return { x: 0, y: 0 };
    return esMovil() ? { x: 0, y: ficha.offsetHeight } : { x: ficha.offsetWidth + 32, y: 0 };
}

function limitar() {
    const margen = margenFicha();
    escala = Math.min(escalaMax(), Math.max(escalaMin(), escala));
    tx = Math.min(0, Math.max(vista.clientWidth - MAPA_ANCHO * escala - margen.x, tx));
    ty = Math.min(0, Math.max(vista.clientHeight - MAPA_ALTO * escala - margen.y, ty));
}

function aplicar(animar = false) {
    mundo.classList.toggle("animando", animar);
    mundo.style.transform = `translate(${tx}px, ${ty}px) scale(${escala})`;
}

function zoomEn(cx, cy, factor, animar = false) {
    const r = vista.getBoundingClientRect();
    const px = cx - r.left;
    const py = cy - r.top;
    const nueva = Math.min(escalaMax(), Math.max(escalaMin(), escala * factor));
    tx = px - (px - tx) * (nueva / escala);
    ty = py - (py - ty) * (nueva / escala);
    escala = nueva;
    limitar();
    aplicar(animar);
}

function centrarEn(x, y, nuevaEscala = escala) {
    // Centrar en el área visible (descontando la ficha abierta)
    const margen = margenFicha();
    const anchoVisible = vista.clientWidth - margen.x;
    const altoVisible = vista.clientHeight - margen.y;
    escala = nuevaEscala;
    limitar();
    tx = anchoVisible / 2 - x * escala;
    ty = altoVisible / 2 - y * escala;
    limitar();
    aplicar(true);
}

vista.addEventListener("pointerdown", (e) => {
    cancelAnimationFrame(inercia);
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    arrastrado = false;
    inicio = { tx, ty, escala, x: e.clientX, y: e.clientY, t: performance.now(), vx: 0, vy: 0, distancia: distanciaPunteros() };
});

vista.addEventListener("pointermove", (e) => {
    if (!punteros.has(e.pointerId)) return;
    const anterior = punteros.get(e.pointerId);
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (punteros.size === 2) {
        // Pellizco: zoom alrededor del punto medio
        const d = distanciaPunteros();
        if (inicio.distancia) {
            const medio = puntoMedio();
            zoomEn(medio.x, medio.y, d / inicio.distancia);
            inicio.distancia = d;
        } else {
            inicio.distancia = d;
        }
        arrastrado = true;
        return;
    }

    const dx = e.clientX - anterior.x;
    const dy = e.clientY - anterior.y;
    if (!arrastrado && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 6) {
        arrastrado = true;
        vista.setPointerCapture(e.pointerId);
        vista.classList.add("arrastrando");
    }
    if (!arrastrado) return;
    const ahora = performance.now();
    const dt = Math.max(ahora - inicio.t, 1);
    inicio.vx = dx / dt;
    inicio.vy = dy / dt;
    inicio.t = ahora;
    tx += dx;
    ty += dy;
    limitar();
    aplicar();
});

function soltar(e) {
    punteros.delete(e.pointerId);
    vista.classList.remove("arrastrando");
    if (punteros.size === 1) {
        // Quedó un dedo tras un pellizco: seguir arrastrando desde ahí
        const [p] = punteros.values();
        inicio = { ...inicio, x: p.x, y: p.y, distancia: 0 };
        return;
    }
    if (arrastrado && inicio && punteros.size === 0) lanzarInercia(inicio.vx, inicio.vy);
    // Dejar pasar el "click" que llega justo después de soltar
    setTimeout(() => (arrastrado = false), 0);
}
vista.addEventListener("pointerup", soltar);
vista.addEventListener("pointercancel", soltar);

function lanzarInercia(vx, vy) {
    let ultimo = performance.now();
    function paso(ahora) {
        const dt = ahora - ultimo;
        ultimo = ahora;
        vx *= 0.92;
        vy *= 0.92;
        tx += vx * dt;
        ty += vy * dt;
        limitar();
        aplicar();
        if (Math.hypot(vx, vy) > 0.02) inercia = requestAnimationFrame(paso);
    }
    inercia = requestAnimationFrame(paso);
}

function distanciaPunteros() {
    const p = [...punteros.values()];
    return p.length === 2 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0;
}

function puntoMedio() {
    const p = [...punteros.values()];
    return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
}

vista.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoomEn(e.clientX, e.clientY, e.deltaY > 0 ? 0.9 : 1.11);
}, { passive: false });

function zoomCentro(factor) {
    const r = vista.getBoundingClientRect();
    zoomEn(r.left + r.width / 2, r.top + r.height / 2, factor, true);
}
document.getElementById("acercar").addEventListener("click", () => zoomCentro(1.3));
document.getElementById("alejar").addEventListener("click", () => zoomCentro(1 / 1.3));
document.getElementById("centrar").addEventListener("click", () => {
    cerrarFicha();
    centrarEn(ZONAS.asentamiento.x, ZONAS.asentamiento.y, escalaMin() * 1.4);
});

window.addEventListener("resize", () => {
    limitar();
    aplicar();
});

/* --------------------------------------------------------------------------
   Ficha de zona
   -------------------------------------------------------------------------- */
let zonaActiva = null;

function trazarRuta(z) {
    const a = ZONAS.asentamiento;
    if (z === a) {
        ruta.setAttribute("d", "");
        return;
    }
    // Curva suave desde el Asentamiento, con el control desplazado hacia el norte
    const cx = (a.x + z.x) / 2 + (z.y - a.y) * 0.25;
    const cy = (a.y + z.y) / 2 - Math.abs(z.x - a.x) * 0.2;
    ruta.setAttribute("d", `M${a.x} ${a.y - 40}Q${cx.toFixed(0)} ${cy.toFixed(0)} ${z.x} ${z.y}`);
}

function peligroHTML(nivel) {
    return `<span class="peligro" aria-label="Peligro ${nivel} de 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= nivel ? "on" : ""}"></i>`).join("")}</span>`;
}

function contenidoMazo(z) {
    const mazo = CC.MAZOS[z.mazo];
    const debil = Object.values(CC.MAZOS).find((m) => m.ventaja === mazo.id);
    const fuerte = CC.MAZOS[mazo.ventaja];
    const cartas = CC.CARTAS.filter((c) => c.mazo === mazo.id);
    const avistadas = cartas.filter((c) => CC.tieneCarta(c.n)).length;
    return `
        <p class="texto-lore">${z.desc}</p>
        <div class="ficha-datos">
            <div class="dato"><small>Mazo</small><strong style="color:${mazo.color}">${CC.icono("e-" + mazo.id)}${mazo.corto}</strong></div>
            <div class="dato"><small>Fuerte vs</small><strong style="color:${fuerte.color}">${CC.icono("e-" + fuerte.id)}${fuerte.corto}</strong></div>
            <div class="dato"><small>Peligro</small><strong>${peligroHTML(z.peligro)}</strong></div>
        </div>
        <div class="ficha-acciones">
            <a class="btn btn-primario" href="expediente.html?mazo=${mazo.id}">${CC.icono("huella", "relleno")} Iniciar avistamiento</a>
            <a class="btn" href="coleccion.html?mazo=${mazo.id}">${CC.icono("cartas")} Ver cartas del mazo</a>
        </div>
        <div class="ficha-seccion">
            <h3>Críptidos de la zona <span>${avistadas}/${cartas.length} avistados</span></h3>
            <div class="tira-cartas" data-mazo="${mazo.id}"></div>
        </div>
        <p class="estilo-mazo">${mazo.estilo}. Débil ante ${debil.nombre}.</p>`;
}

function contenidoBase(z) {
    const total = CC.CARTAS.length;
    const avistadas = CC.CARTAS.filter((c) => CC.tieneCarta(c.n)).length;
    const barras = Object.values(CC.MAZOS)
        .map((m) => {
            const cartas = CC.CARTAS.filter((c) => c.mazo === m.id);
            const n = cartas.filter((c) => CC.tieneCarta(c.n)).length;
            return `<div class="progreso" style="--c:${m.color}">
                ${CC.icono("e-" + m.id)}<span>${m.nombre}</span><b>${n}/${cartas.length}</b>
                <div class="barra"><span style="width:${(n / cartas.length) * 100}%"></span></div>
            </div>`;
        })
        .join("");
    return `
        <p class="texto-lore">${z.desc}</p>
        <div class="ficha-seccion">
            <h3>Diario del criptozoólogo <span>${avistadas}/${total}</span></h3>
            <div class="progreso-mazos">${barras}</div>
        </div>
        <div class="ficha-acciones">
            <a class="btn btn-primario" href="coleccion.html">${CC.icono("cartas")} Abrir colección</a>
            <a class="btn" href="expediente.html">${CC.icono("expediente")} Expedientes pendientes (${CC.estado.expedientes})</a>
        </div>`;
}

function contenidoBloqueada(z) {
    const completos = Object.values(CC.MAZOS).filter((m) =>
        CC.CARTAS.filter((c) => c.mazo === m.id).every((c) => CC.tieneCarta(c.n))
    ).length;
    return `
        <p class="texto-lore">${z.desc}</p>
        <div class="ficha-datos">
            <div class="dato"><small>Mazo</small><strong>???</strong></div>
            <div class="dato"><small>Señal</small><strong>Estática</strong></div>
            <div class="dato"><small>Peligro</small><strong>${peligroHTML(z.peligro)}</strong></div>
        </div>
        <div class="aviso-bloqueo">${CC.icono("candado")}<span>Completa los cinco mazos para descifrar la señal. <b>${completos}/5</b> completados.</span></div>`;
}

function seleccionarZona(id) {
    const z = ZONAS[id];
    zonaActiva = id;
    const color = colorZona(z);

    document.querySelectorAll("[data-zona]").forEach((el) => el.classList.toggle("activa", el.dataset.zona === id));
    trazarRuta(z);

    const cuerpo = z.tipo === "base" ? contenidoBase(z) : z.tipo === "bloqueada" ? contenidoBloqueada(z) : contenidoMazo(z);
    const icono = z.mazo ? "e-" + z.mazo : z.tipo === "base" ? "inicio" : "candado";

    // La portada es un recorte del propio mapa, centrado en la zona
    const zoomPortada = 2.2;
    ficha.style.setProperty("--zc", color);
    ficha.innerHTML = `
        <div class="ficha-portada" style="background-image:url(assets/mapa/mapa-mundo.jpg);background-size:${MAPA_ANCHO * zoomPortada}px auto;background-position:calc(50% - ${(z.x * zoomPortada - (MAPA_ANCHO * zoomPortada) / 2).toFixed(0)}px) calc(50% - ${(z.y * zoomPortada - (MAPA_ALTO * zoomPortada) / 2).toFixed(0)}px)">
            <button class="btn btn-icono ficha-cerrar" type="button" aria-label="Cerrar">${CC.icono("cerrar")}</button>
            <span class="ficha-emblema">${CC.icono(icono)}</span>
        </div>
        <div class="ficha-cuerpo">
            <div>
                <h2 class="titulo-oro">${z.nombre}</h2>
                <span class="etiqueta" style="--c:${color}">${z.estado}</span>
            </div>
            ${cuerpo}
        </div>`;

    const tira = ficha.querySelector(".tira-cartas");
    if (tira) {
        CC.CARTAS.filter((c) => c.mazo === tira.dataset.mazo)
            .sort((a, b) => CC.tieneCarta(b.n) - CC.tieneCarta(a.n) || a.n - b.n)
            .forEach((c) => {
                const figura = document.createElement("figure");
                figura.className = "mini-carta";
                const avistada = CC.tieneCarta(c.n);
                figura.append(CC.crearCarta(c, { mini: true, bloqueada: !avistada, interactiva: false }));
                figura.insertAdjacentHTML("beforeend", `<figcaption>${avistada ? c.nombre : "???"}</figcaption>`);
                figura.addEventListener("click", () => CC.navegar(`coleccion.html?carta=${c.n}`));
                tira.append(figura);
            });
    }
    ficha.querySelector(".ficha-cerrar").addEventListener("click", cerrarFicha);

    ficha.hidden = false;
    ficha.scrollTop = 0;
    mapa.classList.add("con-ficha");
    requestAnimationFrame(() => {
        ficha.classList.add("abierta");
        centrarEn(z.x, z.y, Math.max(escala, escalaMin() * 1.25));
    });
}

function cerrarFicha() {
    if (!zonaActiva) return;
    zonaActiva = null;
    ficha.classList.remove("abierta");
    mapa.classList.remove("con-ficha");
    ruta.setAttribute("d", "");
    limitar();
    aplicar(true);
    document.querySelectorAll("[data-zona].activa").forEach((el) => el.classList.remove("activa"));
    setTimeout(() => {
        if (!zonaActiva) ficha.hidden = true;
    }, 450);
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarFicha();
});

document.getElementById("ir-mision").addEventListener("click", () => seleccionarZona("lago"));
document.querySelector(".mision").addEventListener("click", (e) => {
    if (esMovil() && !e.target.closest("button")) seleccionarZona("lago");
});

/* --------------------------------------------------------------------------
   Inicio: vista general y luego un acercamiento suave
   -------------------------------------------------------------------------- */
escala = escalaMin();
tx = (vista.clientWidth - MAPA_ANCHO * escala) / 2;
ty = (vista.clientHeight - MAPA_ALTO * escala) / 2;
limitar();
aplicar();

const zonaInicial = CC.parametro("zona");
setTimeout(() => {
    if (zonaInicial && ZONAS[zonaInicial]) seleccionarZona(zonaInicial);
    else centrarEn(MAPA_ANCHO * 0.5, MAPA_ALTO * 0.55, escalaMin() * 1.12);
}, 500);
