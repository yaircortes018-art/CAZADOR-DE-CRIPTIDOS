/* ==========================================================================
   Colección: filtros, cuadrícula y detalle de carta
   ========================================================================== */

CC.montarInterfaz({ titulo: "Colección", subtitulo: "Temporada 1 · 100 críptidos", atras: "mapa.html", activo: "coleccion" });

const NOMBRE_ZONA = {
    lago: "Lago sin Fondo",
    cripta: "La Cripta",
    abduccion: "Zona de Abducción",
    ruinas: "Ruinas Antiguas",
    bosque: "Bosque Oscuro"
};

const filtro = {
    mazo: CC.MAZOS[CC.parametro("mazo")] ? CC.parametro("mazo") : "todos",
    rarezas: new Set(Object.keys(CC.RAREZAS)),
    texto: "",
    soloAvistadas: false
};

const rejilla = document.getElementById("rejilla");
const vacio = document.getElementById("vacio");
let visibles = [];

/* --------------------------------------------------------------------------
   Resumen
   -------------------------------------------------------------------------- */
function pintarResumen() {
    const avistadas = CC.CARTAS.filter((c) => CC.tieneCarta(c.n));
    document.getElementById("total-avistadas").textContent = avistadas.length;
    document.getElementById("dato-legendarias").textContent = avistadas.filter((c) => c.rareza === "legendaria").length;
    document.getElementById("dato-miticas").textContent = avistadas.filter((c) => c.rareza === "mitica").length;
    document.getElementById("dato-vario").textContent = Object.values(CC.estado.coleccion).reduce((s, r) => s + (r.vario ? 1 : 0), 0);
    document.getElementById("barra-mazos").innerHTML = Object.values(CC.MAZOS)
        .map((m) => {
            const total = CC.CARTAS.filter((c) => c.mazo === m.id).length;
            const n = avistadas.filter((c) => c.mazo === m.id).length;
            return `<div class="segmento" style="--c:${m.color}" title="${m.nombre}: ${n}/${total}"><span style="width:${(n / total) * 100}%"></span></div>`;
        })
        .join("");
}

/* --------------------------------------------------------------------------
   Filtros
   -------------------------------------------------------------------------- */
function pintarPestanas() {
    const opciones = [{ id: "todos", corto: "Todos", color: "#d9b45f" }, ...Object.values(CC.MAZOS)];
    document.getElementById("pestanas").innerHTML = opciones
        .map((m) => {
            const cartas = m.id === "todos" ? CC.CARTAS : CC.CARTAS.filter((c) => c.mazo === m.id);
            const n = cartas.filter((c) => CC.tieneCarta(c.n)).length;
            const icono = m.id === "todos" ? CC.icono("cartas") : CC.icono("e-" + m.id);
            return `<button class="pestana" role="tab" type="button" data-mazo="${m.id}" style="--c:${m.color}" aria-selected="${filtro.mazo === m.id}">
                ${icono}${m.corto}<small>${n}/${cartas.length}</small></button>`;
        })
        .join("");
}

document.getElementById("pestanas").addEventListener("click", (e) => {
    const b = e.target.closest(".pestana");
    if (!b) return;
    filtro.mazo = b.dataset.mazo;
    document.querySelectorAll(".pestana").forEach((p) => p.setAttribute("aria-selected", p === b));
    pintarRejilla();
});

document.getElementById("rarezas").innerHTML = Object.values(CC.RAREZAS)
    .map((r) => `<button class="chip-rareza" type="button" data-rareza="${r.id}" aria-pressed="true" style="--c:${r.color}"><i></i>${r.nombre}</button>`)
    .join("");

document.getElementById("rarezas").addEventListener("click", (e) => {
    const b = e.target.closest(".chip-rareza");
    if (!b) return;
    const id = b.dataset.rareza;
    // Si están todas activas, el primer clic deja solo esa rareza
    if (filtro.rarezas.size === Object.keys(CC.RAREZAS).length) {
        filtro.rarezas = new Set([id]);
    } else if (filtro.rarezas.has(id)) {
        filtro.rarezas.delete(id);
        if (!filtro.rarezas.size) filtro.rarezas = new Set(Object.keys(CC.RAREZAS));
    } else {
        filtro.rarezas.add(id);
    }
    document.querySelectorAll(".chip-rareza").forEach((c) => c.setAttribute("aria-pressed", filtro.rarezas.has(c.dataset.rareza)));
    pintarRejilla();
});

document.getElementById("buscar").addEventListener("input", (e) => {
    filtro.texto = e.target.value.trim().toLowerCase();
    pintarRejilla();
});

document.getElementById("solo-avistadas").addEventListener("change", (e) => {
    filtro.soloAvistadas = e.target.checked;
    pintarRejilla();
});

function cumpleFiltro(c) {
    if (filtro.mazo !== "todos" && c.mazo !== filtro.mazo) return false;
    if (!filtro.rarezas.has(c.rareza)) return false;
    if (filtro.soloAvistadas && !CC.tieneCarta(c.n)) return false;
    if (filtro.texto) {
        const texto = (c.nombre + " " + c.habilidades.map((h) => h.nombre + " " + h.texto).join(" ")).toLowerCase();
        if (!texto.includes(filtro.texto) && String(c.n) !== filtro.texto.replace("#", "")) return false;
    }
    return true;
}

/* --------------------------------------------------------------------------
   Cuadrícula
   -------------------------------------------------------------------------- */
function pintarRejilla() {
    visibles = CC.CARTAS.filter(cumpleFiltro);
    const fragmento = document.createDocumentFragment();
    visibles.forEach((c, i) => {
        const registro = CC.estado.coleccion[c.n];
        const celda = document.createElement("div");
        celda.className = "celda";
        celda.style.setProperty("--i", Math.min(i, 24));
        const carta = CC.crearCarta(c, { compacta: true, bloqueada: !registro, vario: Boolean(registro && registro.vario) });
        carta.addEventListener("click", () => abrirDetalle(c.n));
        carta.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                abrirDetalle(c.n);
            }
        });
        celda.append(carta);
        const copias = document.createElement("div");
        copias.className = "celda-copias";
        copias.innerHTML = registro
            ? `<span>×${registro.copias}</span>${registro.vario ? `<span class="vario">✦ ${registro.vario} Variocolor</span>` : ""}`
            : `<span>No avistada</span>`;
        celda.append(copias);
        fragmento.append(celda);
    });
    rejilla.replaceChildren(fragmento);
    vacio.classList.toggle("oculto", visibles.length > 0);
}

/* --------------------------------------------------------------------------
   Detalle
   -------------------------------------------------------------------------- */
const dialogo = document.getElementById("detalle");
const huecoCarta = document.getElementById("detalle-carta");
const info = document.getElementById("detalle-info");
const botonVario = document.getElementById("ver-vario");
let actual = null;
let verVario = false;

// Mantener la carta abierta en la dirección (algunos navegadores lo bloquean en file://)
function cambiarUrl(url) {
    try {
        history.replaceState(null, "", url);
    } catch (e) {
        /* sin cambio de dirección: no afecta al juego */
    }
}

function abrirDetalle(n) {
    actual = CC.cartaPorNumero(n);
    const registro = CC.estado.coleccion[n];
    verVario = Boolean(registro && registro.vario);
    pintarDetalle();
    if (!dialogo.open) dialogo.showModal();
    cambiarUrl(`?carta=${n}`);
}

function pintarDetalle() {
    const c = actual;
    const mazo = CC.MAZOS[c.mazo];
    const rareza = CC.RAREZAS[c.rareza];
    const registro = CC.estado.coleccion[c.n];
    const fuerte = CC.MAZOS[mazo.ventaja];
    const esMitica = c.rareza === "mitica";

    dialogo.style.setProperty("--fondo-mazo", mazo.color);
    const carta = CC.crearCarta(c, { vario: verVario });
    carta.addEventListener("click", () => CC.voltearCarta(carta));
    huecoCarta.replaceChildren(carta);

    botonVario.setAttribute("aria-pressed", verVario);
    botonVario.lastChild.textContent = registro && registro.vario ? "Variocolor" : "Vista previa Variocolor";

    const habilidades = c.habilidades
        .map((h, i) => {
            const condicion = esMitica && i === 0;
            const titulo = c.tipo === "habilidad" ? "Efecto" : condicion ? "Condición · " + h.nombre : h.nombre;
            return `<article class="habilidad ${condicion ? "condicion" : ""}" style="--c:${mazo.color}">
                <h3>${titulo}</h3><p>${h.texto}</p><span class="rol">${h.rol}</span></article>`;
        })
        .join("");

    const stats = c.tipo === "monstruo"
        ? `<div class="stat-caja dano"><small>Daño</small><strong>${CC.icono("espada")}${c.dano}</strong></div>
           <div class="stat-caja ps"><small>Puntos de salud</small><strong>${CC.icono("corazon", "relleno")}${c.ps}</strong></div>`
        : `<div class="stat-caja"><small>Tipo</small><strong style="font-size:1.05rem">${CC.icono("destello")}Apoyo</strong></div>
           <div class="stat-caja"><small>Uso</small><strong style="font-size:1.05rem">Una vez</strong></div>`;

    const posesion = registro
        ? `${CC.icono("cartas")}<span>En tu colección: <b>${registro.copias}</b> ${registro.copias === 1 ? "copia" : "copias"}${registro.vario ? ` · <b>${registro.vario}</b> Variocolor` : ""}</span>`
        : `${CC.icono("candado")}<span>Aún no avistada. Búscala en <b>${NOMBRE_ZONA[mazo.zona]}</b>.</span>`;

    info.innerHTML = `
        <div class="detalle-etiquetas">
            <span class="etiqueta" style="--c:${rareza.color}">${rareza.nombre}</span>
            <span class="etiqueta" style="--c:${mazo.color}">${mazo.corto}</span>
            <span class="etiqueta" style="--c:var(--hueso-2)">#${String(c.n).padStart(3, "0")}</span>
        </div>
        <h2 class="titulo-oro" id="detalle-nombre">${c.nombre}</h2>
        <p class="detalle-mazo">${c.tipo === "habilidad" ? "Habilidad de apoyo" : "Monstruo"} · ${mazo.nombre}</p>
        <div class="detalle-stats">
            ${stats}
            <div class="stat-caja ventaja"><small>Ventaja +2</small><strong style="color:${fuerte.color}">${CC.icono("e-" + fuerte.id)}${fuerte.corto}</strong></div>
        </div>
        ${habilidades}
        <div class="detalle-pie">
            <div class="detalle-posesion">${posesion}</div>
            <a class="btn" href="mapa.html?zona=${mazo.zona}">${CC.icono("mapa")} Ver ${NOMBRE_ZONA[mazo.zona]} en el mapa</a>
        </div>`;

    const i = visibles.findIndex((v) => v.n === c.n);
    document.getElementById("anterior").disabled = i <= 0;
    document.getElementById("siguiente").disabled = i === -1 || i >= visibles.length - 1;
}

function mover(paso) {
    const i = visibles.findIndex((v) => v.n === actual.n);
    const destino = visibles[i + paso];
    if (destino) abrirDetalle(destino.n);
}

document.getElementById("anterior").addEventListener("click", () => mover(-1));
document.getElementById("siguiente").addEventListener("click", () => mover(1));
document.getElementById("voltear").addEventListener("click", () => CC.voltearCarta(huecoCarta.querySelector(".carta")));
botonVario.addEventListener("click", () => {
    verVario = !verVario;
    pintarDetalle();
});
document.getElementById("detalle-cerrar").addEventListener("click", () => dialogo.close());
dialogo.addEventListener("click", (e) => {
    if (e.target === dialogo) dialogo.close();
});
dialogo.addEventListener("close", () => cambiarUrl(filtro.mazo !== "todos" ? `?mazo=${filtro.mazo}` : location.pathname));
dialogo.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") mover(-1);
    if (e.key === "ArrowRight") mover(1);
});

/* --------------------------------------------------------------------------
   Inicio
   -------------------------------------------------------------------------- */
pintarResumen();
pintarPestanas();
pintarRejilla();

const cartaInicial = CC.cartaPorNumero(CC.parametro("carta"));
if (cartaInicial) abrirDetalle(cartaInicial.n);
