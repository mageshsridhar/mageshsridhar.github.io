// Draws the Character Rigging head with Canvas 2D from face.json (converted from rig/scene.rml).
// No Rive runtime: the rig's formulas, joysticks and loops are evaluated here.
export class Face {
  constructor(data, canvas, { background = null } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.background = background;
    this.w = data.scene.w; this.h = data.scene.h;
    this.v = { ...data.vm };
    this.time = 0;

    // Index every object that can be keyed or bound.
    this.refs = new Array(data.refCount);
    const index = o => {
      if (o.ref !== undefined) this.refs[o.ref] = o;
      for (const p of o.paths || []) for (const v of p.verts || []) this.refs[v.ref] = v;
      for (const p of o.paints || []) {
        this.refs[p.ref] = p;
        const c = p.paint;
        if (c && c.ref !== undefined) this.refs[c.ref] = c;
        for (const s of (c && c.stops) || []) this.refs[s.ref] = s;
      }
      for (const k of o.kids || []) index(k);
    };
    this.roots = data.scene.kids;
    this.roots.forEach(index);

    this.converters = {};
    for (const [id, expr] of Object.entries(data.converters)) this.converters[id] = new Function("v", "return " + expr);
    this.binds = data.binds.map(([ref, prop, vm, conv]) => [this.refs[ref], prop, vm, conv ? this.converters[conv] : null]);
    this.anims = data.anims;
    this.playing = data.playing.map(id => data.anims[id]);
    this.joysticks = data.joysticks;
  }

  set(name, value) { this.v[name] = value; }

  advance(dt) { this.time += dt; }

  // Rive's order: the state machine's animations, then joysticks, then data binds.
  apply() {
    for (const a of this.playing) {
      const len = a.duration / a.fps;
      this.applyAnim(a, a.loop ? this.time % len : Math.min(this.time, len));
    }
    for (const j of this.joysticks) {
      if (j.x) { const a = this.anims[j.x]; this.applyAnim(a, (this.v[j.vmX] + 1) / 2 * a.duration / a.fps); }
      if (j.y) { const a = this.anims[j.y]; this.applyAnim(a, (this.v[j.vmY] + 1) / 2 * a.duration / a.fps); }
    }
    for (const [o, prop, vm, conv] of this.binds) o[prop] = conv ? conv(this.v) : this.v[vm];
  }

  applyAnim(a, seconds) {
    const frame = Math.min(Math.max(seconds * a.fps, 0), a.duration);
    for (const [ref, prop, frames] of a.tracks) this.refs[ref][prop] = sample(frames, frame, prop === "color");
  }

  draw() {
    this.apply();
    const { canvas, ctx } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Fit the artboard inside the canvas, centred.
    const s = Math.min(canvas.width / this.w, canvas.height / this.h);
    const base = [s, 0, 0, s, (canvas.width - this.w * s) / 2, (canvas.height - this.h * s) / 2];
    if (this.background) {
      ctx.setTransform(...base);
      ctx.fillStyle = this.background;
      ctx.fillRect(0, 0, this.w, this.h);
    }
    for (const r of this.roots) this.layout(r, base, 1);
    // The first child draws on top, so draw in reverse.
    for (let i = this.roots.length - 1; i >= 0; i--) this.paint(this.roots[i]);
  }

  layout(o, parent, opacity) {
    const c = Math.cos(o.rotation), s = Math.sin(o.rotation);
    const local = [c * o.scaleX, s * o.scaleX, -s * o.scaleY, c * o.scaleY, o.x, o.y];
    o.world = mul(parent, local);
    o.alpha = opacity * o.opacity;
    for (const k of o.kids) this.layout(k, o.world, o.alpha);
  }

  paint(o) {
    if (o.alpha <= 0) return;
    const ctx = this.ctx;
    const clipped = o.clips.length > 0;
    if (clipped) {
      ctx.save();
      for (const ref of o.clips) {
        const src = this.refs[ref];
        const p = new Path2D();
        for (const path of src.paths) p.addPath(buildPath(path), toMatrix(src.world));
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clip(p);
      }
    }
    if (o.t === "shape") this.paintShape(o);
    for (let i = o.kids.length - 1; i >= 0; i--) this.paint(o.kids[i]);
    if (clipped) ctx.restore();
  }

  paintShape(o) {
    const ctx = this.ctx;
    const path = new Path2D();
    for (const p of o.paths) path.addPath(buildPath(p));
    const [a, b, c, d] = o.world;
    const scale = Math.sqrt(Math.abs(a * d - b * c));
    for (const p of o.paints) {
      if (!p.paint) continue;
      ctx.save();
      ctx.setTransform(...o.world);
      ctx.globalAlpha = o.alpha;
      const style = this.style(p.paint);
      if (p.feather) ctx.filter = `blur(${p.feather * scale * 0.5}px)`;
      if (p.t === "fill") {
        ctx.fillStyle = style;
        ctx.fill(path, p.rule === "evenOdd" ? "evenodd" : "nonzero");
      } else if (p.thickness > 0) {
        ctx.strokeStyle = style;
        ctx.lineWidth = p.thickness;
        ctx.lineCap = p.cap === "round" ? "round" : p.cap === "square" ? "square" : "butt";
        ctx.lineJoin = p.join === "round" ? "round" : p.join === "bevel" ? "bevel" : "miter";
        ctx.stroke(path);
      }
      ctx.restore();
    }
  }

  style(paint) {
    if (paint.t === "solid") return css(paint.color);
    const g = paint.t === "lin"
      ? this.ctx.createLinearGradient(paint.sx, paint.sy, paint.ex, paint.ey)
      : this.ctx.createRadialGradient(paint.sx, paint.sy, 0, paint.sx, paint.sy, Math.hypot(paint.ex - paint.sx, paint.ey - paint.sy));
    for (const s of paint.stops) g.addColorStop(Math.min(Math.max(s.pos, 0), 1), css(s.color));
    return g;
  }
}

function buildPath(p) {
  const path = new Path2D();
  if (p.t === "ell") {
    path.ellipse(p.w * (0.5 - p.ox), p.h * (0.5 - p.oy), p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
    return path;
  }
  if (p.t === "rect") {
    path.roundRect(-p.w * p.ox, -p.h * p.oy, p.w, p.h, p.r);
    return path;
  }
  const vs = p.verts;
  if (!vs.length) return path;
  const pts = vs.map(v => {
    if (v.t === "d") return { x: v.x, y: v.y,
      ix: v.x + Math.cos(v.inRotation) * v.inDistance, iy: v.y + Math.sin(v.inRotation) * v.inDistance,
      ox: v.x + Math.cos(v.outRotation) * v.outDistance, oy: v.y + Math.sin(v.outRotation) * v.outDistance };
    if (v.t === "m") {
      const dx = Math.cos(v.rotation) * v.distance, dy = Math.sin(v.rotation) * v.distance;
      return { x: v.x, y: v.y, ix: v.x - dx, iy: v.y - dy, ox: v.x + dx, oy: v.y + dy };
    }
    return { x: v.x, y: v.y, ix: v.x, iy: v.y, ox: v.x, oy: v.y };
  });
  path.moveTo(pts[0].x, pts[0].y);
  const n = p.closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    path.bezierCurveTo(a.ox, a.oy, b.ix, b.iy, b.x, b.y);
  }
  if (p.closed) path.closePath();
  return path;
}

function sample(frames, f, isColor) {
  if (f <= frames[0].f) return frames[0].v;
  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i], b = frames[i + 1];
    if (f > b.f) continue;
    if (a.i === "hold" || b.f === a.f) return a.v;
    let t = (f - a.f) / (b.f - a.f);
    if (a.i === "cubic" && a.e) t = cubicEase(a.e, t);
    return isColor ? mixColor(a.v, b.v, t) : a.v + (b.v - a.v) * t;
  }
  return frames[frames.length - 1].v;
}

function cubicEase([x1, y1, x2, y2], x) {
  // Solve the bezier's x for t, then return its y.
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 24; i++) {
    const cx = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
    if (cx < x) lo = t; else hi = t;
    t = (lo + hi) / 2;
  }
  return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
}

function mixColor(a, b, t) {
  let out = 0;
  for (const shift of [24, 16, 8, 0]) {
    const ca = (a >>> shift) & 255, cb = (b >>> shift) & 255;
    out += Math.round(ca + (cb - ca) * t) * 2 ** shift;
  }
  return out;
}

const css = c => `rgba(${(c >>> 16) & 255},${(c >>> 8) & 255},${c & 255},${((c >>> 24) & 255) / 255})`;
const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
const toMatrix = m => new DOMMatrix(m);
