# Cazador de Críptidos - Juego Web

Este proyecto contiene una versión web del juego con una pantalla de inicio y una escena de mapa interactiva.

## Estructura principal
- `index.html`: pantalla principal de inicio y transición al juego.
- `style.css`: estilos globales de la pantalla de inicio.
- `script.js`: lógica de navegación y gestión de botones.

## Mapa interactivo
La escena del mapa está en:
- `scene2/index.html`
- `scene2/style.css`
- `scene2/script.js`
- `scene2/assets/mapa-mundo.jpg`

El mapa incluye hotspots interactivos para las siguientes zonas:
- ZONA DE ABDUCCIÓN
- LA CRIPTA
- PUNTO DESCONOCIDO
- BOSQUE OSCURO
- ASENTAMIENTO
- LAGO SIN FONDO
- RUINAS ANTIGUAS

## Torre de Babel (sistema de duelos PvP)
El sistema de clasificación competitivo está en:
- `torre-de-babel/index.html` — escena de la Torre.
- `torre-de-babel/torre-babel-core.js` — motor de lógica reutilizable (sin DOM).
- `torre-de-babel/style.css`, `torre-de-babel/script.js` — estilos y UI.

Reemplaza los rangos tradicionales por una torre infinita: el jugador conquista,
defiende y escala pisos. Se entra desde el botón central **DUELO** del mapa.
Ver `torre-de-babel/README.md` para la mecánica completa y la API del motor.

## Cómo abrir
1. Abre `web-game/index.html` en tu navegador para ver la pantalla de inicio.
2. Presiona el botón `ENTRAR` para acceder al juego.
3. Para ver el mapa interactivo directamente, abre `web-game/scene2/index.html`.
4. Para ver la Torre de Babel, abre `web-game/torre-de-babel/index.html`.

## Personalizar imágenes y controles
- Agrega tu propia imagen de fondo en `web-game/scene2/assets/`.
- Ajusta las posiciones de los hotspots modificando los estilos `top` y `left` en `scene2/index.html`.
- Cambia descripciones y contenido de ubicaciones en `scene2/script.js` si instalas la lógica de ubicación.
