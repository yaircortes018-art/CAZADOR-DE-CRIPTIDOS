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

## Cómo abrir
1. Abre `web-game/index.html` en tu navegador para ver la pantalla de inicio.
2. Presiona el botón `ENTRAR` para acceder al juego.
3. Para ver el mapa interactivo directamente, abre `web-game/scene2/index.html`.

## Personalizar imágenes y controles
- Agrega tu propia imagen de fondo en `web-game/scene2/assets/`.
- Ajusta las posiciones de los hotspots modificando los estilos `top` y `left` en `scene2/index.html`.
- Cambia descripciones y contenido de ubicaciones en `scene2/script.js` si instalas la lógica de ubicación.
