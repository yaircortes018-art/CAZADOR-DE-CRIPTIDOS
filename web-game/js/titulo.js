/* ==========================================================================
   Pantalla de título: genera el bosque, la niebla y las luciérnagas
   ========================================================================== */

(function () {
    // Generador pseudoaleatorio con semilla: el bosque sale igual siempre
    function azar(semilla) {
        return function () {
            semilla = (semilla * 16807) % 2147483647;
            return (semilla - 1) / 2147483646;
        };
    }

    function pino(x, base, alto, ancho) {
        // Pino estilizado: tres pisos de triángulos sobre un tronco corto
        const pisos = 4;
        let d = "";
        for (let i = 0; i < pisos; i++) {
            const t = i / pisos;
            const yTop = base - alto + alto * t * 0.75;
            const yBase = yTop + alto * 0.42;
            const a = ancho * (0.45 + t * 0.55);
            d += `M${x} ${yTop.toFixed(1)}L${(x + a / 2).toFixed(1)} ${yBase.toFixed(1)}L${(x - a / 2).toFixed(1)} ${yBase.toFixed(1)}Z`;
        }
        d += `M${x - ancho * 0.06} ${base - alto * 0.1}h${ancho * 0.12}V${base + 4}h${-ancho * 0.12}Z`;
        return d;
    }

    function bosque(svg, { semilla, cantidad, base, altoMin, altoMax, dejarCentro = 0 }) {
        const r = azar(semilla);
        let d = "";
        for (let i = 0; i < cantidad; i++) {
            const x = (i / cantidad) * 1700 - 50 + r() * 40;
            // Dejar un claro al centro para que se vea el logo y el haz
            const distCentro = Math.abs(x - 800) / 800;
            if (distCentro < dejarCentro && r() > distCentro / dejarCentro) continue;
            const alto = altoMin + r() * (altoMax - altoMin) * (0.6 + distCentro * 0.6);
            d += pino(x, base + r() * 20, alto, alto * (0.38 + r() * 0.12));
        }
        svg.innerHTML = `<path d="${d}"/><rect x="-50" y="${base + 10}" width="1700" height="200"/>`;
    }

    function montanas(svg) {
        const r = azar(7);
        let d = "M-50 600L-50 380";
        for (let x = -50; x <= 1650; x += 80) {
            const y = 300 + Math.sin(x / 210) * 70 + r() * 60;
            d += `L${x} ${y.toFixed(0)}`;
        }
        d += "L1650 600Z";
        svg.innerHTML = `<path d="${d}"/>`;
    }

    montanas(document.querySelector(".capa-montanas"));
    bosque(document.querySelector(".capa-pinos-lejos"), { semilla: 11, cantidad: 70, base: 470, altoMin: 90, altoMax: 190, dejarCentro: 0.25 });
    bosque(document.querySelector(".capa-pinos-cerca"), { semilla: 23, cantidad: 26, base: 580, altoMin: 160, altoMax: 420, dejarCentro: 0.55 });

    CC.luciernagas(document.querySelector(".escena .particulas"), {
        cantidad: window.innerWidth < 700 ? 28 : 55,
        colores: ["#39e6a0", "#9dffcf", "#f5dd96"]
    });

    // Paralaje suave con el puntero (solo con mouse)
    const capas = [...document.querySelectorAll(".capa[data-profundidad]")];
    window.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const dx = e.clientX / window.innerWidth - 0.5;
        const dy = e.clientY / window.innerHeight - 0.5;
        for (const capa of capas) {
            const p = Number(capa.dataset.profundidad);
            capa.style.setProperty("--px", (-dx * p).toFixed(1) + "px");
            capa.style.setProperty("--py", (-dy * p * 0.4).toFixed(1) + "px");
        }
    });

    // Cartas destacadas a los lados
    document.querySelectorAll(".destacada").forEach((hueco) => {
        const carta = CC.cartaPorNumero(hueco.dataset.carta);
        const el = CC.crearCarta(carta, { vario: hueco.dataset.vario === "1" });
        el.addEventListener("click", () => CC.navegar(`coleccion.html?carta=${carta.n}`));
        hueco.append(el);
    });
})();
