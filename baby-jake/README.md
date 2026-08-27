# Baby Jake · tienda lista para vender

Seis páginas conectadas entre sí. Todo funciona ya: filtros, carrito, cupones, cálculo de
envío y pedido por WhatsApp. Solo faltan tus fotos.

| Archivo | Qué es |
|---|---|
| `index.html` | Inicio: portada, categorías, más vendidos, guía de tallas |
| `catalogo.html` | Catálogo con filtros por categoría, talla y orden de precio |
| `producto.html` | Ficha de producto: galería, talla, color, cantidad |
| `carrito.html` | Carrito con cantidades, cupón y barra de envío gratis |
| `checkout.html` | Datos de envío, método de pago y confirmación |
| `gracias.html` | Comprobante con folio de pedido |

Para verla en tu computadora, abre `index.html` con doble clic. No necesita instalar nada.

---

## 1. Sube tus fotos

Ya existe la carpeta **`fotos`** junto a los archivos HTML. Mete ahí las imágenes con estos
nombres exactos. En cuanto existan, aparecen solas; mientras no estén, se ve el recuadro
pastel que dice "sube tu foto" con el nombre del archivo que falta.

Formato recomendado: **JPG cuadrado, 1200 × 1200 px**, fondo claro y liso.

| Producto | Nombres de archivo |
|---|---|
| Body manga larga nube | `body-nube-1.jpg` · `body-nube-2.jpg` · `body-nube-3.jpg` |
| Pijama estrellitas | `pijama-estrellas-1.jpg` · `-2` · `-3` |
| Conjunto 3 piezas | `conjunto-3-1.jpg` · `-2` · `-3` |
| Gorrito y escarpines | `gorro-escarpines-1.jpg` · `-2` · `-3` |
| Mameluco lunares | `mameluco-lunares-1.jpg` · `-2` · `-3` |
| Pantalón con puños | `pantalon-punos-1.jpg` · `-2` · `-3` |
| Vestido con moño | `vestido-mono-1.jpg` · `-2` · `-3` |
| Set 5 bodies básicos | `set-5-bodies-1.jpg` · `-2` · `-3` |
| Pijama nube 2 piezas | `pijama-nube-2p-1.jpg` · `-2` · `-3` |
| Chambrita tejida | `chambrita-1.jpg` · `-2` · `-3` |
| Baberos pack 3 | `baberos-3-1.jpg` · `-2` · `-3` |
| Cobija de apego | `cobija-estrella-1.jpg` · `-2` · `-3` |

La foto `-1` es la que sale en el catálogo, el carrito y la portada. Las `-2` y `-3` solo se
usan en la galería de la ficha del producto.

## 2. Pon tu número de WhatsApp

Cada página tiene arriba, dentro del `<head>`, un bloque llamado **AJUSTES DE LA TIENDA**.
Es idéntico en las seis. Busca esta línea (Ctrl+F con `WHATSAPP`) y cambia el número:
código de país + número, sin espacios, sin `+` y sin guiones.

```js
const WHATSAPP = '5215500000000';
```

**Cámbialo en los seis archivos.** Ahí llegan los pedidos con folio, productos, talla, total
y dirección, y es el número al que apuntan los botones de contacto del pie de página.

## 3. Envío y cupones

En el mismo bloque de **AJUSTES DE LA TIENDA**, también en las seis páginas:

```js
const ENVIO = 99, GRATIS_DESDE = 999;
const CUPONES = {'BEBE10':0.10, 'PRIMERA':0.10, 'JAKE15':0.15};
```

Cambia las cantidades o agrega códigos nuevos (`0.20` es 20% de descuento). El descuento se
calcula sobre el subtotal, y el envío es gratis cuando el subtotal llega a `GRATIS_DESDE`.
Si cambias el monto de envío gratis, actualiza también el texto de la barra superior en las
seis páginas (busca `Envío gratis desde`).

## 4. Cambia productos y precios

La lista vive en `index.html`, `catalogo.html` y `producto.html`, en un bloque marcado
`TUS PRODUCTOS`. **Los tres archivos deben tener la misma lista.** Para agregar una prenda,
copia un renglón completo y cambia los datos:

```js
{id:'body-nube', nombre:'Body manga larga nube', precio:189, antes:null,
 cat:'recien-nacido', tono:'rosa', etiqueta:'Nuevo',
 tallas:['0-3','3-6','6-9'], colores:['#FBDCE7','#DCEDF8'],
 desc:'Texto que se ve en la ficha.'}
```

- `id` — sin acentos ni espacios; es el nombre que usan las fotos.
- `antes` — precio tachado. Pon `null` si no hay oferta; el porcentaje se calcula solo.
- `cat` — `recien-nacido`, `nina`, `nino`, `pijamas` o `accesorios`.
- `tono` — color del recuadro: `rosa`, `durazno`, `mantequilla`, `menta`, `turquesa`,
  `cielo` o `lila`.
- `etiqueta` — el globito de la esquina, o `null`.
- `tallas` — si pones una sola (por ejemplo `['Único']`), la tarjeta del catálogo muestra
  el botón **Agregar** directo. Con varias tallas muestra **Elegir talla**.
- `colores` — códigos de color de los circulitos de la ficha.

## 5. Publícala

Sube la carpeta completa (los seis HTML, `fotos` y nada más) a cualquiera de estos:

- **Netlify Drop** — netlify.com/drop, arrastras la carpeta y queda en línea gratis en segundos.
- **Hostinger, GoDaddy o similar** — súbela por el administrador de archivos a `public_html`.
- **GitHub Pages** — gratis, requiere cuenta.

Después conectas tu dominio, por ejemplo `babyjake.mx`.

## 6. Para cobrar con tarjeta

Hoy la tienda toma pedidos por WhatsApp, transferencia y efectivo al recibir, que ya te
permite vender. Para cobrar con tarjeta dentro de la página necesitas una pasarela:

- **Mercado Pago** — la más común en México, acepta OXXO y meses sin intereses.
- **Stripe** — buena si vas a vender fuera del país.
- **PayPal** — la más rápida de conectar.

Cualquiera te da un botón o enlace de pago que se coloca en `checkout.html`, dentro de la
función `finalizar()`, justo donde hoy se abre WhatsApp.

## 7. Detalles a tener en cuenta

- El carrito se guarda en el navegador de cada cliente. No hay base de datos: los pedidos
  te llegan por WhatsApp.
- El inventario no se descuenta solo. Si algo se agota, quítalo de la lista de productos.
- Los precios están en pesos mexicanos.
- El logo va incrustado dentro de cada página, así que no depende de ningún archivo externo.
- La tipografía se carga de Google Fonts; si el visitante no tiene internet para ese
  archivo, la página se ve igual de bien con una tipografía de respaldo.
