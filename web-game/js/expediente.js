/* ==========================================================================
   Expedientes de avistamiento
   Probabilidades: REGLAS Y LOGICA/Tabla de Probabilidades (Drop Rates)
   ========================================================================== */

CC.montarInterfaz({ titulo: "Expedientes", subtitulo: "Apertura de hallazgos", atras: "mapa.html", activo: "expediente" });

const PROB_VARIOCOLOR = 0.01;
const PROB_LEGENDARIA = 0.04;
const PROB_EPICA = 0.15;

const pasos = {
    eleccion: document.getElementById("paso-eleccion"),
    sello: document.getElementById("paso-sello"),
    revelar: document.getElementById("paso-revelar")
};

let mazoElegido = CC.MAZOS[CC.parametro("mazo")] ? CC.parametro("mazo") : "abismo";
let tirada = [];

function mostrarPaso(nombre) {
    for (const [id, el] of Object.entries(pasos)) el.classList.toggle("oculto", id !== nombre);
    window.scrollTo({ top: 0 });
}

function aplicarColor() {
    document.body.style.setProperty("--c", CC.MAZOS[mazoElegido].color);
}

/* --------------------------------------------------------------------------
   Paso 1: elegir contenedor
   -------------------------------------------------------------------------- */
function pintarContenedores() {
    document.getElementById("contenedores").innerHTML = Object.values(CC.MAZOS)
        .map((m) => `
            <button class="contenedor" type="button" role="radio" data-mazo="${m.id}" aria-checked="${m.id === mazoElegido}" style="--c:${m.color}">
                <span class="contenedor-icono">${CC.icono("e-" + m.id)}</span>
                <strong>${m.contenedor}</strong>
                <small>${m.corto}</small>
            </button>`)
        .join("");
}

function pintarPendientes() {
    const n = CC.estado.expedientes;
    document.getElementById("pendientes").innerHTML = n
        ? `Expedientes pendientes: <b>${n}</b>`
        : "No tienes expedientes pendientes";
    document.getElementById("btn-preparar").disabled = !n;
    document.getElementById("btn-practica").classList.toggle("oculto", n > 0);
    CC.actualizarRecursos();
}

document.getElementById("contenedores").addEventListener("click", (e) => {
    const b = e.target.closest(".contenedor");
    if (!b) return;
    mazoElegido = b.dataset.mazo;
    document.querySelectorAll(".contenedor").forEach((c) => c.setAttribute("aria-checked", c === b));
    aplicarColor();
});

document.getElementById("btn-practica").addEventListener("click", () => {
    CC.estado.expedientes += 1;
    CC.guardar();
    pintarPendientes();
    CC.aviso("Recibiste un expediente de práctica.");
});

document.getElementById("btn-preparar").addEventListener("click", prepararSello);

/* --------------------------------------------------------------------------
   Paso 2: sello
   -------------------------------------------------------------------------- */
function prepararSello() {
    if (!CC.estado.expedientes) return;
    const mazo = CC.MAZOS[mazoElegido];
    document.getElementById("dossier-nombre").innerHTML = `${mazo.contenedor}<small>${mazo.nombre}</small>`;
    document.getElementById("dossier-lacre").innerHTML = CC.icono("e-" + mazo.id);
    document.getElementById("dossier").classList.remove("rompiendo");
    mostrarPaso("sello");
}

document.getElementById("dossier").addEventListener("click", (e) => {
    const dossier = e.currentTarget;
    if (dossier.classList.contains("rompiendo")) return;
    dossier.classList.add("rompiendo");
    tirada = sortear(mazoElegido);
    CC.estado.expedientes -= 1;
    tirada.forEach((t) => CC.agregarCarta(t.carta.n, t.vario));
    CC.guardar();
    setTimeout(() => {
        const destello = document.createElement("div");
        destello.className = "destello-pantalla";
        document.body.append(destello);
        destello.addEventListener("animationend", () => destello.remove());
        setTimeout(prepararMesa, 250);
    }, 600);
});

/* --------------------------------------------------------------------------
   Sorteo: Común + Rara (habilidad) + Presa principal
   -------------------------------------------------------------------------- */
function alAzar(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
}

function sortear(mazoId) {
    const delMazo = CC.CARTAS.filter((c) => c.mazo === mazoId);
    const comunes = delMazo.filter((c) => c.rareza === "comun");
    const raras = delMazo.filter((c) => c.rareza === "rara");
    const epicas = delMazo.filter((c) => c.rareza === "epica");
    const legendarias = delMazo.filter((c) => c.rareza === "legendaria");

    const r = Math.random();
    let presa;
    if (r < PROB_VARIOCOLOR) {
        presa = { carta: alAzar([...comunes, ...epicas, ...legendarias]), vario: true };
    } else if (r < PROB_VARIOCOLOR + PROB_LEGENDARIA) {
        presa = { carta: alAzar(legendarias), vario: false };
    } else if (r < PROB_VARIOCOLOR + PROB_LEGENDARIA + PROB_EPICA) {
        presa = { carta: alAzar(epicas), vario: false };
    } else {
        presa = { carta: alAzar(comunes), vario: false };
    }

    // "nueva" se calcula antes de agregar las cartas a la colección
    return [
        { titulo: "Rastro", carta: alAzar(comunes), vario: false },
        { titulo: "Hallazgo", carta: alAzar(raras), vario: false },
        { titulo: "Presa principal", ...presa }
    ].map((t) => ({ ...t, nueva: !CC.tieneCarta(t.carta.n) }));
}

/* --------------------------------------------------------------------------
   Paso 3: revelar
   -------------------------------------------------------------------------- */
const mesa = document.getElementById("mesa");
const esPequena = () => window.matchMedia("(max-width: 640px)").matches;

function prepararMesa() {
    const mazo = CC.MAZOS[mazoElegido];
    document.getElementById("revelar-contenedor").textContent = mazo.contenedor;
    document.getElementById("acciones-final").classList.add("oculto");
    document.getElementById("btn-revelar-todo").classList.remove("oculto");
    document.getElementById("btn-otro").textContent = CC.estado.expedientes ? `Abrir otro (${CC.estado.expedientes})` : "Elegir otro expediente";
    mesa.replaceChildren();

    // Si dos cartas son la misma, solo la primera cuenta como "nueva"
    const vistas = new Set();
    tirada.forEach((t, i) => {
        const nueva = t.nueva && !vistas.has(t.carta.n);
        vistas.add(t.carta.n);
        const hueco = document.createElement("div");
        hueco.className = "hueco";
        hueco.innerHTML = `
            <span class="hueco-titulo">${t.titulo}</span>
            <div class="hueco-carta"><div class="rafaga"></div></div>
            <div class="hueco-pie">
                <strong>${t.carta.nombre}</strong>
                <div class="etiquetas">
                    <span class="etiqueta" style="--c:${CC.RAREZAS[t.carta.rareza].color}">${CC.RAREZAS[t.carta.rareza].nombre}</span>
                    ${nueva ? '<span class="etiqueta nueva">Nueva</span>' : ""}
                </div>
            </div>`;
        const carta = CC.crearCarta(t.carta, { vario: t.vario, mini: esPequena(), interactiva: !esPequena() });
        carta.classList.add("boca-abajo");
        carta.setAttribute("aria-label", "Carta boca abajo: " + t.titulo);
        carta.addEventListener("click", () => {
            if (carta.classList.contains("boca-abajo")) revelar(hueco, carta, t);
            else ampliar(t);
        });
        carta.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                carta.click();
            }
        });
        hueco.querySelector(".hueco-carta").append(carta);
        hueco.dataset.indice = i;
        mesa.append(hueco);
    });
    mostrarPaso("revelar");
    pintarPendientes();
}

function revelar(hueco, carta, t) {
    carta.classList.remove("boca-abajo");
    carta.setAttribute("aria-label", `${t.carta.nombre}, ${CC.RAREZAS[t.carta.rareza].nombre}`);
    hueco.classList.add("revelado");

    const efecto = t.vario ? "vario" : ["epica", "legendaria"].includes(t.carta.rareza) ? t.carta.rareza : null;
    if (efecto) {
        setTimeout(() => {
            hueco.classList.add("efecto", "efecto-" + efecto);
            chispas(hueco.querySelector(".hueco-carta"), efecto);
            if (t.vario) {
                hueco.querySelector(".hueco-carta").insertAdjacentHTML("beforeend", '<span class="banda-vario">¡Variocolor!</span>');
                CC.aviso(`¡Increíble! Encontraste ${t.carta.nombre} Variocolor.`);
            } else if (efecto === "legendaria") {
                CC.aviso(`¡Hallazgo legendario: ${t.carta.nombre}!`);
            }
        }, 350);
    }

    if (mesa.querySelectorAll(".hueco.revelado").length === tirada.length) {
        document.getElementById("btn-revelar-todo").classList.add("oculto");
        document.getElementById("acciones-final").classList.remove("oculto");
    }
}

function chispas(contenedor, efecto) {
    const colores = {
        epica: ["#bb87ff", "#e3cfff"],
        legendaria: ["#f3c552", "#fff1bf", "#ffb347"],
        vario: ["#ff9ad5", "#ffe08a", "#9dffc1", "#8fd8ff", "#c7a2ff"]
    }[efecto];
    const cantidad = efecto === "vario" ? 36 : 20;
    for (let i = 0; i < cantidad; i++) {
        const s = document.createElement("span");
        s.className = "chispa";
        const angulo = (Math.PI * 2 * i) / cantidad + Math.random() * 0.3;
        const distancia = 90 + Math.random() * 120;
        s.style.setProperty("--dx", Math.cos(angulo) * distancia + "px");
        s.style.setProperty("--dy", Math.sin(angulo) * distancia + "px");
        s.style.setProperty("--color", colores[i % colores.length]);
        s.addEventListener("animationend", () => s.remove());
        contenedor.append(s);
    }
}

document.getElementById("btn-revelar-todo").addEventListener("click", () => {
    mesa.querySelectorAll(".hueco").forEach((hueco, i) => {
        const carta = hueco.querySelector(".carta");
        if (carta.classList.contains("boca-abajo")) setTimeout(() => revelar(hueco, carta, tirada[i]), i * 420);
    });
});

document.getElementById("btn-otro").addEventListener("click", () => {
    if (CC.estado.expedientes) prepararSello();
    else {
        mostrarPaso("eleccion");
        pintarPendientes();
    }
});

/* Lupa para ver una carta revelada en grande */
const lupa = document.getElementById("lupa");
function ampliar(t) {
    document.getElementById("lupa-carta").replaceChildren(CC.crearCarta(t.carta, { vario: t.vario }));
    lupa.showModal();
}
document.getElementById("lupa-cerrar").addEventListener("click", () => lupa.close());
lupa.addEventListener("click", (e) => {
    if (e.target === lupa) lupa.close();
});

/* --------------------------------------------------------------------------
   Inicio
   -------------------------------------------------------------------------- */
CC.luciernagas(document.querySelector(".fondo-expediente .particulas"), {
    cantidad: 26,
    colores: ["#f5dd96", "#39e6a0"],
    tamano: 0.8
});
pintarContenedores();
pintarPendientes();
aplicarColor();
