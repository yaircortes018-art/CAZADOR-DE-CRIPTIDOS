/* =====================================================================
 * TORRE DE BABEL — Motor de clasificación PvP
 * ---------------------------------------------------------------------
 * Sistema de rango sin ligas ni divisiones. El único valor de
 * clasificación de un jugador es el PISO que ocupa en una torre infinita.
 *
 * Filosofía:
 *   Conquistar  ->  ganar avanza un piso.
 *   Defender    ->  perder no baja de inmediato: el piso queda "en amenaza".
 *   Tensión     ->  hay que ganar la siguiente para conservar el piso.
 *   Alivio      ->  defender elimina la amenaza.
 *   Caída       ->  perder estando en amenaza baja un piso.
 *   Progreso    ->  los puntos de control impiden retroceder demasiado.
 *
 * Este archivo NO toca el DOM. Es lógica pura + persistencia opcional,
 * de modo que cualquier parte del juego (escenas web, un backend, etc.)
 * pueda importarlo y reutilizarlo.
 * ===================================================================== */

(function (global) {
  "use strict";

  /* ---------------------------------------------------------------
   * Configuración por defecto. Todo es ajustable al construir el
   * motor, así que el balance del juego se puede afinar sin tocar la
   * lógica.
   * ------------------------------------------------------------- */
  const DEFAULT_CONFIG = {
    // Piso donde arranca un jugador nuevo.
    startingFloor: 1,

    // Cada cuántos pisos hay un punto de control permanente.
    // Con 50 => puntos de control en 50, 100, 150, 200, ...
    checkpointInterval: 50,

    // Recompensas por racha de victorias consecutivas.
    // Se evalúan cuando una victoria de AVANCE lleva la racha al valor
    // indicado en `atStreak`. `floors` es cuánto avanza esa victoria
    // (en vez del +1 normal). `reset` reinicia la racha tras el bono.
    //
    // Diseño elegido (ver README para el razonamiento):
    //   3ª victoria seguida -> +2 pisos, la racha continúa.
    //   5ª victoria seguida -> +3 pisos, la racha se reinicia.
    // Así la racha ESCALA en lugar de cortarse en la primera meta, lo
    // que se siente mucho más emocionante sin añadir complejidad.
    streakMilestones: [
      { atStreak: 3, floors: 2, reset: false },
      { atStreak: 5, floors: 3, reset: true },
    ],

    // Avance normal de una victoria sin bono.
    baseAdvance: 1,
  };

  /* ---------------------------------------------------------------
   * Estado inicial de un jugador.
   * ------------------------------------------------------------- */
  function createInitialState(config) {
    return {
      floor: config.startingFloor, // Piso actual.
      record: config.startingFloor, // Piso más alto alcanzado (récord).
      threatened: false, // ¿El piso está en estado de Amenaza?
      streak: 0, // Victorias consecutivas actuales.
      // Contadores de perfil (opcionales, para estadísticas).
      totalWins: 0,
      totalLosses: 0,
      defenses: 0, // Defensas exitosas acumuladas.
      falls: 0, // Caídas acumuladas.
    };
  }

  /* ---------------------------------------------------------------
   * Utilidades de puntos de control.
   * ------------------------------------------------------------- */

  // Piso mínimo al que un jugador puede caer dado su récord: el punto
  // de control permanente más alto que ya cruzó (o el piso 1).
  function floorCap(record, config) {
    const cp = Math.floor(record / config.checkpointInterval) *
      config.checkpointInterval;
    return Math.max(config.startingFloor, cp);
  }

  // ¿Es este piso un punto de control?
  function isCheckpoint(floor, config) {
    return floor > 0 && floor % config.checkpointInterval === 0;
  }

  // Próximo punto de control por encima del piso dado.
  function nextCheckpoint(floor, config) {
    return (Math.floor(floor / config.checkpointInterval) + 1) *
      config.checkpointInterval;
  }

  /* ===============================================================
   * MOTOR
   * ============================================================= */
  class TorreDeBabel {
    /**
     * @param {object}  [options]
     * @param {object}  [options.config]   Sobrescribe DEFAULT_CONFIG.
     * @param {object}  [options.state]    Estado inicial (p. ej. cargado).
     * @param {string}  [options.storageKey] Clave de localStorage para
     *                                     persistir automáticamente.
     */
    constructor(options = {}) {
      this.config = Object.assign({}, DEFAULT_CONFIG, options.config || {});
      this.storageKey = options.storageKey || null;

      const loaded = this.storageKey ? this._load() : null;
      this.state = options.state ||
        loaded ||
        createInitialState(this.config);

      // Listeners para reaccionar a cada resultado (UI, sonidos, etc.).
      this._listeners = [];
    }

    /* --- Suscripción a eventos ---------------------------------- */
    on(fn) {
      if (typeof fn === "function") this._listeners.push(fn);
      return () => this.off(fn);
    }
    off(fn) {
      this._listeners = this._listeners.filter((l) => l !== fn);
    }
    _emit(result) {
      this._listeners.forEach((l) => {
        try {
          l(result, this.state);
        } catch (e) {
          /* un listener no debe romper el motor */
          console.error("[TorreDeBabel] listener error:", e);
        }
      });
    }

    /* --- Consultas ---------------------------------------------- */
    get floor() {
      return this.state.floor;
    }
    get record() {
      return this.state.record;
    }
    get isThreatened() {
      return this.state.threatened;
    }
    get streak() {
      return this.state.streak;
    }

    // Piso mínimo actual (punto de control alcanzado).
    get floorCap() {
      return floorCap(this.state.record, this.config);
    }
    get nextCheckpoint() {
      return nextCheckpoint(this.state.floor, this.config);
    }
    isCheckpoint(floor = this.state.floor) {
      return isCheckpoint(floor, this.config);
    }

    // Instantánea inmutable del estado (útil para animaciones).
    snapshot() {
      return Object.assign({}, this.state);
    }

    /* --- Núcleo de la mecánica ---------------------------------- */

    /**
     * Reporta el resultado de una partida.
     * @param {boolean} won  true = victoria, false = derrota.
     * @returns {object} Descripción de lo ocurrido (para la UI).
     */
    reportMatch(won) {
      return won ? this.win() : this.lose();
    }

    /** Registra una victoria y devuelve un objeto-resultado. */
    win() {
      const before = this.snapshot();
      const s = this.state;

      s.totalWins += 1;
      s.streak += 1;

      let result;

      if (s.threatened) {
        // La victoria PRIMERO defiende el piso: elimina la amenaza.
        // Una defensa exitosa conserva el piso, no avanza.
        s.threatened = false;
        s.defenses += 1;
        result = {
          type: "defended",
          floor: s.floor,
          floorDelta: 0,
          bonus: 0,
          streak: s.streak,
          message: "¡Piso defendido! La amenaza ha desaparecido.",
        };
      } else {
        // Victoria de avance. Calcular pisos ganados (base + bono racha).
        const gain = this._advanceGain();
        s.floor += gain.floors;
        if (s.floor > s.record) s.record = s.floor;
        if (gain.reset) s.streak = 0;

        result = {
          type: "advanced",
          floor: s.floor,
          floorDelta: gain.floors,
          bonus: gain.floors - this.config.baseAdvance,
          streak: s.streak,
          reachedCheckpoint: this.isCheckpoint(s.floor),
          newRecord: s.floor === s.record && s.floor > before.record,
          message: gain.floors > this.config.baseAdvance
            ? `¡Racha! Subes ${gain.floors} pisos de golpe.`
            : "Conquistas un nuevo piso.",
        };
      }

      result.before = before;
      result.after = this.snapshot();
      this._persist();
      this._emit(result);
      return result;
    }

    /** Registra una derrota y devuelve un objeto-resultado. */
    lose() {
      const before = this.snapshot();
      const s = this.state;

      s.totalLosses += 1;
      s.streak = 0;

      let result;

      if (s.threatened) {
        // Ya estaba amenazado: cae un piso (respetando el punto de control).
        s.falls += 1;
        const cap = floorCap(s.record, this.config);
        const target = Math.max(cap, s.floor - 1);
        const blockedByCheckpoint = target === s.floor; // no pudo bajar

        s.floor = target;
        s.threatened = false; // El nuevo piso queda estable.

        result = {
          type: blockedByCheckpoint ? "held-by-checkpoint" : "fell",
          floor: s.floor,
          floorDelta: s.floor - before.floor, // 0 o -1
          streak: 0,
          message: blockedByCheckpoint
            ? "Un punto de control te sostiene. No puedes bajar de aquí."
            : "Has caído un piso. El nuevo piso queda estable.",
        };
      } else {
        // Primera derrota: el piso entra en Amenaza, no baja.
        s.threatened = true;
        result = {
          type: "threatened",
          floor: s.floor,
          floorDelta: 0,
          streak: 0,
          message: "Tu piso está en peligro. Gana la siguiente partida para defenderlo.",
        };
      }

      result.before = before;
      result.after = this.snapshot();
      this._persist();
      this._emit(result);
      return result;
    }

    /**
     * Calcula cuánto avanza una victoria de avance según la racha actual.
     * @returns {{floors:number, reset:boolean}}
     */
    _advanceGain() {
      const milestone = this.config.streakMilestones.find(
        (m) => m.atStreak === this.state.streak,
      );
      if (milestone) {
        return { floors: milestone.floors, reset: !!milestone.reset };
      }
      return { floors: this.config.baseAdvance, reset: false };
    }

    /* --- Persistencia ------------------------------------------- */
    _persist() {
      if (!this.storageKey) return;
      try {
        global.localStorage.setItem(
          this.storageKey,
          JSON.stringify(this.state),
        );
      } catch (e) {
        /* almacenamiento no disponible: seguimos en memoria */
      }
    }
    _load() {
      try {
        const raw = global.localStorage.getItem(this.storageKey);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        // Rellenar campos que pudieran faltar en versiones antiguas.
        return Object.assign(createInitialState(this.config), parsed);
      } catch (e) {
        return null;
      }
    }

    /** Reinicia el progreso al estado inicial. */
    reset() {
      this.state = createInitialState(this.config);
      this._persist();
      this._emit({ type: "reset", floor: this.state.floor, after: this.snapshot() });
      return this.state;
    }
  }

  /* --- Exportación (navegador + CommonJS/ESM) -------------------- */
  const api = { TorreDeBabel, DEFAULT_CONFIG, floorCap, isCheckpoint, nextCheckpoint };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.TorreDeBabelCore = api;
  global.TorreDeBabel = TorreDeBabel;
})(typeof window !== "undefined" ? window : globalThis);
