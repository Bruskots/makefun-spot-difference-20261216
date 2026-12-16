// main.js — Prism Reef Patrol game loop, input, scoring and overlays.
// Two canvases show the same reef; the right one carries the planted changes.
import { LEVELS, SCENE_H, SCENE_W, drawScene } from "./reef-scenes.js";
import {
  isMuted, playClick, playFound, playHint, playLose, playTick, playWin, playWrong,
  setMuted, startAmbience,
} from "./sound.js";

const panelA = document.getElementById("panelA");
const panelB = document.getElementById("panelB");
const ctxA = panelA.getContext("2d");
const ctxB = panelB.getContext("2d");
const els = {
  remain: document.getElementById("remainCount"),
  found: document.getElementById("foundCount"),
  score: document.getElementById("scoreCount"),
  streak: document.getElementById("streakCount"),
  clock: document.getElementById("clockCount"),
  clockStat: document.querySelector(".stat.time"),
  tabs: document.getElementById("levelTabs"),
  timerFill: document.getElementById("timerFill"),
  pips: document.getElementById("pipRow"),
  message: document.getElementById("message"),
  hintButton: document.getElementById("hintButton"),
  hintCount: document.getElementById("hintCount"),
  pauseButton: document.getElementById("pauseButton"),
  restartButton: document.getElementById("restartButton"),
  soundButton: document.getElementById("soundButton"),
  overlay: document.getElementById("overlay"),
  overlayKicker: document.getElementById("overlayKicker"),
  overlayTitle: document.getElementById("overlayTitle"),
  overlayText: document.getElementById("overlayText"),
  overlayStars: document.getElementById("overlayStars"),
  overlayButton: document.getElementById("overlayButton"),
  levelNameA: document.getElementById("levelNameA"),
  levelNameB: document.getElementById("levelNameB"),
};

const state = {
  levelIndex: 0,
  found: new Set(),
  completed: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  secondsLeft: LEVELS[0].seconds,
  running: true,
  paused: false,
  finished: false,
  hintId: null,
  hintUntil: 0,
  wrongMarks: [],
  particles: [],
  lens: { x: 320, y: 240, visible: false },
  shakeUntil: 0,
  startedAt: performance.now(),
  frozenTime: null,
  totalFound: 0,
};

function level() {
  return LEVELS[state.levelIndex];
}

function alteredSet() {
  return new Set(level().differences.map((diff) => diff.id));
}

function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function buildTabs() {
  els.tabs.innerHTML = "";
  LEVELS.forEach((entry, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "level-tab";
    button.textContent = entry.name;
    button.setAttribute("role", "tab");
    button.addEventListener("click", () => {
      playClick();
      startLevel(index, true);
    });
    els.tabs.appendChild(button);
  });
}

function refreshHud() {
  const total = level().differences.length;
  const foundCount = state.found.size;
  els.remain.textContent = String(total - foundCount);
  els.found.textContent = `${foundCount} / ${total}`;
  els.score.textContent = String(state.score);
  els.streak.textContent = `×${state.streak}`;
  els.clock.textContent = formatClock(state.secondsLeft);
  els.clockStat.classList.toggle("danger", state.secondsLeft <= 20 && !state.finished);
  els.timerFill.style.width = `${Math.max(0, (state.secondsLeft / level().seconds) * 100)}%`;
  els.hintCount.textContent = `${state.hintsLeft} left`;
  els.levelNameA.textContent = level().shortName;
  els.levelNameB.textContent = `${total - foundCount} still hiding`;
  els.pips.innerHTML = "";
  level().differences.forEach((diff) => {
    const pip = document.createElement("span");
    pip.className = state.found.has(diff.id) ? "pip found" : "pip";
    els.pips.appendChild(pip);
  });
  [...els.tabs.children].forEach((tab, index) => {
    tab.classList.toggle("active", index === state.levelIndex);
    tab.classList.toggle("done", state.completed.has(index));
  });
}

function say(text) {
  els.message.textContent = text;
}

function startLevel(index, resetScore) {
  state.levelIndex = index;
  state.found = new Set();
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.secondsLeft = level().seconds;
  state.running = true;
  state.paused = false;
  state.finished = false;
  state.hintId = null;
  state.wrongMarks = [];
  state.particles = [];
  if (resetScore) state.score = 0;
  els.overlay.hidden = true;
  els.pauseButton.textContent = "❚❚ Pause";
  say(`${level().shortName}: ${level().blurb} Click a difference on either reef.`);
  refreshHud();
}

function spawnParticles(x, y) {
  for (let i = 0; i < 26; i += 1) {
    const angle = (i / 26) * Math.PI * 2;
    const speed = 42 + (i % 5) * 17;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 26,
      born: performance.now(),
      color: ["#ffd166", "#3ef2c5", "#ff6b8a", "#ffffff"][i % 4],
    });
  }
}

function markAt(x, y) {
  if (!state.running || state.paused || state.finished) return;
  startAmbience();
  const hit = level().differences.find((diff) => {
    if (state.found.has(diff.id)) return false;
    const dx = x - diff.x;
    const dy = y - diff.y;
    return dx * dx + dy * dy <= diff.r * diff.r;
  });
  if (hit) {
    state.found.add(hit.id);
    state.totalFound += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = 100 + (state.streak - 1) * 25;
    state.score += points;
    if (state.hintId === hit.id) state.hintId = null;
    spawnParticles(hit.x, hit.y);
    playFound(state.streak);
    const remaining = level().differences.length - state.found.size;
    say(remaining > 0
      ? `✓ ${hit.label}! +${points} pts — ${remaining} still hiding.`
      : `✓ ${hit.label}! That was the last one!`);
    refreshHud();
    if (remaining === 0) finishLevel(true);
    return;
  }
  // already-found ring? be kind, no penalty
  const already = level().differences.some((diff) => {
    if (!state.found.has(diff.id)) return false;
    const dx = x - diff.x;
    const dy = y - diff.y;
    return dx * dx + dy * dy <= diff.r * diff.r;
  });
  if (already) {
    say("Already ringed — that one is in the bag. Keep hunting!");
    return;
  }
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - 25);
  state.secondsLeft = Math.max(0, state.secondsLeft - 5);
  state.wrongMarks.push({ x, y, born: performance.now() });
  state.shakeUntil = performance.now() + 320;
  playWrong();
  say("✗ Same on both reefs — minus 5 seconds. Compare shapes, colours and counts.");
  refreshHud();
  if (state.secondsLeft <= 0) finishLevel(false);
}

function starsForWin() {
  let stars = 3;
  if (state.mistakes >= 3 || state.hintsUsed >= 2) stars = 2;
  if (state.mistakes >= 6 || state.secondsLeft < 15) stars = 1;
  return stars;
}

function finishLevel(won) {
  state.finished = true;
  state.running = false;
  const isLast = state.levelIndex === LEVELS.length - 1;
  if (won) {
    state.completed.add(state.levelIndex);
    const timeBonus = Math.round(state.secondsLeft) * 2;
    state.score += timeBonus;
    playWin();
    els.overlayKicker.textContent = isLast ? "PATROL COMPLETE" : "REEF CLEARED";
    els.overlayTitle.textContent = isLast ? "Prism Reef is safe!" : "Every difference found!";
    els.overlayText.textContent = isLast
      ? `All three reefs patrolled. Final score ${state.score} pts · best streak ×${state.bestStreak} · ${state.totalFound} differences ringed. The mirror reef surrenders its secrets.`
      : `${level().shortName} cleared with ${formatClock(state.secondsLeft)} to spare (+${timeBonus} time bonus). Score ${state.score} pts. Deeper water, quieter changes ahead…`;
    els.overlayStars.textContent = "★".repeat(starsForWin()) + "☆".repeat(3 - starsForWin());
    els.overlayButton.textContent = isLast ? "Patrol again ↻" : `Dive to ${LEVELS[state.levelIndex + 1].shortName} →`;
  } else {
    playLose();
    const remaining = level().differences.length - state.found.size;
    els.overlayKicker.textContent = "TIDE CLOCK EMPTY";
    els.overlayTitle.textContent = "The reef keeps its secrets…";
    els.overlayText.textContent = `${remaining} difference${remaining === 1 ? "" : "s"} still hiding in ${level().shortName}. Score ${state.score} pts. Shake off the bubbles and dive again — hints are refilled.`;
    els.overlayStars.textContent = "☆☆☆";
    els.overlayButton.textContent = "Try this reef again ↻";
  }
  els.overlay.hidden = false;
  refreshHud();
}

function useHint() {
  if (!state.running || state.paused || state.finished) return;
  const remaining = level().differences.filter((diff) => !state.found.has(diff.id));
  if (!remaining.length) return;
  if (state.hintsLeft <= 0) {
    say("No hints left on this reef — trust your eyes, patrol!");
    playWrong();
    return;
  }
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2600;
  playHint();
  say(`◉ Hint used (−50 pts): watch the pulsing ring — something there is lying. ${state.hintsLeft} hints left.`);
  refreshHud();
}

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  els.pauseButton.textContent = state.paused ? "▶ Resume" : "❚❚ Pause";
  say(state.paused ? "Paused. The fish are holding their breath." : "Back to the hunt!");
  playClick();
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

for (const canvas of [panelA, panelB]) {
  canvas.addEventListener("pointerdown", (event) => {
    const point = canvasPoint(canvas, event);
    state.lens = { ...point, visible: true };
    markAt(point.x, point.y);
  });
  canvas.addEventListener("pointermove", (event) => {
    const point = canvasPoint(canvas, event);
    state.lens = { ...point, visible: true };
  });
  canvas.addEventListener("pointerleave", () => {
    state.lens.visible = false;
  });
}

els.hintButton.addEventListener("click", useHint);
els.pauseButton.addEventListener("click", togglePause);
els.restartButton.addEventListener("click", () => {
  playClick();
  startLevel(state.levelIndex, false);
});
els.soundButton.addEventListener("click", () => {
  const nowMuted = setMuted(!isMuted());
  els.soundButton.textContent = nowMuted ? "♪ Sound off" : "♪ Sound on";
  if (!nowMuted) playClick();
});
els.overlayButton.addEventListener("click", () => {
  playClick();
  if (state.completed.has(state.levelIndex) && state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1, false);
  } else if (state.levelIndex === LEVELS.length - 1 && state.completed.has(state.levelIndex)) {
    state.completed.clear();
    state.totalFound = 0;
    startLevel(0, true);
  } else {
    startLevel(state.levelIndex, false);
  }
});

window.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 42 : 18;
  const move = (dx, dy) => {
    state.lens.visible = true;
    state.lens.x = Math.max(8, Math.min(SCENE_W - 8, state.lens.x + dx));
    state.lens.y = Math.max(8, Math.min(SCENE_H - 8, state.lens.y + dy));
    event.preventDefault();
  };
  if (event.key === "ArrowLeft") move(-step, 0);
  else if (event.key === "ArrowRight") move(step, 0);
  else if (event.key === "ArrowUp") move(0, -step);
  else if (event.key === "ArrowDown") move(0, step);
  else if (event.key === "Enter" || event.key === " ") {
    if (state.lens.visible) {
      markAt(state.lens.x, state.lens.y);
      event.preventDefault();
    }
  } else if (event.key.toLowerCase() === "h") useHint();
  else if (event.key.toLowerCase() === "p") togglePause();
  else if (event.key.toLowerCase() === "r") startLevel(state.levelIndex, false);
  else if (["1", "2", "3"].includes(event.key)) startLevel(Number(event.key) - 1, true);
});

function drawMarkers(ctx, now) {
  let order = 0;
  for (const diff of level().differences) {
    if (!state.found.has(diff.id)) continue;
    order += 1;
    const pulse = 1 + Math.sin(now / 320 + order) * 0.03;
    ctx.save();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 5;
    ctx.shadowColor = "rgba(255,209,102,0.9)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r * 0.82 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r * 0.82 * pulse + 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // numbered badge at the top of the ring
    const badgeX = diff.x;
    const badgeY = diff.y - diff.r * 0.82 * pulse;
    ctx.fillStyle = "#ff6b8a";
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(order), badgeX, badgeY + 1);
    ctx.restore();
  }
  // hint ring
  if (state.hintId && now < state.hintUntil) {
    const diff = level().differences.find((entry) => entry.id === state.hintId);
    if (diff && !state.found.has(diff.id)) {
      const wave = 0.72 + Math.sin(now / 130) * 0.16;
      ctx.save();
      ctx.strokeStyle = "#c77dff";
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 9]);
      ctx.lineDashOffset = -now / 24;
      ctx.shadowColor = "rgba(199,125,255,0.95)";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, diff.r * wave + 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  // wrong-click crosses, fading
  state.wrongMarks = state.wrongMarks.filter((mark) => now - mark.born < 900);
  for (const mark of state.wrongMarks) {
    const age = (now - mark.born) / 900;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = "#ff5964";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    const s = 15 + age * 8;
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s);
    ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s);
    ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
    ctx.restore();
  }
  // celebration particles
  state.particles = state.particles.filter((p) => now - p.born < 950);
  for (const p of state.particles) {
    const age = (now - p.born) / 1000;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age * 1.05);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 90 * age * age, 4.2 - age * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // keyboard / mouse lens, mirrored on both panels
  if (state.lens.visible && !state.finished && !state.paused) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 2.4;
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.arc(state.lens.x, state.lens.y, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (const [dx, dy] of [[-34, 0], [34, 0], [0, -34], [0, 34]]) {
      ctx.moveTo(state.lens.x + dx * 0.72, state.lens.y + dy * 0.72);
      ctx.lineTo(state.lens.x + dx, state.lens.y + dy);
    }
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(state.lens.x, state.lens.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (state.paused) {
    ctx.save();
    ctx.fillStyle = "rgba(3,24,46,0.62)";
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 44px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("❚❚ PAUSED", SCENE_W / 2, SCENE_H / 2);
    ctx.restore();
  }
}

let lastTick = performance.now();
function frame(now) {
  const deltaSeconds = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.running && !state.paused && !state.finished && state.frozenTime === null) {
    state.secondsLeft -= deltaSeconds;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      refreshHud();
      finishLevel(false);
    } else if (Math.ceil(state.secondsLeft) !== Math.ceil(state.secondsLeft + deltaSeconds)) {
      if (state.secondsLeft <= 10.5) playTick(state.secondsLeft <= 5.5);
      refreshHud();
    } else {
      els.timerFill.style.width = `${Math.max(0, (state.secondsLeft / level().seconds) * 100)}%`;
    }
  }
  const time = state.frozenTime ?? (now - state.startedAt) / 1000;
  const shake = now < state.shakeUntil ? Math.sin(now / 18) * 5 : 0;
  ctxA.save();
  ctxA.translate(shake, 0);
  drawScene(ctxA, state.levelIndex, new Set(), time);
  drawMarkers(ctxA, now);
  ctxA.restore();
  ctxB.save();
  ctxB.translate(-shake, 0);
  drawScene(ctxB, state.levelIndex, alteredSet(), time);
  drawMarkers(ctxB, now);
  ctxB.restore();
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=cover|kelp|trench|victory freezes a real
// mid-hunt moment (found rings, several still hiding, counter visible).
function stageShot(name) {
  const staging = {
    cover: { levelIndex: 0, found: 3, score: 375, streak: 3, secondsLeft: 104 },
    kelp: { levelIndex: 1, found: 4, score: 1150, streak: 4, secondsLeft: 121 },
    trench: { levelIndex: 2, found: 5, score: 2100, streak: 5, secondsLeft: 148 },
    victory: { levelIndex: 2, found: 10, score: 3260, streak: 10, secondsLeft: 96 },
  }[name];
  if (!staging) return;
  startLevel(staging.levelIndex, true);
  level().differences.slice(0, staging.found).forEach((diff) => state.found.add(diff.id));
  state.totalFound = staging.found;
  state.score = staging.score;
  state.streak = staging.streak;
  state.bestStreak = staging.streak;
  state.secondsLeft = staging.secondsLeft;
  state.frozenTime = 2.4;
  state.lens = { x: 320, y: 240, visible: false };
  if (name === "victory") {
    state.completed.add(0);
    state.completed.add(1);
    // finishLevel adds the time bonus, so stage the pre-bonus score and
    // let the overlay and HUD agree on the final total
    state.score = staging.score - Math.round(state.secondsLeft) * 2;
    finishLevel(true);
    say("✓ The crab raised the other claw! Patrol complete — every reef cleared.");
  } else {
    say(`✓ ${level().differences[staging.found - 1].label}! ${level().differences.length - staging.found} still hiding — keep comparing both reefs.`);
  }
  refreshHud();
}

buildTabs();
startLevel(0, true);
stageShot(new URLSearchParams(window.location.search).get("shot"));
requestAnimationFrame(frame);
