/* ==========================================================================
   Código compartido por todas las pantallas:
   íconos, estado guardado, barra superior, navegación, pantalla de carga,
   luciérnagas y avisos.
   ========================================================================== */

window.CC = window.CC || {};

/* --------------------------------------------------------------------------
   Íconos (sprite SVG inyectado una sola vez)
   -------------------------------------------------------------------------- */
CC.ICONOS = {
    atras: '<path d="M15 5l-7 7 7 7"/>',
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    mapa: '<path d="M9 4L3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4z"/><path d="M9 4v13.5M15 6.5V20"/>',
    cartas: '<rect x="3.5" y="6.5" width="10.5" height="14.5" rx="1.5" transform="rotate(-9 8.7 13.7)"/><rect x="10" y="3" width="10.5" height="14.5" rx="1.5" transform="rotate(8 15.2 10.2)"/>',
    expediente: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/><circle cx="15.5" cy="14" r="2.6"/><path d="M6.5 12h4.5M6.5 15.5h3"/>',
    duelo: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5L18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2"/>',
    perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    inicio: '<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z"/>',
    moneda: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9.2v5.6"/>',
    gema: '<path d="M6 3.5h12l4 5.5-10 12L2 9z"/><path d="M2 9h20M12 21L8.5 9 12 3.5 15.5 9z"/>',
    lupa: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    girar: '<path d="M3 12a9 9 0 0115.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 01-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    espada: '<path d="M19.5 3H21v1.5L10 15.5 8.5 14z"/><path d="M6 12l6 6M8 16l-4.5 4.5"/>',
    corazon: '<path d="M12 20.5s-8-5-8-10.8A4.4 4.4 0 0112 7a4.4 4.4 0 018 2.7c0 5.8-8 10.8-8 10.8z"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 018 0V11"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    centrar: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    destello: '<path d="M12 2.5l1.9 6 6.1 1.9-6.1 1.9-1.9 6-1.9-6L4 10.4l6.1-1.9z"/><path d="M19 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    ojo: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    huella: '<ellipse cx="5.5" cy="10.5" rx="1.9" ry="2.5"/><ellipse cx="9.5" cy="6" rx="1.9" ry="2.5"/><ellipse cx="14.5" cy="6" rx="1.9" ry="2.5"/><ellipse cx="18.5" cy="10.5" rx="1.9" ry="2.5"/><path d="M12 11c-3 0-6 3.8-6 6.8 0 1.9 1.4 3 3 3 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.6 0 3-1.1 3-3 0-3-3-6.8-6-6.8z"/>',
    ruta: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h7"/>',
    /* Emblemas de atributo */
    "e-abismo": '<path d="M2 16c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-.5M2 20c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-.5"/><path d="M11.5 12.5c-3 0-4.2-2.6-3.2-4.6S12.4 4.2 15 5.2s3 4.1 1 5.6-4 0-3.5-1.5 2-1 2-.2"/>',
    "e-sangre": '<path d="M12 2.5s6.5 7.3 6.5 12a6.5 6.5 0 01-13 0c0-4.7 6.5-12 6.5-12z"/><path d="M9.6 13.2l.9 3 .9-3M12.6 13.2l.9 3 .9-3"/>',
    "e-no-terrestres": '<ellipse cx="12" cy="11" rx="10" ry="3.2"/><path d="M7.4 9.3C8 6.6 9.8 5 12 5s4 1.6 4.6 4.3"/><path d="M8.5 15.5L6.5 21M15.5 15.5l2 5.5M12 15.5V21"/>',
    "e-antiguos": '<path d="M3 21h18l-2.5-4h-13zM5.5 17l2.3-4h8.4l2.3 4M7.8 13l2-4h4.4l2 4"/><circle cx="12" cy="4.5" r="1.8"/>',
    "e-bosque": '<path d="M12 2l5 7h-3l4 6h-3.5l3.5 5H6l3.5-5H6l4-6H7z"/><path d="M12 20v2.5"/>'
};

CC.icono = function (nombre, clase = "") {
    return `<svg class="icono ${clase}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${nombre}"/></svg>`;
};

(function inyectarSprite() {
    const simbolos = Object.entries(CC.ICONOS)
        .map(([id, d]) => `<symbol id="i-${id}" viewBox="0 0 24 24">${d}</symbol>`)
        .join("");
    const div = document.createElement("div");
    div.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${simbolos}</svg>`;
    document.body.prepend(div.firstChild);
})();

/* --------------------------------------------------------------------------
   Estado guardado (colección, monedas, expedientes)
   Se guarda solo en este navegador; si el almacenamiento no está
   disponible, el juego funciona igual con el estado inicial.
   -------------------------------------------------------------------------- */
const CLAVE_ESTADO = "cazador-criptidos-v1";

function estadoInicial() {
    // Mazo inicial: comunes del Abismo, dos habilidades, una épica y el Kraken
    const coleccion = {};
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 18].forEach((n) => {
        coleccion[n] = { copias: 1, vario: 0 };
    });
    return {
        nombre: "Cazador",
        nivel: 7,
        monedas: 1250,
        gemas: 40,
        expedientes: 3,
        coleccion
    };
}

CC.estado = (function cargar() {
    try {
        const crudo = localStorage.getItem(CLAVE_ESTADO);
        if (crudo) return Object.assign(estadoInicial(), JSON.parse(crudo));
    } catch (e) {
        /* almacenamiento bloqueado: seguimos con el estado inicial */
    }
    return estadoInicial();
})();

CC.guardar = function () {
    try {
        localStorage.setItem(CLAVE_ESTADO, JSON.stringify(CC.estado));
    } catch (e) {
        /* sin almacenamiento: el progreso dura solo esta sesión */
    }
};

CC.tieneCarta = (n) => Boolean(CC.estado.coleccion[n]);

CC.agregarCarta = function (n, vario = false) {
    const registro = CC.estado.coleccion[n] || { copias: 0, vario: 0 };
    registro.copias += 1;
    if (vario) registro.vario += 1;
    CC.estado.coleccion[n] = registro;
    CC.guardar();
};

CC.formatoNumero = (n) => n.toLocaleString("es");

/* --------------------------------------------------------------------------
   Barra superior + navegación inferior
   -------------------------------------------------------------------------- */
CC.montarInterfaz = function ({ titulo, subtitulo = "", atras = null, activo = "" }) {
    const barra = document.createElement("header");
    barra.className = "barra-superior";
    barra.innerHTML = `
        ${atras ? `<a class="btn btn-icono" href="${atras}" aria-label="Volver">${CC.icono("atras")}</a>` : ""}
        <div class="barra-titulo">
            <h1 class="titulo-oro">${titulo}</h1>
            ${subtitulo ? `<small>${subtitulo}</small>` : ""}
        </div>
        <div class="barra-recursos">
            <span class="chip moneda" title="Monedas">${CC.icono("moneda")}<span data-recurso="monedas">${CC.formatoNumero(CC.estado.monedas)}</span></span>
            <span class="chip gema" title="Gemas">${CC.icono("gema")}<span data-recurso="gemas">${CC.formatoNumero(CC.estado.gemas)}</span></span>
        </div>
        <div class="avatar" title="${CC.estado.nombre} · Nivel ${CC.estado.nivel}">${CC.icono("huella", "relleno")}</div>
    `;
    document.body.prepend(barra);

    const items = [
        { id: "mapa", href: "mapa.html", icono: "mapa", texto: "Mapa" },
        { id: "coleccion", href: "coleccion.html", icono: "cartas", texto: "Colección" },
        { id: "duelo", href: "#duelo", icono: "duelo", texto: "Duelo", central: true },
        { id: "expediente", href: "expediente.html", icono: "expediente", texto: "Expedientes", insignia: CC.estado.expedientes },
        { id: "inicio", href: "index.html", icono: "inicio", texto: "Inicio" }
    ];
    const nav = document.createElement("nav");
    nav.className = "nav-inferior";
    nav.setAttribute("aria-label", "Navegación principal");
    nav.innerHTML = items
        .map((it) => {
            const clases = ["nav-item", it.id === activo ? "activo" : "", it.central ? "central" : ""].join(" ");
            const icono = it.central ? `<span class="burbuja">${CC.icono(it.icono)}</span>` : CC.icono(it.icono);
            const insignia = it.insignia ? `<span class="insignia" data-insignia="${it.id}">${it.insignia}</span>` : "";
            return `<a class="${clases}" href="${it.href}" ${it.id === activo ? 'aria-current="page"' : ""}>${icono}${it.texto}${insignia}</a>`;
        })
        .join("");
    document.body.append(nav);

    nav.querySelector('[href="#duelo"]').addEventListener("click", (e) => {
        e.preventDefault();
        CC.aviso("El modo Duelo PvP llegará pronto. Prepara tu mazo de 20 cartas.");
    });
};

CC.actualizarRecursos = function () {
    document.querySelectorAll("[data-recurso]").forEach((el) => {
        el.textContent = CC.formatoNumero(CC.estado[el.dataset.recurso]);
    });
    document.querySelectorAll('[data-insignia="expediente"]').forEach((el) => {
        el.textContent = CC.estado.expedientes;
        el.classList.toggle("oculto", !CC.estado.expedientes);
    });
};

/* --------------------------------------------------------------------------
   Pantalla de carga entre escenas
   -------------------------------------------------------------------------- */
const FONDOS_CARGA = ["F1", "F2", "F3", "F4"];
const CONSEJOS = [
    "El Abismo tiene ventaja sobre la Sangre: el agua apaga la sed.",
    "La Sangre domina al Bosque: la depredación consume la naturaleza.",
    "El Bosque interfiere con la tecnología No Terrestre.",
    "La ciencia No Terrestre desmitifica a los dioses Antiguos.",
    "Los Antiguos dominan las profundidades del Abismo.",
    "Con ventaja de atributo, un monstruo gana +2 de Daño en ese combate.",
    "Las Míticas exigen preparación: revisa tu cementerio antes de invocarlas.",
    "Solo 1 de cada 100 Presas Principales aparece en versión Variocolor.",
    "Cada duelo empieza con 25 PS y 3 ranuras de monstruo por jugador.",
    "Un mazo tiene 20 cartas: hasta 3 copias de una común y 1 de cada legendaria o mítica."
];

CC.navegar = function (url) {
    let capa = document.querySelector(".carga");
    if (!capa) {
        const fondo = FONDOS_CARGA[Math.floor(Math.random() * FONDOS_CARGA.length)];
        const consejo = CONSEJOS[Math.floor(Math.random() * CONSEJOS.length)];
        capa = document.createElement("div");
        capa.className = "carga";
        capa.setAttribute("role", "status");
        capa.innerHTML = `
            <div class="carga-fondo" style="background-image:url(assets/carga/${fondo}.jpg)"></div>
            <div class="carga-contenido">
                <img class="carga-logo" src="assets/logo.png" alt="Cazador de Críptidos">
                <div class="carga-ilustracion" style="background-image:url(assets/carga/${fondo}.jpg)"></div>
                <div class="carga-barra"><span></span></div>
                <p class="carga-consejo texto-lore"><b>DIARIO DEL CRIPTOZOÓLOGO</b>${consejo}</p>
            </div>`;
        document.body.append(capa);
    }
    requestAnimationFrame(() => capa.classList.add("visible"));
    setTimeout(() => (window.location.href = url), 1100);
};

// Todos los enlaces internos entre pantallas pasan por la pantalla de carga
document.addEventListener("click", (e) => {
    const enlace = e.target.closest("a[href]");
    if (!enlace || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = enlace.getAttribute("href");
    if (!/^[\w-]+\.html(\?.*)?$/.test(href)) return;
    e.preventDefault();
    CC.navegar(href);
});

// Cortinilla al entrar a cualquier pantalla
(function () {
    const cortina = document.createElement("div");
    cortina.className = "cortina-entrada";
    document.body.append(cortina);
    cortina.addEventListener("animationend", () => cortina.remove());
})();

// Si se vuelve con el botón "atrás" del navegador, quitar la capa de carga
window.addEventListener("pageshow", (e) => {
    if (e.persisted) document.querySelector(".carga")?.classList.remove("visible");
});

/* --------------------------------------------------------------------------
   Luciérnagas / esporas en un <canvas>
   -------------------------------------------------------------------------- */
CC.luciernagas = function (canvas, { cantidad = 40, colores = ["#39e6a0", "#f5dd96"], tamano = 1 } = {}) {
    const ctx = canvas.getContext("2d");
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ancho = 0;
    let alto = 0;
    let particulas = [];

    // Pre-dibujar un destello por color (mucho más rápido que gradientes por cuadro)
    const sprites = colores.map((color) => {
        const s = document.createElement("canvas");
        s.width = s.height = 64;
        const c = s.getContext("2d");
        const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.12, color);
        g.addColorStop(0.4, color + "55");
        g.addColorStop(1, color + "00");
        c.fillStyle = g;
        c.fillRect(0, 0, 64, 64);
        return s;
    });

    function redimensionar() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ancho = canvas.clientWidth;
        alto = canvas.clientHeight;
        canvas.width = ancho * dpr;
        canvas.height = alto * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        particulas = Array.from({ length: cantidad }, () => ({
            x: Math.random() * ancho,
            y: Math.random() * alto,
            vx: (Math.random() - 0.5) * 0.25,
            vy: -0.05 - Math.random() * 0.2,
            r: (6 + Math.random() * 14) * tamano,
            fase: Math.random() * Math.PI * 2,
            vel: 0.01 + Math.random() * 0.025,
            sprite: sprites[Math.floor(Math.random() * sprites.length)]
        }));
    }

    function cuadro() {
        ctx.clearRect(0, 0, ancho, alto);
        ctx.globalCompositeOperation = "lighter";
        for (const p of particulas) {
            p.fase += p.vel;
            p.vx += (Math.random() - 0.5) * 0.02;
            p.vx = Math.max(-0.4, Math.min(0.4, p.vx));
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -20) p.y = alto + 20;
            if (p.x < -20) p.x = ancho + 20;
            if (p.x > ancho + 20) p.x = -20;
            ctx.globalAlpha = 0.25 + 0.75 * Math.max(0, Math.sin(p.fase));
            ctx.drawImage(p.sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
        ctx.globalAlpha = 1;
        if (!quieto) requestAnimationFrame(cuadro);
    }

    redimensionar();
    new ResizeObserver(redimensionar).observe(canvas);
    cuadro();
};

/* --------------------------------------------------------------------------
   Aviso emergente
   -------------------------------------------------------------------------- */
CC.aviso = function (texto) {
    let el = document.querySelector(".aviso");
    if (!el) {
        el = document.createElement("div");
        el.className = "aviso";
        el.setAttribute("role", "status");
        document.body.append(el);
    }
    el.textContent = texto;
    el.classList.add("visible");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("visible"), 2800);
};

CC.parametro = (nombre) => new URLSearchParams(window.location.search).get(nombre);
