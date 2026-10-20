/* ==========================================================================
   Datos de Tierra Críptida
   Fuente: REGLAS Y LOGICA/tierra_criptida_design_doc.pdf
   Para agregar arte a una carta, pon la imagen en assets/cartas/ y
   registra su nombre (sin .jpg) en ARTE_CARTAS.
   ========================================================================== */

window.CC = window.CC || {};

CC.MAZOS = {
    abismo: {
        id: "abismo",
        nombre: "Criaturas del Abismo",
        corto: "Abismo",
        color: "#2fb6e8",
        estilo: "Control, defensa y desgaste",
        contenedor: "Cápsula de Recuperación",
        zona: "lago",
        ventaja: "sangre",
        rango: [1, 20]
    },
    sangre: {
        id: "sangre",
        nombre: "Los Hijos de la Sangre",
        corto: "Sangre",
        color: "#e3434f",
        estilo: "Agresión rápida, robo de vida y cementerio",
        contenedor: "Relicario de Sangre",
        zona: "cripta",
        ventaja: "bosque",
        rango: [21, 40]
    },
    "no-terrestres": {
        id: "no-terrestres",
        nombre: "No Terrestres",
        corto: "No Terrestres",
        color: "#a97dff",
        estilo: "Disrupción, control de mano y de campo",
        contenedor: "Expediente Clasificado",
        zona: "abduccion",
        ventaja: "antiguos",
        rango: [41, 60]
    },
    antiguos: {
        id: "antiguos",
        nombre: "Los Antiguos",
        corto: "Antiguos",
        color: "#f2933f",
        estilo: "Versatilidad, control y sinergia de invocación",
        contenedor: "Ofrenda Ancestral",
        zona: "ruinas",
        ventaja: "abismo",
        rango: [61, 80]
    },
    bosque: {
        id: "bosque",
        nombre: "Criaturas del Bosque",
        corto: "Bosque",
        color: "#79cc4b",
        estilo: "Resistencia, evasión y castigo",
        contenedor: "Caja de Evidencias",
        zona: "bosque",
        ventaja: "no-terrestres",
        rango: [81, 100]
    }
};

CC.RAREZAS = {
    comun: { id: "comun", nombre: "Común", orden: 1, color: "#a3ada6" },
    rara: { id: "rara", nombre: "Rara", orden: 2, color: "#63bdf2" },
    epica: { id: "epica", nombre: "Épica", orden: 3, color: "#bb87ff" },
    legendaria: { id: "legendaria", nombre: "Legendaria", orden: 4, color: "#f3c552" },
    mitica: { id: "mitica", nombre: "Mítica", orden: 5, color: "#ff5f4b" }
};

/* Ilustraciones disponibles (assets/cartas/<nombre>.jpg) */
CC.ARTE_CARTAS = {
    2: "002-pez-linterna",
    10: "010-gran-serpiente-marina",
    12: "012-vortice-abisal",
    14: "014-ecos-de-las-profundidades",
    17: "017-ningen",
    18: "018-kraken",
    19: "019-the-bloop",
    20: "020-leviatan",
    25: "025-el-ghoul",
    27: "027-carmilla",
    38: "038-chupacabras",
    41: "041-ufo",
    42: "042-flatwoods",
    43: "043-pascagoula",
    48: "048-rayo-tractor",
    49: "049-foto-borrosa",
    50: "050-nave-nodriza",
    52: "052-agujero-de-gusano",
    53: "053-senales",
    55: "055-los-grises",
    58: "058-arturianos",
    59: "059-reptilianos",
    60: "060-gran-anunnaki",
    70: "070-cernunnos",
    80: "080-nefilim",
    81: "081-el-yeren",
    82: "082-hombre-del-saco",
    84: "084-el-bunyip",
    86: "086-el-wendigo",
    87: "087-brujas-de-cachiche",
    94: "094-montes-apalaches",
    96: "096-la-llorona",
    98: "098-nessi",
    99: "099-mapinguari",
    100: "100-sasquatch"
};

/* Arte especial para la versión Variocolor (si no hay, se usa el normal con filtro) */
CC.ARTE_VARIOCOLOR = {
    18: "018-kraken-variocolor"
};

(function () {
    const cartas = [];

    function mazoDe(n) {
        for (const id in CC.MAZOS) {
            const [a, b] = CC.MAZOS[id].rango;
            if (n >= a && n <= b) return id;
        }
        return null;
    }

    // Monstruo: m(número, nombre, rareza, daño, ps, [[habilidad, texto, rol], ...])
    function m(n, nombre, rareza, dano, ps, habilidades) {
        cartas.push({
            n, nombre, rareza, dano, ps,
            tipo: "monstruo",
            mazo: mazoDe(n),
            habilidades: habilidades.map(([nombre, texto, rol]) => ({ nombre, texto, rol }))
        });
    }

    // Habilidad de apoyo (todas son Raras): h(número, nombre, texto, rol)
    function h(n, nombre, texto, rol) {
        cartas.push({
            n, nombre,
            rareza: "rara",
            tipo: "habilidad",
            mazo: mazoDe(n),
            habilidades: [{ nombre: "Efecto", texto, rol }]
        });
    }

    /* ---------------- Mazo 1: Criaturas del Abismo ---------------- */
    m(1, "Gusano de Fosa", "comun", 3, 2, [["Excavar Profundo", "Al ser invocado, mira las 3 primeras cartas de tu mazo. Pon una en tu mano y el resto en el fondo en cualquier orden.", "Búsqueda y control de mazo"]]);
    m(2, "Pez Linterna", "comun", 3, 2, [["Luz Engañosa", "Al ser invocado, el oponente revela su mano.", "Información y disrupción"]]);
    m(3, "Cangrejo Gigante", "comun", 3, 4, [["Caparazón Reforzado", "Reduce en 1 todo el daño recibido por tus monstruos adyacentes.", "Protección de área"]]);
    m(4, "Sirena del Caribe", "comun", 3, 3, [["Canto Hipnótico", "Al ser invocado, un monstruo enemigo objetivo no puede atacar ni activar habilidades este turno.", "Control de tempo"]]);
    m(5, "Anguila Eléctrica", "comun", 3, 3, [["Descarga Estática", "Al atacar, inflige 1 daño adicional al monstruo bloqueador.", "Daño focalizado"]]);
    m(6, "Cocodrilomorfo", "comun", 3, 3, [["Mandíbula Férrea", "Cuando destruye un monstruo enemigo en combate, el oponente descarta una carta.", "Desgaste de mano"]]);
    m(7, "El Mohán", "comun", 3, 4, [["Espejismo Acuático", "Cuando es atacado, el atacante debe elegir otro de tus monstruos como nuevo objetivo, si es posible.", "Redirección de ataque"]]);
    m(8, "Piraña Abisal", "comun", 3, 2, [["Frenesí de Sangre", "Gana +1 de Daño por cada monstruo enemigo dañado en el campo.", "Sinergia con daño de área"]]);
    m(9, "Gran A'tuin", "comun", 3, 5, [["Caparazón Cósmico", "Al ser atacada, si sobrevive, robas una carta.", "Sustento y defensa"]]);
    m(10, "Gran Serpiente Marina", "comun", 3, 4, [["Barrera Oceánica", "Tus otros monstruos con 3 o menos de PS no pueden ser objetivo de ataques directos.", "Protección de monstruos pequeños"]]);
    h(11, "Corriente Subterránea", "Devuelve un monstruo enemigo con 3 o menos de PS a la mano de su dueño.", "Control de campo y tempo");
    h(12, "Vórtice Abisal", "Sacrifica uno de tus monstruos comunes. Destruye un monstruo enemigo con 4 o menos de PS.", "Remoción selectiva");
    h(13, "Marea Creciente", "Todos tus monstruos ganan +1/+1 hasta el final del turno.", "Mejora temporal ofensiva");
    h(14, "Ecos de las Profundidades", "Si tienes 3 monstruos en el campo, roba 2 cartas.", "Robo por presencia en campo");
    m(15, "Hombre Caimán", "epica", 7, 8, [["Cazador de Orilla", "Ignora defensores al atacar. Al destruir un monstruo enemigo, el oponente descarta 2 cartas.", "Agresión y desgaste de mano"]]);
    m(16, "Megalodón Ancestral", "epica", 8, 8, [["Depredador Alfa", "Al ser invocado, destruye un monstruo enemigo objetivo.", "Remoción poderosa"]]);
    m(17, "Ningen", "epica", 7, 7, [["Grito del Abismo", "Al ser invocado, inflige 2 de daño a todos los monstruos enemigos. Si alguno es destruido así, robas una carta.", "Control de campo y valor"]]);
    m(18, "Kraken", "legendaria", 9, 10, [
        ["Tentáculos Implacables", "Al atacar, puedes inmovilizar hasta dos monstruos enemigos por un turno.", "Control de campo y agresión"],
        ["Profundidades Inescrutables", "Si este monstruo es destruido, el oponente descarta 2 cartas al azar.", "Castigo por remoción"]
    ]);
    m(19, "The Bloop", "legendaria", 9, 10, [
        ["Pulso Abisal", "Al ser invocado, inmoviliza a todos los monstruos enemigos por un turno.", "Control de campo masivo"],
        ["Presencia Cósmica", "Al comienzo de tu turno, el oponente descarta una carta.", "Desgaste constante"]
    ]);
    m(20, "Leviatán", "mitica", 12, 20, [
        ["Despertar del Titán", "Solo puedes invocarlo si tienes 5 o más cartas en tu cementerio.", "Condición de invocación"],
        ["Cataclismo Submarino", "Al ser invocado, destruye todos los monstruos con 5 o menos de PS. Luego, cada jugador roba 3 cartas.", "Reinicio parcial"]
    ]);

    /* ---------------- Mazo 2: Los Hijos de la Sangre ---------------- */
    m(21, "El Ahool", "comun", 3, 2, [["Vuelo Nocturno", "Ignora a los defensores. Al atacar, si no es bloqueado, el oponente descarta una carta.", "Agresión con desgaste"]]);
    m(22, "Las Empusas", "comun", 3, 3, [["Seducción Mortal", "Al ser invocadas, un monstruo enemigo objetivo no puede bloquear este turno.", "Control de bloqueo"]]);
    m(23, "Siervo de la Cripta", "comun", 3, 4, [["Legión de la Noche", "Gana +1 de Daño por cada otro Siervo o Vampiro que controles.", "Sinergia de tipo"]]);
    m(24, "Hellhound", "comun", 3, 3, [["Furia Infernal", "Al ser destruido, inflige 2 de daño a un monstruo enemigo objetivo.", "Remoción al morir"]]);
    m(25, "El Ghoul", "comun", 3, 5, [["Festín Macabro", "Al destruir un monstruo enemigo en combate, cura 2 PS a tu vida.", "Sustento"]]);
    m(26, "La Vampireza", "comun", 3, 3, [["Mordisco Veloz", "Ignora habilidades defensivas al atacar. Si inflige daño al oponente, le roba 1 PS.", "Agresión con robo de vida"]]);
    m(27, "Carmilla", "comun", 3, 2, [["Encanto Oscuro", "Al ser invocada, un monstruo enemigo objetivo no puede atacar este turno.", "Control de ataque"]]);
    m(28, "El Nosferatu", "comun", 3, 4, [["Cazador de Sombras", "Solo puede ser bloqueado por monstruos Épicos o Legendarios.", "Evasión"]]);
    m(29, "Súcubo", "comun", 3, 3, [["Drenaje Vital", "Al atacar, si inflige daño, cura 2 PS a tu vida.", "Sustento"]]);
    m(30, "Caín", "comun", 3, 5, [["Marca del Primer Asesino", "Gana +2 de Daño si tienes 3 o más monstruos en tu cementerio.", "Sinergia de cementerio"]]);
    h(31, "Ritual de la Luna Roja", "Tus monstruos con Drenaje o Robo de Vida recuperan 1 PS adicional este turno.", "Mejora de sustento");
    h(32, "Niebla de Sangre", "Tus monstruos con Vuelo o Acechar ganan +1 de Daño y no pueden ser objetivo de habilidades enemigas este turno.", "Ofensiva y protección");
    h(33, "Pacto Ancestral", "Sacrifica un monstruo común. Luego, invoca un monstruo común o raro de tu cementerio.", "Recuperación de campo");
    h(34, "Frenesí de Sangre", "Todos tus monstruos ganan +2 de Daño hasta el final del turno.", "Mejora general");
    m(35, "Mothman", "epica", 7, 8, [["Presagio Oscuro", "Al ser invocado, el oponente descarta una carta al azar. Si es un monstruo, inflige 2 de daño a un monstruo enemigo.", "Valor adicional"]]);
    m(36, "El Empalador", "epica", 8, 8, [["Marca del Cazador", "Si sobrevive a un combate, el oponente pierde 2 PS al final de su próximo turno.", "Daño sostenido"]]);
    m(37, "Jiangshi", "epica", 7, 7, [["Salto Espectral", "Ignora a los defensores. Al infligir daño al oponente, robas 1 carta.", "Agresión con robo de cartas"]]);
    m(38, "El Chupacabras", "legendaria", 9, 10, [
        ["Sed Insaciable", "Al atacar, si inflige daño, roba 3 PS de vida al oponente.", "Robo de vida potente"],
        ["Aura de Terror", "Los monstruos enemigos adyacentes tienen -1 de Daño.", "Control de campo"]
    ]);
    m(39, "Camazotz", "legendaria", 10, 10, [
        ["Eclipse de Sangre", "Todos tus monstruos ganan +1 de Daño y +1 de PS.", "Mejora de campo"],
        ["Ofrenda Oscura", "Si es destruido, puedes invocar un monstruo común o raro de tu cementerio.", "Recuperación de valor"]
    ]);
    m(40, "Lilith, Estrella de la Mañana", "mitica", 12, 20, [
        ["Reinado de Sangre", "Solo puedes invocarla si tienes 5 o más monstruos en tu cementerio.", "Condición de invocación"],
        ["Despertar de la Matriarca", "Al ser invocada, destruye hasta 3 monstruos enemigos comunes o raros. Luego, invoca un común de tu cementerio.", "Remoción masiva"]
    ]);

    /* ---------------- Mazo 3: No Terrestres ---------------- */
    m(41, "U.F.O.", "comun", 3, 3, [["Sigilo Electromagnético", "No puede ser objetivo de ataques directos mientras tengas otro monstruo en el campo.", "Supervivencia"]]);
    m(42, "Monstruo de Flatwoods", "comun", 3, 3, [["Aura de Pánico", "Al ser invocado, el oponente descarta una carta al azar.", "Disrupción de mano"]]);
    m(43, "Pascagoula", "comun", 3, 3, [["Abducción Temporal", "Al ser invocado, devuelve un monstruo enemigo con 3 o menos de PS a la mano de su dueño.", "Control de tempo"]]);
    m(44, "Betty y Barney", "comun", 3, 3, [["Implante Mental", "Al atacar, el bloqueador pierde todas sus habilidades hasta el final del turno.", "Control de habilidades"]]);
    m(45, "Círculos en los Campos", "comun", 1, 4, [["Geometría Sagrada", "Al comienzo de tu turno, cura 1 PS a todos tus monstruos.", "Sustento de campo"]]);
    m(46, "Piloto de Origen Desconocido", "comun", 3, 2, [["Rayo Desorientador", "Al atacar, el bloqueador no puede usar su habilidad este turno.", "Control defensivo"]]);
    m(47, "Semilla Espacial", "comun", 2, 2, [["Progenie Cósmica", "Al ser destruida, invoca dos fichas de Drone (1/1) con Vuelo.", "Generación de presencia"]]);
    m(48, "Rayo Tractor", "comun", 2, 3, [["Campo de Fuerza", "Tus monstruos Legendarios no pueden ser objetivo de habilidades enemigas.", "Protección clave"]]);
    m(49, "Foto Borrosa", "comun", 3, 2, [["Camuflaje Óptico", "No puede ser objetivo de habilidades enemigas.", "Protección"]]);
    m(50, "Nave Nodriza", "comun", 3, 3, [["Despliegue Táctico", "Al ser invocada, busca un monstruo común de tu mazo y ponlo en el campo. Baraja tu mazo.", "Consistencia"]]);
    h(51, "Círculos de Energía", "Todos tus monstruos comunes ganan +1 de Daño y +1 de PS hasta el final del turno.", "Mejora para comunes");
    h(52, "Agujero de Gusano", "Devuelve un monstruo de tu cementerio a tu mano.", "Recuperación de recursos");
    h(53, "Señales", "Cuando el oponente descarte una carta, descarta una adicional.", "Potencia la disrupción");
    h(54, "Protocolo de Invasión", "Tus monstruos Épicos y Legendarios ganan Sigilo este turno.", "Protección clave");
    m(55, "Los Grises", "epica", 7, 7, [["Mente Colmena", "Al ser invocados, busca hasta dos monstruos comunes de tu mazo y ponlos en el campo. Baraja tu mazo.", "Presencia masiva"]]);
    m(56, "Insectoides", "epica", 6, 8, [["Parálisis Neural", "Al ser invocados, inmoviliza hasta dos monstruos enemigos por un turno.", "Control de campo"]]);
    m(57, "Casiopeos", "epica", 5, 5, [["Implosión Gravitacional", "Al ser invocados, destruye el monstruo enemigo con más PS.", "Remoción potente"]]);
    m(58, "Arturianos", "legendaria", 9, 10, [
        ["Manipulación Temporal", "Al ser invocados, elige un monstruo de tu cementerio y devuélvelo a tu mano.", "Recuperación de valor"],
        ["Paradoja Existencial", "Si son destruidos, ambos jugadores descartan su mano y roban 3 cartas.", "Reinicio de mano"]
    ]);
    m(59, "Reptilianos", "legendaria", 9, 10, [
        ["Metamorfosis Oculta", "Es inmune a todo daño durante el turno del oponente.", "Defensa fuerte"],
        ["Conspiración", "Al comienzo de tu turno, si el oponente tiene más cartas en mano que tú, robas una.", "Robo condicional"]
    ]);
    m(60, "El Gran Anunnaki", "mitica", 12, 20, [
        ["Despertar del Arquitecto", "Solo puedes invocarlo si tienes 3 o más No Terrestres en tu cementerio.", "Condición de invocación"],
        ["Reconfiguración Planetaria", "Al ser invocado, destruye todos los monstruos en el campo. Luego, cada jugador roba 2 cartas.", "Reinicio de campo"]
    ]);

    /* ---------------- Mazo 4: Los Antiguos ---------------- */
    m(61, "Bochica", "comun", 3, 3, [["Sabiduría Ancestral", "Al ser invocado, robas una carta.", "Valor de robo"]]);
    m(62, "Sucellus", "comun", 3, 3, [["Golpe Terrestre", "Al atacar, inflige 1 daño a un monstruo enemigo adyacente al bloqueador.", "Daño de área"]]);
    m(63, "Huitzilopochtli", "comun", 3, 3, [["Furia Solar", "Gana +1 de Daño por cada otro Guerrero o Deidad que controles.", "Sinergia de tipo"]]);
    m(64, "Epona", "comun", 3, 3, [["Escudo de la Naturaleza", "Reduce en 1 todo el daño recibido por este monstruo.", "Defensa personal"]]);
    m(65, "Chía", "comun", 3, 3, [["Bendición Lunar", "Al ser invocada, cura 2 PS a tu vida.", "Sustento"]]);
    m(66, "Lug", "comun", 3, 3, [["Maestro de Oficios", "Al atacar, el bloqueador pierde todas sus habilidades hasta el final del turno.", "Control de habilidades"]]);
    m(67, "Tláloc", "comun", 3, 3, [["Tormenta Inminente", "Al ser invocado, inmoviliza un monstruo enemigo objetivo por un turno.", "Control de tempo"]]);
    m(68, "Belenus", "comun", 3, 3, [["Resplandor Divino", "Gana +2 de PS si está adyacente a otro monstruo.", "Posicionamiento"]]);
    m(69, "Bachué", "comun", 3, 3, [["Madre Primordial", "Al ser destruida, invoca dos fichas de Hijo (1/1) que ganan +1 de Daño por cada Hijo en campo.", "Generación de valor"]]);
    m(70, "Cernunnos", "comun", 3, 3, [["Guardián del Bosque", "No puede ser objetivo de habilidades enemigas.", "Protección"]]);
    h(71, "Oro de Guatavita", "Tus monstruos Muisca o Deidad ganan +2 de PS hasta el final del turno.", "Mejora defensiva");
    h(72, "Druidismo Galo", "Tus monstruos Galo o Naturaleza ganan +2 de Daño hasta el final del turno.", "Mejora ofensiva");
    h(73, "Sacrificio del Templo", "Sacrifica un monstruo común. Luego, invoca un monstruo común o raro de tu cementerio.", "Recuperación de campo");
    h(74, "Conexión Telúrica", "Tus monstruos Épicos y Legendarios no pueden ser objetivo de habilidades enemigas este turno.", "Protección clave");
    m(75, "Tezcatlipoca", "epica", 7, 8, [["Espejo Humeante", "Al ser invocado, destruye el monstruo enemigo con más Daño.", "Remoción potente"]]);
    m(76, "Taranis", "epica", 6, 8, [["Furia del Cielo", "Al ser invocado, inflige 2 de daño a todos los monstruos enemigos.", "Control de campo"]]);
    m(77, "Nemeton", "epica", 8, 7, [["Santuario Prohibido", "Ignora a los defensores. Al infligir daño al oponente, robas una carta.", "Agresión con robo"]]);
    m(78, "Quetzalcóatl", "legendaria", 9, 10, [
        ["Aliento del Cielo", "Al ser invocado, inmoviliza a todos los monstruos enemigos por un turno.", "Control de campo masivo"],
        ["Renacimiento Emplumado", "Si es destruido, devuelve un monstruo común o raro de tu cementerio a tu mano.", "Recuperación de valor"]
    ]);
    m(79, "Esus", "legendaria", 9, 10, [
        ["Hacha del Bosque", "Al ser invocado, todos los monstruos enemigos pierden 2 PS.", "Daño de área"],
        ["Vínculo con la Tierra", "Si es destruido, cura 3 PS a tu vida.", "Sustento"]
    ]);
    m(80, "Nefilim", "mitica", 12, 20, [
        ["Legado de los Vigilantes", "Solo puedes invocarlo si tienes 3 o más Deidades o Guerreros en tu cementerio.", "Condición de invocación"],
        ["Colapso Celestial", "Al ser invocado, destruye todos los monstruos en el campo. Luego, cada jugador roba 2 cartas.", "Reinicio de campo"]
    ]);

    /* ---------------- Mazo 5: Criaturas del Bosque ---------------- */
    m(81, "El Yeren", "comun", 3, 3, [["Camuflaje Natural", "No puede ser objetivo de ataques directos mientras tengas otro monstruo Bosque en el campo.", "Supervivencia y sinergia"]]);
    m(82, "El Hombre del Saco", "comun", 3, 3, [["Pesadilla Errante", "Al ser invocado, el oponente descarta una carta al azar.", "Disrupción de mano"]]);
    m(83, "El Estoa", "comun", 3, 3, [["Piel de Piedra", "Reduce en 1 todo el daño recibido por este monstruo.", "Defensa personal"]]);
    m(84, "El Bunyip", "comun", 3, 3, [["Cazador de Almas", "Gana +1 de Daño por cada monstruo en el cementerio del oponente.", "Sinergia de cementerio"]]);
    m(85, "La Pata Sola", "comun", 3, 3, [["Castigo del Bosque", "Gana +2 de Daño al atacar a un monstruo Épico o Legendario.", "Contra grandes amenazas"]]);
    m(86, "El Wendigo", "comun", 3, 3, [["Apetito Insaciable", "Al destruir un monstruo enemigo en combate, cura 2 PS a tu vida.", "Sustento"]]);
    m(87, "Las Brujas de Cachiche", "comun", 3, 3, [["Maldición del Desierto", "Al ser invocadas, un monstruo enemigo objetivo pierde todas sus habilidades hasta el final del turno.", "Control de habilidades"]]);
    m(88, "El Flautista de Hamelín", "comun", 3, 3, [["Melodía Encantadora", "Al ser invocado, mueve un monstruo enemigo a una posición adyacente vacía.", "Manipulación posicional"]]);
    m(89, "Zoya, la Chica Petrificada", "comun", 3, 4, [["Piel de Roca", "Reduce en 2 todo el daño recibido por este monstruo.", "Defensa robusta"]]);
    m(90, "El Sombrerón", "comun", 3, 3, [["Velo de la Noche", "Al atacar, el bloqueador pierde 2 PS hasta el final del turno.", "Debilitamiento defensivo"]]);
    h(91, "Rosario", "Tus monstruos Espíritu o Religioso ganan +2 de PS hasta el final del turno.", "Mejora defensiva");
    h(92, "La Casa Embrujada", "Tus monstruos Críptido ganan +1 de Daño y +1 de PS hasta el final del turno.", "Mejora para críptidos");
    h(93, "Susurros", "Tus monstruos Sombra o Espectral ganan +2 de Daño este turno.", "Mejora ofensiva");
    h(94, "Montes Apalaches", "Tus monstruos Bosque no pueden ser objetivo de descarte ni devolución a la mano este turno.", "Protección contra control");
    m(95, "Mokele-Mbembe", "epica", 7, 8, [["Antiguo Guardián", "Al ser invocado, destruye un monstruo enemigo común o raro.", "Remoción flexible"]]);
    m(96, "La Llorona", "epica", 6, 9, [["Lamento Desgarrador", "Al ser invocada, inmoviliza a todos los enemigos por un turno. Si al final de tu turno está sola, vuelve a tu mano.", "Control reutilizable"]]);
    m(97, "El Nahual", "epica", 8, 7, [["Cambiaformas", "Ignora a los defensores. Al infligir daño al oponente, elige: robar una carta o curar 2 PS.", "Agresión con valor"]]);
    m(98, "Nessi", "legendaria", 8, 9, [
        ["Misterio de las Profundidades", "No puede ser objetivo de habilidades enemigas.", "Protección fuerte"],
        ["Espejismo Acuático", "Si es atacada, el atacante recibe 2 de daño.", "Castigo por atacar"]
    ]);
    m(99, "Mapinguari", "legendaria", 9, 10, [
        ["Rugido Primordial", "Al ser invocado, todos los monstruos enemigos pierden 2 PS.", "Daño de área"],
        ["Piel de Gigante", "Si es destruido, invoca una ficha de Críptido Menor (3/3) con Provocar.", "Valor tras destrucción"]
    ]);
    m(100, "Sasquatch", "mitica", 12, 20, [
        ["Presencia Ancestral", "Solo puedes invocarlo si tienes 3 o más monstruos Bosque o Críptido en tu cementerio.", "Condición de invocación"],
        ["Furia de la Naturaleza", "Al ser invocado, destruye todos los monstruos en el campo. Luego, el oponente descarta 3 cartas.", "Reinicio con disrupción"]
    ]);

    for (const c of cartas) {
        c.arte = CC.ARTE_CARTAS[c.n] || null;
        c.arteVario = CC.ARTE_VARIOCOLOR[c.n] || null;
    }

    CC.CARTAS = cartas;
    CC.cartaPorNumero = (n) => cartas.find((c) => c.n === Number(n));
})();
