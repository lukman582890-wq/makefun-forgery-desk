// FORGERY DESK — game logic.
// Two paintings side by side: the verified original and the seized suspect.
// The suspect is the same still life with a handful of objects altered.
// Stamp every alteration as evidence before the gallery clock runs out.
'use strict';

const W = 560, H = 440;
const RANKS = [
  { name: 'Apprentice', diffs: 5, seconds: 210 },
  { name: 'Inspector', diffs: 7, seconds: 180 },
  { name: 'Master', diffs: 9, seconds: 150 },
];
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot'); // start | play | end — screenshot poses
const fixedSeed = Number(params.get('seed') || 0);

const els = {};
for (const id of ['panel-a', 'panel-b', 'lens', 'hud-case', 'hud-evidence', 'hud-remain',
  'hud-clock', 'hud-score', 'hud-best', 'cases', 'message', 'evidence-strip',
  'btn-hint', 'hint-count', 'btn-pause', 'btn-mute', 'btn-restart',
  'overlay', 'overlay-stamp', 'overlay-title', 'overlay-body', 'overlay-stars',
  'btn-next', 'btn-again']) {
  els[id] = document.getElementById(id);
}
const ctxA = els['panel-a'].getContext('2d');
const ctxB = els['panel-b'].getContext('2d');
const ctxLens = els.lens.getContext('2d');

const state = {
  caseIndex: 0, rank: 1, playing: false, paused: false, over: false,
  diffs: [], found: new Set(), hints: 3, wrong: 0, combo: 0,
  score: 0, secondsLeft: 0, deadline: 0, timer: null,
  reticle: { x: W / 2, y: H / 2 }, hintPulse: null, shakeUntil: 0,
  doneCases: new Set(JSON.parse(localStorage.getItem('forgery-done') || '[]')),
  best: Number(localStorage.getItem('forgery-best') || 0),
  muted: false, audio: null,
};

// ---------- sound: tiny procedural WebAudio stamps and chimes ----------
function tone(freq, dur, type, gain, when) {
  if (state.muted) return;
  try {
    state.audio = state.audio || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = state.audio.currentTime + (when || 0);
    const osc = state.audio.createOscillator();
    const amp = state.audio.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(gain || 0.12, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp).connect(state.audio.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch (e) { /* audio is decoration, never a blocker */ }
}
const sndFound = () => { tone(660, 0.16, 'triangle', 0.16); tone(990, 0.22, 'triangle', 0.14, 0.09); };
const sndWrong = () => tone(160, 0.22, 'sawtooth', 0.07);
const sndWin = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, i * 0.13));
const sndLose = () => [392, 330, 262].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, i * 0.16));

// ---------- building a case: choose the forger's alterations ----------
function pickDiffs(scene, count, seed) {
  const rand = mulberry(seed);
  const order = scene.items.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const chosen = [];
  for (const idx of order) {
    if (chosen.length >= count) break;
    const [kind, x, y] = scene.items[idx];
    // keep alterations spread out so no two evidence rings overlap
    if (chosen.some((d) => Math.hypot(d.x - x, d.y - y) < 92)) continue;
    const mutation = MUTATIONS[Math.floor(rand() * MUTATIONS.length)];
    chosen.push(makeDiff(scene, idx, mutation, rand));
  }
  // if the spread rule starved us, top up with whatever remains
  for (const idx of order) {
    if (chosen.length >= count) break;
    if (chosen.some((d) => d.index === idx)) continue;
    chosen.push(makeDiff(scene, idx, MUTATIONS[chosen.length % MUTATIONS.length], rand));
  }
  return chosen;
}

function makeDiff(scene, index, mutation, rand) {
  const [kind, x, y, size, colour, note] = scene.items[index];
  const diff = { index, kind, x, y, size, colour, note, mutation: mutation.id,
    label: mutation.label, radius: Math.max(34, size * 0.62) };
  if (mutation.id === 'recolour') {
    const others = FORGER_COLOURS.filter((c) => c !== colour);
    diff.newColour = others[Math.floor(rand() * others.length)];
  }
  if (mutation.id === 'shift') {
    diff.dx = (rand() > 0.5 ? 1 : -1) * (34 + rand() * 18);
    diff.dy = (rand() > 0.5 ? 1 : -1) * (16 + rand() * 14);
    diff.radius = Math.max(52, size * 0.8);
  }
  if (mutation.id === 'grow') diff.scale = 1.45;
  if (mutation.id === 'shrink') diff.scale = 0.55;
  return diff;
}

// ---------- painting ----------
function drawPainting(ctx, scene, suspect) {
  ctx.clearRect(0, 0, W, H);
  drawBackdrop(ctx, scene, W, H);
  const byIndex = new Map(state.diffs.map((d) => [d.index, d]));
  scene.items.forEach(([kind, x, y, size, colour], i) => {
    let px = x, py = y, ps = size, pc = colour, mark = false;
    if (suspect && byIndex.has(i)) {
      const d = byIndex.get(i);
      if (d.mutation === 'vanish') return;
      if (d.mutation === 'recolour') pc = d.newColour;
      if (d.mutation === 'grow' || d.mutation === 'shrink') ps = size * d.scale;
      if (d.mutation === 'shift') { px += d.dx; py += d.dy; }
      if (d.mutation === 'mark') mark = true;
    }
    // soft painted shadow so objects sit in the scene
    ellipse(ctx, px, py + ps * 0.52, ps * 0.42, ps * 0.1, 'rgba(0,0,0,0.22)');
    PAINTERS[kind](ctx, px, py, ps, pc);
    if (mark) {
      starPath(ctx, px + ps * 0.34, py - ps * 0.4, ps * 0.2, 5, '#f2c14e');
      circle(ctx, px + ps * 0.34, py - ps * 0.4, ps * 0.07, '#b3372a');
    }
  });
  // gilt inner edge + canvas grain
  ctx.strokeStyle = 'rgba(60,38,16,0.55)'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
  const rand = mulberry(scene.seed * 7 + (suspect ? 1 : 0));
  ctx.fillStyle = 'rgba(255,250,235,0.05)';
  for (let i = 0; i < 260; i++) ctx.fillRect(rand() * W, rand() * H, 2, 2);
}

function drawMarkers(ctx, now) {
  let n = 0;
  for (const d of state.diffs) {
    if (!state.found.has(d.index)) continue;
    n++;
    ctx.save();
    ctx.strokeStyle = '#c22e20'; ctx.lineWidth = 4;
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(d.x, d.y, d.radius * 0.82, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(194,46,32,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.radius * 0.95, 0, Math.PI * 2); ctx.stroke();
    // evidence number tab
    ctx.fillStyle = '#c22e20';
    ctx.beginPath(); ctx.arc(d.x + d.radius * 0.62, d.y - d.radius * 0.62, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6e8'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(String(n), d.x + d.radius * 0.62, d.y - d.radius * 0.62 + 5);
    ctx.restore();
  }
  if (state.hintPulse && now < state.hintPulse.until) {
    const d = state.hintPulse.diff;
    const t = 1 - (state.hintPulse.until - now) / 1400;
    ctx.save();
    ctx.strokeStyle = `rgba(242,193,78,${1 - t})`; ctx.lineWidth = 5;
    ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.arc(d.x, d.y, 24 + t * 56, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawReticle(ctx) {
  if (!state.playing || state.paused) return;
  const { x, y } = state.reticle;
  ctx.save();
  ctx.strokeStyle = '#fff6e8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#b3372a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
  line(ctx, x - 30, y, x - 12, y, '#fff6e8', 3);
  line(ctx, x + 12, y, x + 30, y, '#fff6e8', 3);
  line(ctx, x, y - 30, x, y - 12, '#fff6e8', 3);
  line(ctx, x, y + 12, x, y + 30, '#fff6e8', 3);
  ctx.restore();
}

function render(now) {
  const scene = CASES[state.caseIndex];
  drawPainting(ctxA, scene, false);
  drawPainting(ctxB, scene, true);
  drawMarkers(ctxA, now || performance.now());
  drawMarkers(ctxB, now || performance.now());
  drawReticle(ctxA); drawReticle(ctxB);
  if (state.paused && state.playing) {
    for (const ctx of [ctxA, ctxB]) {
      ctx.fillStyle = 'rgba(24,16,8,0.72)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f3e7cf'; ctx.font = 'bold 40px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('PAUSED', W / 2, H / 2);
      ctx.font = 'italic 18px Georgia';
      ctx.fillText('the paintings wait for no one — press P', W / 2, H / 2 + 36);
    }
  }
}

// ---------- HUD ----------
function fmtClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function updateHud() {
  const scene = CASES[state.caseIndex];
  const remain = state.diffs.length - state.found.size;
  els['hud-case'].textContent = scene.title.replace('Case ', '#');
  els['hud-evidence'].textContent = `${state.found.size} / ${state.diffs.length}`;
  els['hud-remain'].textContent = state.playing
    ? (remain === 1 ? '1 alteration remains' : `${remain} alterations remain`)
    : 'pick a case file';
  els['hud-clock'].textContent = fmtClock(state.secondsLeft);
  els['hud-clock'].style.color = state.secondsLeft <= 20 && state.playing ? '#b3372a' : '';
  els['hud-score'].textContent = state.score;
  els['hud-best'].textContent = state.best;
  els['hint-count'].textContent = state.hints;
}
function say(text) { els.message.textContent = text; }
function logEvidence(diff) {
  const chip = document.createElement('span');
  chip.className = 'chip';
  chip.innerHTML = `<b>№${state.found.size}</b> ${diff.note} — ${diff.label}`;
  els['evidence-strip'].appendChild(chip);
}

// ---------- flow ----------
function startCase(index, rank) {
  state.caseIndex = index;
  if (rank !== undefined) state.rank = rank;
  const scene = CASES[index];
  const seed = fixedSeed || (Date.now() % 100000) + index * 977 + state.rank * 131;
  state.diffs = pickDiffs(scene, RANKS[state.rank].diffs, seed);
  state.found = new Set(); state.hints = 3; state.wrong = 0; state.combo = 0;
  state.score = 0; state.paused = false; state.over = false; state.playing = true;
  state.secondsLeft = RANKS[state.rank].seconds;
  state.deadline = performance.now() + state.secondsLeft * 1000;
  els['evidence-strip'].innerHTML = '';
  els.overlay.hidden = true;
  els['btn-pause'].textContent = 'Pause';
  document.querySelectorAll('#cases button').forEach((b, i) => {
    b.classList.toggle('active', i === index);
    b.classList.toggle('done', state.doneCases.has(CASES[i].id));
  });
  document.querySelectorAll('#ranks button').forEach((b, i) =>
    b.classList.toggle('active', i === state.rank));
  say(`${scene.blurb} ${RANKS[state.rank].diffs} alterations hide in the suspect copy. Stamp them all.`);
  clearInterval(state.timer);
  state.timer = setInterval(tick, 120);
  updateHud(); render();
}

function tick() {
  if (!state.playing || state.paused) return;
  state.secondsLeft = (state.deadline - performance.now()) / 1000;
  if (state.secondsLeft <= 0) { state.secondsLeft = 0; updateHud(); endCase(false); return; }
  updateHud();
  if (state.hintPulse) render();
}

function endCase(won) {
  state.playing = false; state.over = true;
  clearInterval(state.timer);
  const scene = CASES[state.caseIndex];
  const remain = state.diffs.length - state.found.size;
  if (won) {
    const bonus = Math.ceil(state.secondsLeft) * 10;
    state.score += bonus;
    state.doneCases.add(scene.id);
    localStorage.setItem('forgery-done', JSON.stringify([...state.doneCases]));
    sndWin();
  } else sndLose();
  if (state.score > state.best) {
    state.best = state.score;
    localStorage.setItem('forgery-best', String(state.best));
  }
  const stars = won ? (state.wrong === 0 && state.hints === 3 ? 3 : state.wrong <= 2 ? 2 : 1) : 0;
  els['overlay-stamp'].textContent = won ? 'FORGERY EXPOSED' : 'CASE COLD';
  els['overlay-title'].textContent = won ? `${scene.title} — closed` : 'The gallery clock ran out';
  els['overlay-body'].textContent = won
    ? `Every alteration stamped. ${state.found.size} pieces of evidence, ` +
      `${fmtClock(state.secondsLeft)} to spare (+${Math.ceil(state.secondsLeft) * 10} time bonus), ` +
      `${state.wrong} wrong stamp${state.wrong === 1 ? '' : 's'}. Final score ${state.score}.`
    : `${remain} alteration${remain === 1 ? '' : 's'} slipped past the desk. ` +
      `The unfound evidence is ringed in gold — study it, then reopen the case.`;
  els['overlay-stars'].textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
  els['btn-next'].style.display = state.caseIndex < CASES.length - 1 ? '' : 'none';
  els.overlay.hidden = false;
  if (!won) { // reveal what was missed, in gold
    for (const ctx of [ctxA, ctxB]) {
      for (const d of state.diffs) {
        if (state.found.has(d.index)) continue;
        ctx.save(); ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 4; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(d.x, d.y, d.radius * 0.85, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
  }
  document.querySelectorAll('#cases button').forEach((b, i) =>
    b.classList.toggle('done', state.doneCases.has(CASES[i].id)));
  updateHud();
}

// ---------- guessing ----------
function guess(x, y) {
  if (!state.playing || state.paused) return;
  const hit = state.diffs.find((d) => !state.found.has(d.index) &&
    Math.hypot(d.x - x, d.y - y) <= d.radius);
  if (hit) {
    state.found.add(hit.index);
    state.combo += 1;
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    sndFound(); logEvidence(hit);
    const remain = state.diffs.length - state.found.size;
    say(remain > 0
      ? `Evidence №${state.found.size}: ${hit.note} was ${hit.label}. +${gained} — ${remain} to go.`
      : `Evidence №${state.found.size}: ${hit.note} was ${hit.label}. That was the last one!`);
    render(); updateHud();
    if (remain === 0) endCase(true);
  } else {
    state.wrong += 1; state.combo = 0;
    state.deadline -= 8000;
    state.secondsLeft = Math.max(0, (state.deadline - performance.now()) / 1000);
    sndWrong();
    say('No alteration there — the desk docks you 8 seconds. Look closer, inspector.');
    els['panel-a'].parentElement.parentElement.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' },
       { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 220 });
    updateHud();
    if (state.secondsLeft <= 0) endCase(false);
  }
}

function useHint() {
  if (!state.playing || state.paused || state.hints <= 0) return;
  const left = state.diffs.filter((d) => !state.found.has(d.index));
  if (!left.length) return;
  state.hints -= 1; state.combo = 0;
  const diff = left[Math.floor(Math.random() * left.length)];
  state.hintPulse = { diff, until: performance.now() + 1400 };
  tone(880, 0.18, 'sine', 0.1);
  say(`The magnifier trembles near ${diff.note}…`);
  const started = performance.now();
  const pulse = () => {
    render();
    if (performance.now() - started < 1450 && state.playing) requestAnimationFrame(pulse);
    else { state.hintPulse = null; render(); }
  };
  requestAnimationFrame(pulse);
  updateHud();
}

function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  if (state.paused) state.secondsLeft = (state.deadline - performance.now()) / 1000;
  else state.deadline = performance.now() + state.secondsLeft * 1000;
  els['btn-pause'].textContent = state.paused ? 'Resume' : 'Pause';
  render();
}

// ---------- input: mouse, magnifier lens, keyboard reticles ----------
function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
    rect,
  };
}
function attachPanel(canvas) {
  canvas.addEventListener('click', (event) => {
    const p = panelPoint(canvas, event);
    state.reticle = { x: p.x, y: p.y };
    guess(p.x, p.y);
  });
  canvas.addEventListener('mousemove', (event) => {
    const p = panelPoint(canvas, event);
    state.reticle = { x: p.x, y: p.y };
    // magnifier: 2.2x zoom of the hovered painting, floating by the cursor
    const panels = document.getElementById('panels').getBoundingClientRect();
    const zoom = 2.2, view = 190 / zoom;
    ctxLens.clearRect(0, 0, 190, 190);
    ctxLens.save();
    ctxLens.beginPath(); ctxLens.arc(95, 95, 95, 0, Math.PI * 2); ctxLens.clip();
    ctxLens.drawImage(canvas, p.x - view / 2, p.y - view / 2, view, view, 0, 0, 190, 190);
    ctxLens.strokeStyle = 'rgba(179,55,42,0.8)'; ctxLens.lineWidth = 2;
    ctxLens.beginPath(); ctxLens.moveTo(95, 78); ctxLens.lineTo(95, 112);
    ctxLens.moveTo(78, 95); ctxLens.lineTo(112, 95); ctxLens.stroke();
    ctxLens.restore();
    els.lens.style.display = 'block';
    els.lens.style.left = `${event.clientX - panels.left + 26}px`;
    els.lens.style.top = `${event.clientY - panels.top - 215}px`;
  });
  canvas.addEventListener('mouseleave', () => { els.lens.style.display = 'none'; });
}
attachPanel(els['panel-a']);
attachPanel(els['panel-b']);

document.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 6 : 18;
  const r = state.reticle;
  if (event.key === 'ArrowLeft') r.x = Math.max(0, r.x - step);
  else if (event.key === 'ArrowRight') r.x = Math.min(W, r.x + step);
  else if (event.key === 'ArrowUp') r.y = Math.max(0, r.y - step);
  else if (event.key === 'ArrowDown') r.y = Math.min(H, r.y + step);
  else if (event.key === 'Enter' || event.key === ' ') { guess(r.x, r.y); event.preventDefault(); return; }
  else if (event.key === 'h' || event.key === 'H') { useHint(); return; }
  else if (event.key === 'p' || event.key === 'P') { togglePause(); return; }
  else if (event.key === 'm' || event.key === 'M') { toggleMute(); return; }
  else if (/^[1-5]$/.test(event.key)) { startCase(Number(event.key) - 1); return; }
  else return;
  event.preventDefault();
  render();
});

function toggleMute() {
  state.muted = !state.muted;
  els['btn-mute'].textContent = state.muted ? 'Sound off' : 'Sound on';
}

// ---------- chrome: case files, ranks, tools ----------
CASES.forEach((scene, i) => {
  const b = document.createElement('button');
  b.className = 'case' + (state.doneCases.has(scene.id) ? ' done' : '');
  b.textContent = `📁 ${scene.title.split('· ')[1]}`;
  b.title = scene.title;
  b.addEventListener('click', () => startCase(i));
  els.cases.appendChild(b);
});
document.querySelectorAll('#ranks button').forEach((b) => {
  b.addEventListener('click', () => startCase(state.caseIndex, Number(b.dataset.rank)));
});
els['btn-hint'].addEventListener('click', useHint);
els['btn-pause'].addEventListener('click', togglePause);
els['btn-mute'].addEventListener('click', toggleMute);
els['btn-restart'].addEventListener('click', () => startCase(state.caseIndex));
els['btn-next'].addEventListener('click', () => startCase(Math.min(CASES.length - 1, state.caseIndex + 1)));
els['btn-again'].addEventListener('click', () => startCase(state.caseIndex));

// ---------- opening pose (and screenshot poses for the dossier) ----------
function boot() {
  if (shotMode === 'play') {
    startCase(1, 1);
    // mid-inspection: three alterations already stamped as evidence
    for (const d of state.diffs.slice(0, 3)) {
      state.found.add(d.index); state.score += 100; logEvidence(d);
    }
    state.secondsLeft = 124; state.deadline = performance.now() + 124000;
    say('Evidence №3: the rose teacup was repainted. 4 alterations remain — keep stamping.');
    updateHud(); render();
  } else if (shotMode === 'end') {
    startCase(4, 1);
    for (const d of state.diffs) { state.found.add(d.index); state.score += 100; logEvidence(d); }
    state.secondsLeft = 47;
    render(); endCase(true);
  } else {
    startCase(0, 1);
    if (shotMode === 'start') {
      state.playing = false; clearInterval(state.timer);
      say('Five seized paintings, one desk, one magnifier. Open a case file and stamp every alteration the forger left behind.');
      updateHud(); render();
    }
  }
}
boot();
