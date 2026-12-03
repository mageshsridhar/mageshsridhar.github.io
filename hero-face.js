// The Character Rigging head in the hero, drawn with Canvas 2D by face.js (no Rive runtime).
// assets/face.json is the rig converted from the Character Rigging repo's rig/scene.rml, and
// assets/expressions.json is that app's expressions.
// It plays along with the "animations" wordmark:
//   start            neutral
//   ball bounces     wonder, eyes and head follow the ball
//   ball lands on t  joy, eyes open
//   ball turns back  neutral
import { Face } from "./face.js";

const box = document.querySelector(".hero-face");
const canvas = box.querySelector("canvas");
const ctx = canvas.getContext("2d");
const word = document.querySelector(".hero-word");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
const [data, expressions] = await Promise.all([
  fetch("assets/face.json").then(r => r.json()),
  fetch("assets/expressions.json").then(r => r.json()),
]);

const NAMES = ["browLift","browTilt","browPinch","browAsym","eyeSize","eyelid","lidTilt","smileEyes","sparkle","gazeX","gazeY",
  "smile","mouthOpen","mouthWidth","mouthRound","mouthSkew","teeth","tongue","headTurn","headNod","headTilt","sneer","blush"];
const UNIT = new Set(["browPinch","eyelid","smileEyes","sparkle","mouthOpen","mouthRound","teeth","tongue","sneer","blush"]);
const NEUTRAL = Object.fromEntries(NAMES.map(n => [n, { smile: 0.5, mouthOpen: 0.45, teeth: 1 }[n] ?? 0]));
const FACES = {
  neutral: NEUTRAL,
  wonder: { ...NEUTRAL, ...expressions.find(e => e.id === "wonder").parameters },
  // Joy with the eyes open: lids lowered a little instead of the closed smiling eyes.
  joy: { ...NEUTRAL, ...expressions.find(e => e.id === "joy").parameters, eyelid: 0.2, smileEyes: 0 },
};

// Critically damped springs (no overshoot), slower than the app's: eyes lead, the face
// follows, the head arrives last. [stiffness, damping] from a response time in seconds.
const spring = r => { const k = (2 * Math.PI / r) ** 2; return [k, 2 * Math.sqrt(k)]; };
const EYES = spring(0.7), FACE = spring(1.0), HEAD = spring(1.2);
const SPRING = n => n.startsWith("head") ? HEAD
  : ["eyeSize","eyelid","lidTilt","smileEyes","sparkle","gazeX","gazeY"].includes(n) ? EYES : FACE;
const value = { ...NEUTRAL }, speed = Object.fromEntries(NAMES.map(n => [n, 0]));
const clamp = (n, v) => Math.min(Math.max(v, UNIT.has(n) ? 0 : -1), 1);

// The face draws offscreen; the visible canvas gets it plus, in dark mode, a thin white outline.
const art = document.createElement("canvas");
const ring = document.createElement("canvas");
const face = new Face(data, art);
for (const n of NAMES) face.set(n, value[n]);
face.set("color", 1);
let dpr = 1;

// What the wordmark is doing, by its loop frame (100 fps, see animations-word.js).
function beat() {
  const f = word && word.frame;
  if (f === undefined) return { face: "neutral", follow: false };
  if (f >= 48 && f < 230) return { face: "wonder", follow: true };   // first bounce on the "i", then the flight
  if (f >= 230 && f < 500) return { face: "joy", follow: true };     // landed on the "t" until it turns back
  return { face: "neutral", follow: false };
}
// Where the ball is, as a look direction from the face's eyes (-1…1 each way, up is +).
function lookAtBall() {
  const b = canvas.getBoundingClientRect(), p = word.ballPoint();
  const ex = b.left + b.width / 2, ey = b.top + b.height * 0.47;
  const x = (p.x - ex) / (b.width * 0.9), y = (ey - p.y) / (b.height * 0.9);
  return { x: Math.max(-1, Math.min(1, x)) * 0.75, y: Math.max(-1, Math.min(1, y)) * 0.6 };
}

function step(dt) {
  const { face: name, follow } = beat();
  const look = follow ? lookAtBall() : { x: 0, y: 0 };
  const goal = { ...FACES[name] };
  goal.headTurn += look.x; goal.headNod += look.y;
  goal.gazeX += look.x * 0.8 / 0.75; goal.gazeY += look.y * 0.8 / 0.6;
  for (const n of NAMES) {
    const g = clamp(n, goal[n]), [k, c] = SPRING(n);
    let x = value[n], v = speed[n];
    v += ((g - x) * k - v * c) * dt; x += v * dt;
    if (Math.abs(g - x) < 5e-4 && Math.abs(v) < 5e-4) { x = g; v = 0; }
    value[n] = x; speed[n] = v; face.set(n, x);
  }
}

function render() {
  face.draw();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (root.dataset.theme === "dark") {
    const r = ring.getContext("2d");
    r.globalCompositeOperation = "source-over";
    r.clearRect(0, 0, ring.width, ring.height);
    const w = 2 * dpr;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; r.drawImage(art, Math.cos(a) * w, Math.sin(a) * w); }
    r.globalCompositeOperation = "source-in";
    r.fillStyle = "#fff";
    r.fillRect(0, 0, ring.width, ring.height);
    ctx.drawImage(ring, 0, 0);
  }
  ctx.drawImage(art, 0, 0);
}

function size() {
  const b = canvas.getBoundingClientRect();
  dpr = devicePixelRatio || 1;
  for (const c of [canvas, art, ring]) { c.width = Math.round(b.width * dpr); c.height = Math.round(b.height * dpr); }
  render();
}
new ResizeObserver(size).observe(canvas);

// Runs while on screen; with Reduce Motion, one still neutral frame (the wordmark holds still too).
let raf = 0, last = 0, visible = true;
function tick(now) {
  const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
  face.advance(dt);
  step(dt);
  render();
  raf = requestAnimationFrame(tick);
}
function run() {
  cancelAnimationFrame(raf); raf = 0;
  if (visible && !reduce.matches && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
  else { face.time = 1; render(); }
}
new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(box);
document.addEventListener("visibilitychange", run);
reduce.addEventListener("change", run);
new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
size(); canvas.style.opacity = 1; run();
