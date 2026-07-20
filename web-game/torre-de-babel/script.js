/* =====================================================================
 * TORRE DE BABEL — Lógica de la escena (UI)
 * Conecta el motor puro (torre-babel-core.js) con la interfaz.
 * ===================================================================== */

(function () {
  "use strict";

  /* --- Instancia del motor con persistencia ---------------------- */
  const torre = new TorreDeBabel({
    storageKey: "cdc_torre_de_babel",
    config: {
      checkpointInterval: 50,
      streakMilestones: [
        { atStreak: 3, floors: 2, reset: false },
        { atStreak: 5, floors: 3, reset: true },
      ],
    },
  });

  // Exponer para depuración / integración desde otras escenas.
  window.CDC = window.CDC || {};
  window.CDC.torre = torre;

  /* --- Referencias al DOM ---------------------------------------- */
  const el = {
    transition: document.getElementById("scene-transition"),
    stage: document.getElementById("tower-stage"),
    track: document.getElementById("tower-track"),
    floorBadge: document.getElementById("floor-badge"),
    floorValue: document.getElementById("floor-value"),
    threatBanner: document.getElementById("threat-banner"),
    threatText: document.getElementById("threat-text"),
    statCurrent: document.getElementById("stat-current"),
    statRecord: document.getElementById("stat-record"),
    streakCount: document.getElementById("streak-count"),
    streakPips: document.getElementById("streak-pips"),
    streakHint: document.getElementById("streak-hint"),
    cpLocked: document.getElementById("cp-locked"),
    cpFill: document.getElementById("cp-fill"),
    cpCaption: document.getElementById("cp-caption"),
    btnWin: document.getElementById("btn-win"),
    btnLose: document.getElementById("btn-lose"),
    toast: document.getElementById("event-toast"),
    rankList: document.getElementById("rank-list"),
    rankingJump: document.getElementById("ranking-jump"),
    backButton: document.getElementById("back-button"),
  };

  const VISIBLE_RANGE = 4; // pisos mostrados por encima y por debajo.
  const CP = torre.config.checkpointInterval;

  /* ===============================================================
   * RENDER
   * ============================================================= */

  // Altura efectiva de cada piso (alto + márgenes) para centrar la pista.
  const FLOOR_PITCH = 56; // 46px alto + 5px*2 de margen (ver style.css)

  // Dibuja la columna de pisos alrededor del piso actual y la desliza
  // para que el piso actual quede centrado en el escenario.
  function renderTower() {
    const floor = torre.floor;
    const track = el.track;
    track.innerHTML = "";

    const firstFloor = Math.max(torre.config.startingFloor, floor - VISIBLE_RANGE);
    for (let f = firstFloor; f <= floor + VISIBLE_RANGE; f++) {
      const div = document.createElement("div");
      div.className = "tower-floor";
      if (f === floor) div.classList.add("current");
      if (f % CP === 0) div.classList.add("checkpoint");
      if (f === floor && torre.isThreatened) div.classList.add("threatened");
      div.textContent = "PISO " + f;
      track.appendChild(div);
    }

    // La pista usa flex column-reverse anclada en el centro (bottom:50%):
    // el primer piso renderizado queda en el centro. Desplazamos hacia
    // abajo tantos pisos como haya entre el actual y el primero para
    // centrar el piso actual.
    const offsetFromBottom = floor - firstFloor;
    track.style.transform = `translateY(${offsetFromBottom * FLOOR_PITCH}px)`;
  }

  function renderStats() {
    el.statCurrent.textContent = torre.floor;
    el.statRecord.textContent = torre.record;
    el.floorValue.textContent = torre.floor;
  }

  function renderThreat() {
    const t = torre.isThreatened;
    el.stage.classList.toggle("threatened", t);
    el.floorBadge.classList.toggle("threatened", t);
    el.threatBanner.classList.toggle("show", t);
  }

  // Pips de racha: se marcan hasta 5, resaltando las metas (3 y 5).
  function renderStreak() {
    const streak = torre.streak;
    el.streakCount.textContent = streak;
    el.streakPips.innerHTML = "";
    const milestones = new Set(
      torre.config.streakMilestones.map((m) => m.atStreak),
    );
    const max = 5;
    for (let i = 1; i <= max; i++) {
      const pip = document.createElement("div");
      pip.className = "pip";
      if (milestones.has(i)) pip.classList.add("milestone");
      if (i <= streak) pip.classList.add("on");
      el.streakPips.appendChild(pip);
    }

    // Pista dinámica sobre la próxima recompensa.
    const next = torre.config.streakMilestones
      .filter((m) => m.atStreak > streak)
      .sort((a, b) => a.atStreak - b.atStreak)[0];
    if (next) {
      const faltan = next.atStreak - streak;
      el.streakHint.textContent =
        `${faltan} victoria${faltan === 1 ? "" : "s"} más para un salto de +${next.floors} pisos.`;
    } else {
      el.streakHint.textContent =
        "¡Racha máxima! La siguiente meta otorga el mayor salto.";
    }
  }

  function renderCheckpoint() {
    const cap = torre.floorCap; // punto de control ya asegurado.
    const next = torre.nextCheckpoint;
    const prev = Math.max(0, next - CP);
    const progress = ((torre.floor - prev) / CP) * 100;

    el.cpFill.style.width = Math.max(0, Math.min(100, progress)) + "%";
    el.cpLocked.textContent = cap > torre.config.startingFloor
      ? "Piso " + cap
      : "Sin asegurar";
    el.cpCaption.innerHTML = cap > torre.config.startingFloor
      ? `Nunca bajarás del <b>Piso ${cap}</b>. Próximo control: <b>Piso ${next}</b>.`
      : `Alcanza el <b>Piso ${next}</b> para asegurar tu progreso.`;
  }

  function renderAll() {
    renderTower();
    renderStats();
    renderThreat();
    renderStreak();
    renderCheckpoint();
    renderRanking();
  }

  /* ===============================================================
   * RANKING GLOBAL (simulado, ordenado por piso)
   * ============================================================= */
  const RIVALS = [
    { name: "El Vigía de la Niebla", floor: 1284 },
    { name: "Cazadora Kappa", floor: 1269 },
    { name: "Nessie_Prime", floor: 1251 },
    { name: "Guardián del Bosque", floor: 1188 },
    { name: "Leviatán77", floor: 1102 },
    { name: "Sombra del Sasquatch", floor: 1043 },
    { name: "Bruma Errante", floor: 987 },
    { name: "Centinela Antiguo", floor: 940 },
  ];

  function renderRanking() {
    const me = { name: "Tú", floor: torre.record, me: true };
    const all = RIVALS.concat([me]).sort((a, b) => b.floor - a.floor);
    el.rankList.innerHTML = "";
    all.forEach((p, i) => {
      const item = document.createElement("div");
      item.className = "rank-item" + (p.me ? " me" : "");
      item.innerHTML = `
        <div class="rank-pos">${i + 1}</div>
        <div class="rank-name">${escapeHtml(p.name)}${
        p.me ? "<small>tu mejor marca</small>" : ""
      }</div>
        <div class="rank-floor">Piso ${p.floor}</div>`;
      el.rankList.appendChild(item);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  /* ===============================================================
   * ANIMACIONES / FEEDBACK
   * ============================================================= */
  let toastTimer = null;
  function showToast(message, tone) {
    clearTimeout(toastTimer);
    el.toast.textContent = message;
    el.toast.className = "event-toast show" + (tone ? " " + tone : "");
    toastTimer = setTimeout(() => {
      el.toast.classList.remove("show");
    }, 2600);
  }

  function bumpFloor() {
    el.floorValue.classList.remove("bump");
    // reflow para reiniciar la animación
    void el.floorValue.offsetWidth;
    el.floorValue.classList.add("bump");
  }

  /* --- Reacción a cada resultado del motor ----------------------- */
  torre.on((result) => {
    renderAll();

    switch (result.type) {
      case "advanced":
        bumpFloor();
        if (result.bonus > 0) {
          showToast(`¡RACHA! +${result.floorDelta} pisos`, "epic");
        } else if (result.reachedCheckpoint) {
          showToast(`Punto de control asegurado: Piso ${result.floor}`, "epic");
        } else if (result.newRecord) {
          showToast(`¡Nuevo récord! Piso ${result.floor}`, "good");
        } else {
          showToast(`Piso conquistado: ${result.floor}`, "good");
        }
        break;
      case "defended":
        bumpFloor();
        showToast("¡Piso defendido! Amenaza eliminada.", "good");
        break;
      case "threatened":
        showToast("Piso en peligro. Defiéndelo en la próxima.", "bad");
        break;
      case "fell":
        bumpFloor();
        showToast(`Has caído al Piso ${result.floor}.`, "bad");
        break;
      case "held-by-checkpoint":
        showToast("Un punto de control te sostuvo. No bajaste.", "epic");
        break;
    }
  });

  /* ===============================================================
   * CONTROLES
   * ============================================================= */
  el.btnWin.addEventListener("click", () => torre.win());
  el.btnLose.addEventListener("click", () => torre.lose());

  el.rankingJump.addEventListener("click", () => {
    document.getElementById("ranking").scrollIntoView({ behavior: "smooth" });
  });

  /* --- Navegación entre escenas ---------------------------------- */
  function navigateBack() {
    el.transition.classList.remove("hidden");
    el.transition.addEventListener(
      "transitionend",
      (e) => {
        if (e.propertyName !== "opacity") return;
        window.location.href = "../scene2/index.html";
      },
      { once: true },
    );
  }
  el.backButton.addEventListener("click", navigateBack);

  /* --- Arranque -------------------------------------------------- */
  window.addEventListener("load", () => {
    renderAll();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => el.transition.classList.add("hidden"));
    });
  });

  // Render inicial inmediato (por si 'load' ya ocurrió).
  renderAll();
})();
