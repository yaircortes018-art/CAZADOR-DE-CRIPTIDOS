# Cazador de Críptidos — Juego web

Versión web del juego de cartas **Tierra Críptida**. Funciona abriendo `index.html` directamente en el navegador; no necesita instalar nada.

## Pantallas

| Archivo | Pantalla |
| --- | --- |
| `index.html` | Título: bosque nocturno en capas, logo, botón **Entrar** y accesos rápidos |
| `mapa.html` | Mapa del mundo con las 7 zonas, desplazamiento, zoom y ficha de cada zona |
| `coleccion.html` | Colección de las 100 cartas con filtros por mazo, rareza y búsqueda, y vista de detalle |
| `expediente.html` | Apertura de Expedientes de Avistamiento (Común + Rara + Presa principal) |

Al pasar de una pantalla a otra aparece una pantalla de carga con los fondos de `assets/carga/` y un consejo del *Diario del Criptozoólogo*.

## Estructura

```
web-game/
├── css/
│   ├── tema.css        Paleta, tipografías, botones, paneles, barra superior y navegación
│   ├── carta.css       Diseño de las cartas (marcos por rareza, efectos holográficos, dorso)
│   ├── titulo.css      Pantalla de título
│   ├── mapa.css        Mapa
│   ├── coleccion.css   Colección y detalle
│   └── expediente.css  Expedientes
├── js/
│   ├── datos-cartas.js Los 5 mazos y las 100 cartas (del documento de diseño)
│   ├── comun.js        Íconos, guardado, navegación, pantalla de carga, luciérnagas
│   ├── carta.js        Crea una carta: CC.crearCarta(carta, opciones)
│   └── titulo.js, mapa.js, coleccion.js, expediente.js
└── assets/
    ├── logo.png, reverso.jpg
    ├── cartas/         Ilustraciones de cartas (número-nombre.jpg)
    ├── carga/          Fondos de pantalla de carga (F1–F4)
    └── mapa/           Mapa del mundo
```

## Sistema visual

- **Paleta**: oro envejecido + verde esmeralda del rayo OVNI del logo, sobre la noche del bosque. Todos los colores están como variables en `css/tema.css` (`--oro`, `--esmeralda`, `--noche-*`…).
- **Tipografías** (Google Fonts, gratis): *Cinzel* para títulos, *Barlow Condensed* para la interfaz y *Crimson Pro* para textos de ambientación y habilidades.
- **Atributos (mazos)**: cada uno tiene color y emblema propios — Abismo (azul, olas), Sangre (rojo, gota), No Terrestres (violeta, OVNI), Antiguos (naranja, pirámide), Bosque (verde, pino).
- **Rarezas**: el marco de la carta cambia de metal — Común (hierro), Rara (azul), Épica (amatista), Legendaria (oro), Mítica (rojo vivo animado). Las **Variocolor** llevan marco y lámina arcoíris.

## Cómo agregar el arte de una carta

1. Guarda la imagen en `assets/cartas/` con el formato `NNN-nombre.jpg` (por ejemplo `035-mothman.jpg`). Funciona mejor en vertical.
2. En `js/datos-cartas.js`, agrega la línea en `CC.ARTE_CARTAS`: `35: "035-mothman",`
3. Para una versión Variocolor con arte propio, agrégala en `CC.ARTE_VARIOCOLOR`. Si no hay, se usa el arte normal con un cambio de color.

Las cartas sin ilustración muestran una escena del mazo (rayos de luz en el Abismo, luna de sangre, haz OVNI, sol sobre la pirámide o pinos en la niebla).

## Progreso del jugador

La colección, las monedas y los expedientes se guardan en el navegador (`localStorage`). Para empezar de cero, borra los datos del sitio en el navegador. El estado inicial trae las comunes del Abismo, dos habilidades, el Hombre Caimán, el Kraken y 3 expedientes.
