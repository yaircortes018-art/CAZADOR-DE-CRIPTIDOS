# Torre de Babel — Sistema de Clasificación PvP

Reemplazo completo del sistema tradicional de rangos (Bronce, Plata, Oro…) por
una **torre infinita**. El único valor de clasificación de un jugador es el
**piso** que ocupa. Más alto = más prestigio. No hay ligas, divisiones ni
nombres tipo "Diamante" o "Gran Maestro": **el piso es la identidad
competitiva del juego.**

> La emoción central no es solo subir, es: **"tengo que defender el piso que
> conquisté."**

---

## Archivos

| Archivo | Rol |
|---|---|
| `torre-babel-core.js` | **Motor puro** (sin DOM). Toda la mecánica + persistencia. Reutilizable en cualquier parte del proyecto. |
| `index.html` | La escena visual de la Torre. |
| `style.css` | Estilos de la escena (paleta coherente con el resto del juego). |
| `script.js` | Conecta el motor con la interfaz (animaciones, ranking, controles). |

Se entra desde el **mapa** (`scene2`) con el botón central **DUELO** (⚔️).

---

## Cómo probarlo

Abre `web-game/torre-de-babel/index.html` en un navegador. Usa los botones
**Victoria** / **Derrota** (modo demostración) para sentir todo el ciclo:
conquistar, quedar en amenaza, defender, caer, encadenar rachas y asegurar
puntos de control. El progreso se guarda automáticamente en `localStorage`.

---

## Mecánica

### Victoria
- Avanza **1 piso** con una animación de "salto" del número.
- Si el piso estaba **en amenaza**, la victoria **primero lo defiende**
  (elimina la amenaza) y esa partida cuenta como **defensa exitosa** — no
  avanza ese turno. La siguiente victoria ya vuelve a conquistar.

### Derrota
- **No baja de inmediato.** El piso entra en estado de **Amenaza**
  (grietas + energía oscura + aviso):
  *"Tu piso está en peligro. Gana la siguiente partida para defenderlo."*

### Defender el piso
- Ganar mientras estás en amenaza **conserva el piso** y borra la amenaza.
  Alivio, sin descenso.

### Caída
- Perder **mientras ya estabas en amenaza** baja **1 piso**. El nuevo piso
  queda **estable** (sin amenaza). Siempre hay una oportunidad de defender
  antes de perder progreso.

### Rachas de victoria
Sencillas y muy satisfactorias. Recompensa emocionante, **no** ventaja
permanente:

- **3ª** victoria consecutiva → esa victoria otorga **+2 pisos** (la racha
  continúa).
- **5ª** victoria consecutiva → esa victoria otorga **+3 pisos** y la racha
  **se reinicia**.

> **Nota de diseño.** El prompt original planteaba "al llegar a 3 la siguiente
> victoria da +2 y la racha se reinicia", lo que impediría llegar a la meta de
> 5. Para respetar los números y la filosofía sin la contradicción, se eligió
> una **racha escalada**: la meta de 3 da +2 pero **no** corta la racha, así se
> puede alcanzar la meta de 5 (+3) antes de reiniciar. Se siente más
> emocionante y no añade complejidad. Todo es configurable (ver abajo).

### Puntos de control
Cada **50 pisos** (50, 100, 150, …) hay un punto de control **permanente**.
Una vez alcanzado, **nunca** se puede descender por debajo de él. Reduce la
frustración y mantiene sensación constante de progreso. Cuando una caída es
frenada por un punto de control se muestra: *"Un punto de control te sostiene."*

### Perfil
Siempre visibles:
- **Piso actual**
- **Récord** (piso más alto alcanzado) — evidencia de tu mejor desempeño aun
  tras una mala racha.

### Ranking global
Ordenado **únicamente por piso** (`Piso 1284`, `Piso 1269`, …). En la escena
el jugador aparece insertado por su récord. (Los rivales son datos de ejemplo;
al conectar backend, reemplaza `RIVALS` en `script.js` por datos reales.)

---

## API del motor (`torre-babel-core.js`)

Pensado para adjuntarse a **todo el proyecto** (otras escenas web, un backend
Node, etc.). No toca el DOM.

```js
const torre = new TorreDeBabel({
  storageKey: "cdc_torre_de_babel", // opcional: persiste en localStorage
  config: {                          // opcional: sobrescribe el balance
    checkpointInterval: 50,
    streakMilestones: [
      { atStreak: 3, floors: 2, reset: false },
      { atStreak: 5, floors: 3, reset: true },
    ],
  },
});

// Reportar el resultado de un duelo PvP:
const r = torre.reportMatch(true);  // true = victoria, false = derrota
// r.type  -> "advanced" | "defended" | "threatened" | "fell" | "held-by-checkpoint"
// r.floor, r.floorDelta, r.bonus, r.streak, r.message, r.before, r.after

// Consultas:
torre.floor          // piso actual
torre.record         // récord
torre.isThreatened   // ¿en amenaza?
torre.streak         // racha actual
torre.floorCap       // piso mínimo garantizado (punto de control)
torre.nextCheckpoint // próximo punto de control
torre.snapshot()     // copia inmutable del estado

// Reaccionar a cada resultado (UI, sonidos, logros…):
torre.on((result, state) => { /* ... */ });

// Reiniciar progreso:
torre.reset();
```

### Integrar con un duelo real
Cuando termine una partida PvP, en lugar de los botones de demo llama:

```js
window.CDC.torre.reportMatch(jugadorGano);
```

La instancia global (`window.CDC.torre`) ya persiste y notifica a la UI.

---

## Objetivo de diseño

Conquista · Defensa · Tensión · Alivio al defender · Satisfacción al escalar.
Extremadamente simple de entender, pero emocionalmente más memorable que un
Elo tradicional.
