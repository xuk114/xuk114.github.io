// BLOB-Q 短片：Canvas 动画组件，KX.mountFilm(el)。整段画面是时间的纯函数（film.seek(t) 可逐帧导出）。
// 由 film/ 下三个版本合成：以 A（四步流程）为底，加入和 llama.cpp auto 的对比（看权重误差 vs 看模型输出）与 C 的 KL 曲线。
// 画面里的比特、体积、KL 都是报告里的实测值；分布小图只示意变化方向。
window.KX = window.KX || {};
KX.mountFilm = function (root) {
'use strict';
if (!root) return;
if (!document.getElementById('fa-css')) {
  var st0 = document.createElement('style'); st0.id = 'fa-css';
  st0.textContent = `.fa { color: var(--text); container-type: inline-size; }
.fa * { box-sizing: border-box; }
.fa-stage { position: relative; aspect-ratio: 16 / 9; width: 100%; container-type: inline-size; cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
.fa-stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }

.fa-steps { position: absolute; left: 4.4%; top: 4.6%; margin: 0; padding: 0; list-style: none; display: flex; align-items: center; gap: .55em; font-size: clamp(11px, 1.3cqw, 13.5px); line-height: 1; font-weight: 600; color: var(--muted); pointer-events: none; }
.fa-steps li { display: flex; align-items: center; gap: .45em; white-space: nowrap; }
.fa-steps li + li::before { content: ""; width: 1.1em; height: 1px; background: var(--line); margin-right: .1em; }
.fa-steps i { font-style: normal; display: inline-grid; place-items: center; width: 1.7em; height: 1.7em; border-radius: 50%; border: 1px solid var(--line); font-variant-numeric: tabular-nums; font-size: .92em; }
.fa-steps li.done i { border-color: transparent; background: color-mix(in srgb, var(--fg) 11%, transparent); color: var(--fg); }
.fa-steps li.done span { color: var(--text); }
.fa-steps li.on i { border-color: var(--accent); background: var(--accent); color: var(--onaccent); }
.fa-steps li.on span { color: var(--fg); }
@container (max-width: 620px) {
  .fa-steps { gap: .4em; }
  .fa-steps li span { display: none; }
  .fa-steps li.on span { display: inline; }
  .fa-steps li + li::before { width: .6em; }
}

.fa-big { position: absolute; left: 50%; top: 50%; width: clamp(44px, 6.4cqw, 68px); aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; border: 0; background: var(--fg); color: var(--card); box-shadow: 0 0 0 6px var(--card); display: none; place-items: center; cursor: pointer; padding: 0; }
.fa-big svg { width: 40%; height: 40%; fill: currentColor; margin-left: 5%; }
.fa.poster .fa-big { display: grid; }

.fa-cap { margin: 0; padding: 14px 20px 2px; min-height: 2.9em; font-size: clamp(14px, 1.1cqw + 8px, 18px); line-height: 1.4; font-weight: 600; color: var(--fg); letter-spacing: -.005em; }
.fa-cap span { display: inline-block; }
@media (max-width: 560px) { .fa-cap { padding: 12px 14px 0; min-height: 3.5em; } }

.fa-ctl { display: flex; align-items: center; gap: 12px; padding: 4px 16px 14px 14px; }
.fa-pp { flex: none; width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--line); background: transparent; color: var(--fg); display: grid; place-items: center; cursor: pointer; padding: 0; }
.fa-pp:hover { background: color-mix(in srgb, var(--fg) 7%, transparent); }
.fa-pp svg { width: 16px; height: 16px; fill: currentColor; }
.fa-pp:focus-visible, .fa-bar:focus-visible, .fa-big:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.fa-bar { position: relative; flex: 1 1 auto; height: 28px; cursor: pointer; touch-action: none; min-width: 60px; }
.fa-track { position: absolute; left: 0; right: 0; top: 50%; height: 4px; margin-top: -2px; border-radius: 2px; background: color-mix(in srgb, var(--fg) 12%, transparent); }
.fa-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 2px; background: var(--fg); }
.fa-tick { position: absolute; top: -3px; width: 2px; height: 10px; margin-left: -1px; background: var(--card); box-shadow: 0 0 0 .5px color-mix(in srgb, var(--fg) 30%, transparent); border-radius: 1px; }
.fa-knob { position: absolute; top: 50%; left: 0; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: var(--fg); border: 2px solid var(--card); }
.fa-scn { flex: none; font-size: 12.5px; font-weight: 600; color: var(--text); min-width: 6.6em; white-space: nowrap; }
.fa-tm { flex: none; font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
@media (max-width: 480px) { .fa-tm { display: none; } .fa-ctl { gap: 10px; padding: 2px 12px 12px 10px; } .fa-scn { min-width: 5.6em; } }

.fa-cap { padding: 8px 4px 0; } .fa-ctl { padding: 2px 0 0; }
@media (max-width: 560px) { .fa-cap { padding: 8px 0 0; } .fa-ctl { padding: 0; } .fa-stage { margin: 0 -14px; width: auto; } }
.fa-fs { flex: none; width: 30px; height: 30px; border: 0; background: none; color: var(--muted); display: grid; place-items: center; cursor: pointer; padding: 0; border-radius: 8px; }
.fa-fs[hidden] { display: none; }
.fa-fs:hover { color: var(--fg); } .fa-fs svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.fa:fullscreen { background: var(--card); display: flex; flex-direction: column; justify-content: center; padding: 0 max(24px, calc((100vw - (100vh - 130px) * 16 / 9) / 2)); }
@container (max-width: 700px) { .fa-tm { display: none; } }
.fa.bare .fa-ctl { display: none; } .fa.bare { background: var(--card); padding-bottom: 14px; } .fa.bare .fa-cap { padding: 0 4.4%; font-size: 26px; min-height: 0; }`;
  document.head.appendChild(st0);
}
root.classList.add('fa');
root.innerHTML = `<div class="fa-stage" aria-label="Animated explainer: how BLOB-Q quantizes Qwen3.8-27B by measuring damage at the output instead of error in the weights" role="img">
  <canvas></canvas>
  <ol class="fa-steps" aria-hidden="true">
    <li><i>1</i><span>Group</span></li>
    <li><i>2</i><span>Measure</span></li>
    <li><i>3</i><span>Solve</span></li>
  </ol>
  <button class="fa-big" type="button" aria-label="Play film"><svg viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z"/></svg></button>
</div>
<p class="fa-cap" aria-live="off"><span></span></p>
<div class="fa-ctl">
  <button class="fa-pp" type="button" aria-label="Play"><svg viewBox="0 0 20 20"><path d="M6 4l11 6-11 6z"/></svg></button>
  <div class="fa-bar" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="39.5" aria-valuenow="0">
    <div class="fa-track"><div class="fa-fill"></div></div>
    <div class="fa-knob"></div>
  </div>
  <span class="fa-scn"></span>
  <span class="fa-tm"></span>
  <button class="fa-fs" type="button" aria-label="Full screen" title="Full screen"><svg viewBox="0 0 20 20"><path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5"/></svg></button>
</div>`;

/* ---------- data ---------- */
/* Real data only. Size in GB of one group at 3/4/5 bits, by kind; ALLOC = the bits of the 32 groups in the shipped file. */
var GB = [[.2769, .3928, .4427], [.1055, .1303, .1687], [.6197, .7657, .9909], [.3033, .3747, .4849]];
var ALLOC = '43334333534443443333334433343344';
/* KL at the all-4-bit start (measured), and the increase the solver predicts for the shipped mix */
var BASEK = 0.034459, PRED = .019;
/* the two sensitivities the report gives, as multiples of the average group */
var PROBES = [{ g: 0, t: 10.7, x: '2.2×', dev: .42, p: .55 }, { g: 23, t: 12.55, x: '4.4×', dev: .95, p: 1 }];
var KN = ['attention in', 'attention out', 'FFN up', 'FFN down'];
var KS = ['attn in', 'attn out', 'FFN up', 'FFN down'];
var SEGL = ['1–8', '9–16', '17–24', '25–32', '33–40', '41–48', '49–56', '57–64'];

/* ---------- math ---------- */
function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
function sat(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function lerp(a, b, p) { return a + (b - a) * p; }
function seg(t, a, b) { return sat((t - a) / (b - a)); }
function eio(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
function eo(p) { return 1 - Math.pow(1 - p, 3); }
function E(t, a, b) { return eio(seg(t, a, b)); }
function EO(t, a, b) { return eo(seg(t, a, b)); }

var G = ALLOC.split('').map(function (b, g) {
  var k = g >> 3;
  return { g: g, k: k, c: g & 7, r: 3 - k, gb: GB[k], bits: +b, p: 0 };
});
PROBES.forEach(function (e) { G[e.g].p = e.p; });

/* ---------- timeline ---------- */
var INS = 10.06, INL = 6, CUT0 = 27, CUT1 = 32.5, DUR = 39 + INL - (CUT1 - CUT0);
var EV = -1;                                /* local time of the inserted llama.cpp scene, -1 outside it; set by render() */
var SC = [
  { t0: 0,          step: 0,   title: 'The problem',    cap: 'Qwen3.8-27B is 54.7 GB of weights. The laptop has 24 GB.' },
  { t0: 4.5,        step: 1,   title: '1 · Group',      cap: 'Cut it into 32 groups. Which of them can give up a bit?' },
  { t0: 10,         step: 1.5, title: 'llama.cpp auto', cap: 'llama.cpp auto mixes bits too, but it scores each tensor by the error in its weights.' },
  { t0: 10 + INL,   step: 2,   title: '2 · Measure',    cap: 'BLOB-Q scores damage at the output: swap one group, run the whole model, compare.' },
  { t0: 14.4 + INL, step: 2,   title: '2 · Measure',    cap: 'Each of the 32 groups is tried at 3 bits and at 5.' },
  { t0: 19 + INL,   step: 3,   title: '3 · Solve',      cap: 'The damage adds up across groups, so dynamic programming finds the best mix.' },
  { t0: CUT0 + INL, step: 4,   title: 'Result',         cap: 'Measure at the output, and the size vs. quality frontier moves.' }
];
function sceneIdx(t) { var i = SC.length - 1; while (i > 0 && t < SC[i].t0) i--; return i; }

/* step 2: two slow probes, then every remaining swap in a wave across the layers. swapAt = [how far down to 3 bits, how far up to 5] */
var SW = [];
G.slice().sort(function (a, b) { return a.c - b.c || b.r - a.r; }).forEach(function (q, i) { SW[q.g] = 14.7 + i * .105; });
function probeOf(g) { return g === 0 ? PROBES[0] : g === 23 ? PROBES[1] : null; }
function swapAt(g, t) {
  if (t < 10.6 || t > 19) return [0, 0];
  var e = probeOf(g), u = SW[g], dn = e ? E(t, e.t, e.t + .35) * (1 - E(t, e.t + 1.4, e.t + 1.7)) : E(t, u, u + .18) * (1 - E(t, u + .28, u + .42));
  return [dn, E(t, u + .42, u + .58) * (1 - E(t, u + .7, u + .85))];
}
/* step 3: drop order (left to right in the figure), then the single upgrade */
var dropT = {};
G.filter(function (q) { return q.bits === 3; }).sort(function (a, b) { return a.c - b.c || b.r - a.r; })
  .forEach(function (q, i) { dropT[q.g] = 20.4 + i * .2; });
var UP0 = 24.7, UP1 = 25.3, UPG = 8;
var SAVE_TOT = 0;
G.forEach(function (q) { if (q.bits === 3) SAVE_TOT += q.gb[1] - q.gb[0]; if (q.bits === 5) SAVE_TOT -= q.gb[2] - q.gb[1]; });


function loafProg(t) { var s = 0; for (var i = 0; i < 64; i++) s += E(t, .5 + i * .03, 1 + i * .03); return s / 64; }
function dropP(g, t) { return dropT[g] == null ? 0 : E(t, dropT[g], dropT[g] + .5); }
function sizeAt(t) {
  if (t < 5) return 54.7 * loafProg(t);
  if (t < 6) return lerp(54.7, 15.31, E(t, 5, 6));
  if (t < 20) return 15.31;
  var s = 0;
  for (var g = 0; g < 32; g++) if (dropT[g] != null) s += (G[g].gb[1] - G[g].gb[0]) * dropP(g, t);
  s -= (G[UPG].gb[2] - G[UPG].gb[1]) * E(t, UP0, UP1);
  return 15.31 - (15.31 - 13.37) * s / SAVE_TOT;
}
/* both ends are real; in between the counter simply follows the file size */
function predAt(t) { return BASEK + PRED * (15.31 - sizeAt(Math.max(t, 20))) / (15.31 - 13.37); }
function barState(g, t) {
  var q = G[g], sw = swapAt(g, t), p4 = 1 - sw[0], p5 = sw[1], e = probeOf(g), col = e ? E(t, e.t + .7, e.t + 1.1) : 0;
  p4 *= 1 - dropP(g, t);
  if (g === UPG) p5 += E(t, UP0, UP1);
  var solid = 1;
  return { p4: sat(p4), p5: sat(p5), col: col, solid: solid };
}

/* ---------- canvas, theme ---------- */
var stage = root.querySelector('.fa-stage');
var cv = stage.querySelector('canvas');
var ctx = cv.getContext('2d');
var W = 1600, H = 900, S = 1, DPR = 1, C = false, FONT = 'sans-serif';
var TH = null, thKey = '';
var VARS = ['bg', 'card', 'fg', 'text', 'muted', 'line', 'accent', 'soft', 'onaccent'];

function parseCol(s) {
  s = s.trim(); var m;
  if (s.charAt(0) === '#') {
    s = s.slice(1);
    if (s.length === 3) s = s.replace(/./g, '$&$&');
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  }
  m = s.match(/[\d.]+/g);
  return m ? [+m[0], +m[1], +m[2]] : [128, 128, 128];
}
function mix(a, b, p) { return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p]; }
function css(c, a) { return 'rgba(' + (c[0] + .5 | 0) + ',' + (c[1] + .5 | 0) + ',' + (c[2] + .5 | 0) + ',' + (a == null ? 1 : a) + ')'; }
function readTheme() {
  var cs = getComputedStyle(root), key = '', i, v = {};
  for (i = 0; i < VARS.length; i++) { v[VARS[i]] = cs.getPropertyValue('--' + VARS[i]); key += v[VARS[i]]; }
  var ff = getComputedStyle(document.body).fontFamily || 'sans-serif';
  key += ff;
  if (key === thKey) return;
  thKey = key; FONT = ff; TH = {};
  for (i = 0; i < VARS.length; i++) TH[VARS[i]] = parseCol(v[VARS[i]]);
  TH.dark = (TH.bg[0] * .3 + TH.bg[1] * .59 + TH.bg[2] * .11) < 110;
  TH.neutral = mix(TH.card, TH.fg, TH.dark ? .17 : .2);
  TH.muted = mix(TH.muted, TH.text, .45);
  TH.floor = mix(TH.card, TH.fg, TH.dark ? .06 : .045);
  TH.hair = mix(TH.card, TH.fg, .22);
}
function topOf(c) { return TH.dark ? mix(c, [255, 255, 255], .13) : mix(c, [255, 255, 255], .45); }
function sideOf(c) { return TH.dark ? mix(c, [0, 0, 0], .36) : mix(c, [0, 0, 0], .22); }

function resize() {
  var w = stage.clientWidth || 800;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  var pw = Math.round(w * DPR), ph = Math.round(w * 9 / 16 * DPR);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  S = w / W; C = w < 620;
}
function F(d, minPx) { return Math.max(d, (minPx || 10) / S); }

/* text. o: a alpha, c colour, w weight, al align, tn tabular digits, mw max width (shrinks to fit) */
function T(s, x, y, size, o) {
  o = o || {};
  var a = o.a == null ? 1 : o.a;
  if (a <= .004) return 0;
  ctx.font = (o.w || 500) + ' ' + size + 'px ' + FONT;
  var w, i, ch;
  if (o.mw) { w = ctx.measureText(s).width; if (w > o.mw) { size *= o.mw / w; ctx.font = (o.w || 500) + ' ' + size + 'px ' + FONT; } }
  ctx.fillStyle = css(o.c || TH.text, a);
  ctx.textBaseline = 'alphabetic';
  if (!o.tn) {
    ctx.textAlign = o.al || 'left';
    ctx.fillText(s, x, y);
    return ctx.measureText(s).width;
  }
  var w0 = ctx.measureText('0').width, ws = [], tot = 0;
  for (i = 0; i < s.length; i++) { ch = s.charAt(i); w = ctx.measureText(ch).width; if (ch >= '0' && ch <= '9') w += (w0 - w) * .3; ws.push(w); tot += w; }
  var cx = o.al === 'right' ? x - tot : o.al === 'center' ? x - tot / 2 : x;
  ctx.textAlign = 'center';
  for (i = 0; i < s.length; i++) { ctx.fillText(s.charAt(i), cx + ws[i] / 2, y); cx += ws[i]; }
  return tot;
}
function rr(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
}
function line(x0, y0, x1, y1, c, a, lw) {
  if (a <= .004) return;
  ctx.strokeStyle = css(c, a); ctx.lineWidth = lw || 1.5;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}

/* ---------- 3D primitives (oblique: flat front, thin top + right side) ---------- */
var PX = 108, BW = 80, SL = 27, GAP = 3, RDX = 51, RDY = 128, DEPX = 7, DEPY = 16;

function hexPath(x, y, w, h, dx, dy) {
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.lineTo(x + dx, y - h - dy); ctx.lineTo(x + w + dx, y - h - dy);
  ctx.lineTo(x + w + dx, y - dy); ctx.lineTo(x + w, y); ctx.closePath();
}
function box3(x, y, w, h, dx, dy, c, a, edge) {
  if (a <= .004 || h <= 0) return;
  ctx.globalAlpha = a;
  ctx.fillStyle = css(c); hexPath(x, y, w, h, dx, dy); ctx.fill();
  ctx.fillStyle = css(topOf(c));
  ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + dx, y - h - dy); ctx.lineTo(x + w + dx, y - h - dy); ctx.lineTo(x + w, y - h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = css(sideOf(c));
  ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w + dx, y - dy); ctx.lineTo(x + w + dx, y - h - dy); ctx.lineTo(x + w, y - h); ctx.closePath(); ctx.fill();
  if (edge) { ctx.globalAlpha = a * .5; ctx.fillRect(x, y - edge, w, edge); }
  ctx.globalAlpha = 1;
}
/* a bar = stacked slabs. P = presence of slabs 0..4 */
function stack(sx, sy, s, P, c, a, gap) {
  for (var i = 0; i < 5; i++) {
    var p = P[i]; if (p <= .004) continue;
    var lift = (1 - p) * (i === 4 ? 52 : 34);
    box3(sx, sy - (i * SL + lift) * s, BW * s, (SL - gap) * s, DEPX * s, DEPY * s, c, a * p, Math.max(1.6 * s, .9 / S));
  }
}
function barXY(q, cam, rdx, rdy) { return [cam.x + (q.c * PX + q.r * rdx) * cam.s, cam.y - q.r * rdy * cam.s]; }
/* orange = a group that keeps its bits; the two most sensitive ones are marked as soon as they are measured */
function sensCol(q, k, t) { return mix(TH.neutral, TH.accent, Math.max(q.p * k, q.bits === 5 ? .7 * E(t, UP0, UP1) : q.bits === 4 ? .3 * E(t, 21, 24) : 0)); }

/* ---------- layout + camera ---------- */
var L = {};
function layout() {
  L = C ? { ox: 256, rx0: 60, rx1: 1150, px0: 1290, px1: 1545, mx: 56 }
        : { ox: 230, rx0: 230, rx1: 1226, px0: 1262, px1: 1540, mx: 90 };
}
function camera(t) {
  var a = C ? { s: 1.3, x: 222, y: 800 } : { s: 1.4, x: 180, y: 790 }, b0 = { s: 1.25, x: 190, y: 665 }, b = { s: 1, x: L.ox, y: 800 }, d = { s: .8, x: 700, y: C ? 750 : 770 }, r = { s: .46, x: 90, y: 560 };
  var k0 = E(t, 4.5, 5.4), k1 = E(t, 7.4, 8.6), k2 = 0, k3 = E(t, 32.5, 33.4);
  var c = { s: lerp(a.s, b0.s, k0), x: lerp(a.x, b0.x, k0), y: lerp(a.y, b0.y, k0) };
  c = { s: lerp(c.s, b.s, k1), x: lerp(c.x, b.x, k1), y: lerp(c.y, b.y, k1) };
  c = { s: lerp(c.s, d.s, k2), x: lerp(c.x, d.x, k2), y: lerp(c.y, d.y, k2) };
  return { s: lerp(c.s, r.s, k3), x: lerp(c.x, r.x, k3), y: lerp(c.y, r.y, k3) };
}

/* ---------- ruler: model size against the laptop's memory ---------- */
function ruler(t) {
  var k = E(t, 4.5, 5.4);
  var x0 = lerp(70, L.rx0, k), x1 = lerp(1530, L.rx1, k), y = lerp(C ? 326 : 290, 150, k), h = lerp(26, 20, k);
  var mx = lerp(54.7, 24, E(t, 5.6, 6.5));
  var size = sizeAt(t), a = E(t, .2, .7);
  function X(gb) { return x0 + (x1 - x0) * gb / mx; }
  var xl = X(24), xs = X(size);

  /* laptop box */
  ctx.globalAlpha = a;
  rr(x0, y, xl - x0, h, h / 2); ctx.fillStyle = css(mix(TH.card, TH.fg, .06)); ctx.fill();
  ctx.save(); rr(x0, y, xl - x0, h, h / 2); ctx.clip();
  ctx.fillStyle = css(mix(TH.card, TH.fg, .74)); ctx.fillRect(x0, y, Math.min(xs, xl) - x0, h);
  /* over budget */
  var ba = E(t, 19.3, 19.9), xb = X(13.3);
  if (ba > 0 && xs > xb) { ctx.globalAlpha = a * ba * sat((size - 13.37) / .2); ctx.fillStyle = css(TH.accent); ctx.fillRect(xb, y, xs - xb, h); }
  ctx.restore();
  ctx.globalAlpha = a;
  /* overflow beyond the laptop */
  if (xs > xl + .5) {
    ctx.save(); ctx.beginPath(); ctx.rect(xl, y, xs - xl, h); ctx.clip();
    ctx.fillStyle = css(mix(TH.card, TH.fg, .1)); ctx.fillRect(xl, y, xs - xl, h);
    ctx.strokeStyle = css(mix(TH.card, TH.fg, .55)); ctx.lineWidth = 2.2; ctx.beginPath();
    for (var hx = xl - h; hx < xs + h; hx += 11) { ctx.moveTo(hx, y + h + 2); ctx.lineTo(hx + h + 4, y - 2); }
    ctx.stroke(); ctx.restore();
    line(xl, y - 7, xl, y + h + 7, TH.fg, 1, 2.5);
  }
  ctx.globalAlpha = 1;

  /* labels */
  var fs = F(20);
  T(C ? '24 GB laptop' : '24 GB laptop memory', xl, y - 13, fs, { al: 'right', c: TH.muted, w: 600, a: a * E(t, .8, 1.3) });
  T('does not fit', (xl + Math.max(xs, xl + 200)) / 2, y + h + fs + 12, F(22), { al: 'center', c: TH.fg, w: 700, a: E(t, 2.7, 3.2) * (1 - E(t, 4.9, 5.3)) });

  /* title that settles into the ruler label */
  var tfs = lerp(56, F(22), k), ta = E(t, .1, .6);
  var tw = T('Qwen3.8-27B', lerp(70, L.rx0, k), lerp(C ? 222 : 170, y - 13, k), tfs, { c: mix(TH.fg, TH.muted, k), w: k < .5 ? 800 : 600, a: ta * (C ? 1 - E(t, 4.5, 5) : 1) });
  if (!C) T(' weights', L.rx0 + tw, y - 13, tfs, { c: TH.muted, w: 600, a: E(t, 6.3, 6.8) });

  /* budget marker comes down onto the track */
  if (ba > 0) {
    var off = (1 - ba) * 46;
    line(xb, y - 22 - off, xb, y + h + 9 - off, TH.accent, ba, 3.5);
    ctx.fillStyle = css(TH.accent, ba); ctx.beginPath(); ctx.arc(xb, y - 22 - off, 5.5, 0, 6.2832); ctx.fill();
    T('size budget', xb, y + h + fs + 12, fs, { al: 'center', c: TH.fg, w: 600, a: ba * (1 - (C ? E(t, 35.2, 35.6) : 0)) });
  }
  /* Q4_K_M reference marker (result) */
  var qa = E(t, 35.4, 36);
  if (qa > 0) {
    var xq = X(16.81), xe = X(13.37);
    line(xq, y - 8, xq, y + h + 9, TH.muted, qa, 2.5);
    T('Q4_K_M · 16.81 GB', xq - 2, y + h + fs + 12, fs, { c: TH.muted, w: 600, a: qa });
    var bx1 = lerp(xe, xq, eo(qa));
    line(xe + 3, y - 15, bx1, y - 15, TH.fg, qa, 2); line(xe + 3, y - 21, xe + 3, y - 9, TH.fg, qa, 2); line(bx1, y - 21, bx1, y - 9, TH.fg, qa, 2);
    T(C ? '−20%' : '20% smaller', (xe + xq) / 2, y - 28, fs, { al: 'center', c: TH.fg, w: 700, a: qa });
  }
}
function readout(t) {
  var k = E(t, 4.5, 5.4), x = 1540, y = lerp(236, 172, k), fs = lerp(80, 68, k), a = E(t, .4, .9);
  var v = sizeAt(t), s = v >= 20 ? v.toFixed(1) : v.toFixed(2);
  var w2 = T(' GB', x, y, F(fs * .46, 9), { al: 'right', c: TH.muted, w: 700, a: a });
  T(s, x - w2, y, fs, { al: 'right', tn: true, w: 800, c: TH.fg, a: a });
  var ly = y - fs * .8 - 12, lf = F(21), mw = C ? 520 : 300;
  T('full-precision weights', x, ly, lf, { al: 'right', c: TH.muted, w: 600, a: a * (1 - E(t, 5.3, 5.6)) });
    T('all 4-bit', x, ly, lf, { al: 'right', c: TH.muted, w: 600, a: E(t, 5.7, 6.1) * (1 - E(t, 20.2, 20.6)), mw: mw });
  T('mixed bits', x, ly, lf, { al: 'right', c: TH.muted, w: 600, a: E(t, 20.6, 21) * (1 - E(t, 25.4, 25.8)), mw: mw });
  T(C ? '3.91 bits/weight' : '3.91 bits per weight', x, ly, lf, { al: 'right', c: TH.fg, w: 600, a: E(t, 25.8, 26.3), mw: mw });
}

/* ---------- the model: loaf of 64 layers, then 32 bars ---------- */
function loaf(t, cam) {
  var grp = E(t, 6.4, 7.4), gapS = lerp(0, GAP, E(t, 6, 6.5)), s = cam.s, c = TH.neutral;
  for (var r = 3; r >= 0; r--) {
    for (var i = 0; i < 64; i++) {
      var a = E(t, .5 + i * .03, 1 + i * .03); if (a <= 0) continue;
      var x = lerp(i * 13.5, (i >> 3) * PX + (i & 7) * 10, grp), w = lerp(11.2, 10.5, grp);
      var sx = cam.x + (x + r * DEPX) * s, sy = cam.y - r * DEPY * s;
      if (t < 6) {
        var h = lerp(200, 4 * SL, E(t, 5 + i * .006, 5.6 + i * .006)) * (.25 + .75 * eo(a));
        box3(sx, sy, w * s, h * s, DEPX * s, DEPY * s, c, a);
      } else {
        for (var j = 0; j < 4; j++) box3(sx, sy - j * SL * s, w * s, (SL - gapS) * s, DEPX * s, DEPY * s, c, 1, gapS > 0 ? Math.max(1.6 * s, .9 / S) * gapS / GAP : 0);
      }
    }
  }
  var la = E(t, 2.4, 3) * (1 - E(t, 4.5, 4.9)), fs = F(22), ly = cam.y + fs + 22, xr = cam.x + (864 + 21) * s;
  T('layer 1', cam.x, ly, fs, { c: TH.muted, w: 600, a: la });
  T('layer 64', xr, ly, fs, { c: TH.muted, w: 600, a: la, al: 'right' });
  T('shallow → deep', (cam.x + xr) / 2, ly, fs, { c: TH.muted, a: la, al: 'center' });
}

function block(t, cam, alpha) {
  var sp = E(t, 7.4, 8.6), rdx = lerp(DEPX, RDX, sp), rdy = lerp(DEPY, RDY, sp), s = cam.s, r, c, q, xy, st;
  /* floor strips */
  if (sp > 0) {
    ctx.fillStyle = css(TH.floor, sp * alpha);
    for (r = 3; r >= 0; r--) {
      var fx = cam.x + r * rdx * s, fy = cam.y - r * rdy * s, wd = 7 * PX + BW;
      ctx.beginPath();
      ctx.moveTo(fx + (-14 - 3) * s, fy + 7 * s); ctx.lineTo(fx + (wd + 14 - 3) * s, fy + 7 * s);
      ctx.lineTo(fx + (wd + 14 + 10) * s, fy - 23 * s); ctx.lineTo(fx + (-14 + 10) * s, fy - 23 * s);
      ctx.closePath(); ctx.fill();
    }
  }
  for (r = 3; r >= 0; r--) {
    for (c = 0; c < 8; c++) {
      q = G[(3 - r) * 8 + c]; st = barState(q.g, t); xy = barXY(q, cam, rdx, rdy);
      if (st.solid < 1) {
        var gh = (q.bits * SL - GAP) * s;
        hexPath(xy[0], xy[1], BW * s, gh, DEPX * s, DEPY * s);
        ctx.fillStyle = css(TH.fg, .035 * (1 - st.solid) * alpha); ctx.fill();
        ctx.strokeStyle = css(TH.fg, .3 * (1 - st.solid) * alpha); ctx.lineWidth = 1.4; ctx.stroke();
      }
      if (st.solid > 0) stack(xy[0], xy[1], s, [1, 1, 1, st.p4, st.p5], sensCol(q, st.col, t), alpha * st.solid, GAP);
    }
  }
}

/* a next-token distribution: outline = reference, fill = the squeezed model. dev 0..1+ bends the fill away from the outline (shape is schematic) */
var DR = [.3, .92, .52, .2, .66, .14, .4, .1], DD = [.16, -.34, .24, .1, -.24, .14, .18, .1];
function outDist(x, y, w, h, dev, a, dead) {
  var n = DR.length, bw = w / n, i, r, v, lo, hi; if (a <= .004) return;
  for (i = 0; i < n; i++) {
    r = DR[i] * h; v = clamp(DR[i] + DD[i] * dev, .03, 1) * h; lo = Math.min(r, v); hi = Math.max(r, v);
    if (!dead) {
      ctx.fillStyle = css(mix(TH.card, TH.fg, .28), a); ctx.fillRect(x + i * bw + 2, y - lo, bw - 5, lo);
      if (hi - lo > .5) { ctx.fillStyle = css(TH.accent, a * (v > r ? 1 : .45)); ctx.fillRect(x + i * bw + 2, y - hi, bw - 5, hi - lo); }
    }
    ctx.strokeStyle = css(TH.fg, a * (dead ? .35 : .75)); ctx.lineWidth = 1.6; if (dead) ctx.setLineDash([4, 5]);
    ctx.strokeRect(x + i * bw + 2, y - r, bw - 5, r); ctx.setLineDash([]);
  }
  line(x, y, x + w, y, TH.fg, a * (dead ? .35 : .75), 1.6);
}
/* llama.cpp auto: a caliper on one column of tensors at a time; the output is never looked at */
function caliper(cam) {
  if (EV < 0) return;
  var s = cam.s, a = E(EV, .5, .9) * (1 - E(EV, 4.1, 4.5)), pos = lerp(-.4, 7.4, seg(EV, .7, 4.2)), r, c;
  if (a <= 0) return;
  for (r = 3; r >= 0; r--) for (c = 0; c < 8; c++) {
    var k = a * sat(1.25 - Math.abs(pos - c)); if (k <= .01) continue;
    var x = cam.x + (c * PX + r * RDX) * s, y = cam.y - r * RDY * s, h = (4 * SL - GAP) * s;
    hexPath(x - 4, y + 4, BW * s + 4, h + 4, DEPX * s + 4, DEPY * s + 4);
    ctx.strokeStyle = css(TH.fg, k * .85); ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
  }
}
function localPanel() {
  if (EV < 0) return;
  var x0 = L.px0, x1 = L.px1, w = x1 - x0, a = E(EV, .3, .8) * (1 - E(EV, 5.5, 5.9)), i; if (a <= 0) return;
  T(C ? 'weight error' : 'error in the weights', x0, C ? 318 : 290, F(21), { c: TH.fg, w: 700, a: a, mw: w + 20 });
  /* smooth weights against their rounded copy; the gap is what gets scored */
  var y0 = C ? 410 : 392, h = 62, n = 9, sw = w / n, ph = Math.max(0, EV - .7) * .9;
  function f(u) { return Math.sin(u * 5.2 + ph) * .62 + Math.sin(u * 11 + 1 + ph * .7) * .3; }
  for (i = 0; i < n; i++) {
    var q = Math.round(f((i + .5) / n) * 2) / 2, j;
    ctx.beginPath(); ctx.moveTo(x0 + i * sw, y0 - q * h);
    for (j = 0; j <= 6; j++) ctx.lineTo(x0 + (i + j / 6) * sw, y0 - f((i + j / 6) / n) * h);
    ctx.lineTo(x0 + (i + 1) * sw, y0 - q * h); ctx.closePath(); ctx.fillStyle = css(mix(TH.card, TH.fg, .3), a); ctx.fill();
    line(x0 + i * sw, y0 - q * h, x0 + (i + 1) * sw, y0 - q * h, TH.fg, a * .8, 2.4);
  }
  ctx.beginPath(); for (i = 0; i <= 60; i++) ctx[i ? 'lineTo' : 'moveTo'](x0 + w * i / 60, y0 - f(i / 60) * h);
  ctx.strokeStyle = css(TH.fg, a * .45); ctx.lineWidth = 1.6; ctx.stroke();
  var b = a * E(EV, 2.4, 3);
  T('model output', x0, 566, F(21), { c: TH.muted, w: 700, a: b, mw: w + 20 });
  outDist(x0, 690, w, 96, 0, b, true);
  T('not in the score', x0, 690 + F(21) + 14, F(21), { c: TH.fg, w: 700, a: a * E(EV, 3.2, 3.7), mw: w + 20 });
}
/* BLOB-Q: outline the group being swapped and send its effect through the model to the output */
function probes(t, cam) {
  if (t < 10.6 || t > 18.7) return;
  var s = cam.s, tx = L.px0 - 14, ty = C ? 400 : 380;
  G.forEach(function (q) {
    var e = probeOf(q.g), sw = swapAt(q.g, t), on = Math.max(sw[0], sw[1]), xy = barXY(q, cam, RDX, RDY), t0 = e && t < 14.6 ? e.t + .3 : SW[q.g] + .1, d = e && t < 14.6 ? .7 : .5, u = (t - t0) / d, k;
    if (on > .01) {
      hexPath(xy[0] - 4, xy[1] + 4, BW * s + 4, (4 * SL - GAP) * s + 4, DEPX * s + 4, DEPY * s + 4);
      ctx.strokeStyle = css(TH.fg, on * .85); ctx.lineWidth = 2.8; ctx.lineJoin = 'round'; ctx.stroke();
    }
    if (u <= 0 || u >= 1) return;
    var sx = xy[0] + (BW + 4) * s, sy = xy[1] - 2 * SL * s, R = 5 + 7 * q.p;
    for (k = 9; k >= 0; k--) {
      var v = eio(Math.max(0, u - k * .022)), x = lerp(sx, tx, v), y = lerp(sy, ty, v * v);
      ctx.fillStyle = css(TH.accent, (1 - k / 10) * sat((1 - u) * 6) * (k ? .5 : 1)); ctx.beginPath(); ctx.arc(x, y, R * (1 - k * .07), 0, 6.2832); ctx.fill();
    }
  });
}
function measurePanel(t) {
  var x0 = L.px0, pw = L.px1 - x0, a = E(t, 10.2, 10.7) * (1 - E(t, 19.05, 19.45)), dev = 0; if (a <= 0) return;
  PROBES.forEach(function (e) {
    var k = E(t, e.t + .85, e.t + 1.15) * (1 - E(t, e.t + 1.55, e.t + 1.8)), b = a * E(t, e.t + .9, e.t + 1.2) * (1 - E(t, e.t + 1.6, e.t + 1.85)); dev += e.dev * k;
    T(e.x, x0 - 4, C ? 610 : 596, 128, { c: TH.fg, w: 800, a: b, tn: true, mw: pw + 30 });
    T('the damage of', x0, C ? 676 : 640, F(24, 10), { c: TH.text, w: 600, a: b, mw: pw + 20 }); T('an average group', x0, C ? 724 : 672, F(24, 10), { c: TH.text, w: 600, a: b, mw: pw + 20 });
  });
  var w = E(t, 14.6, 14.9) * (1 - E(t, 18.4, 18.8)); dev += w * (.22 + .16 * Math.sin(t * 9));
  T('model output', x0, C ? 318 : 290, F(21), { c: TH.fg, w: 700, a: a, mw: pw + 20 });
  outDist(x0, C ? 440 : 420, pw, C ? 88 : 100, dev, a, false);
}

function blockLabels(t, cam) {
  var out = 1 - E(t, 32.5, 32.9), s = cam.s, i;
  var ra = E(t, 8, 8.6) * out, fs = F(22, 9.5);
  if (ra > 0) for (i = 0; i < 4; i++) {
    var r = 3 - i;
    T((C ? KS : KN)[i], cam.x + (r * RDX - 18) * s, cam.y - (r * RDY + 40) * s, fs, { al: 'right', c: TH.text, w: 600, a: ra });
  }
  var aa = E(t, 7, 7.6) * out, af = F(20, 9.5);
  if (aa > 0) {
    if (C) T('layers 1 → 64', cam.x, cam.y + af + 22, af, { c: TH.muted, w: 600, a: aa });
    else {
      for (i = 0; i < 8; i++) T(SEGL[i], cam.x + (i * PX + BW / 2) * s, cam.y + af + 16, af, { al: 'center', c: TH.muted, w: 600, a: aa * E(t, 7 + i * .05, 7.5 + i * .05), tn: true });
      T('layers', cam.x - 18 * s, cam.y + af + 16, af, { al: 'right', c: TH.muted, a: aa });
    }
  }
}

/* ---------- right-hand panel ---------- */
function panel(t) {
  var x0 = L.px0, x1 = L.px1, pw = x1 - x0, a, i;

  /* step 1: 32 groups */
  a = E(t, 8.6, 9.1) * (1 - E(t, 9.7, 10.05));
  if (a > 0) {
    var dy = (1 - a) * 14;
    T('32', x0 - 4, 470 + dy, 168, { c: TH.fg, w: 800, a: a, tn: true });
    T('groups', x0, 522 + dy, F(34), { c: TH.fg, w: 700, a: a });
  }

  measurePanel(t);

  /* step 3: predicted distortion + tally */
  a = E(t, 19.5, 20) * (1 - E(t, 32.5, 32.9));
  if (a > 0) {
    var pk = predAt(t), by = C ? 432 : 392;
    T('predicted KL', x0, C ? 318 : 290, F(21), { c: TH.muted, w: 600, a: a, mw: pw + 30 });
    T(pk.toFixed(3), x0 - 2, by - 26, C ? 84 : 88, { c: TH.fg, w: 800, a: a, tn: true });
    if (C) {
    var bx = function (v) { return x0 + pw * v / .06; };
    ctx.fillStyle = css(mix(TH.card, TH.fg, .1), a); ctx.fillRect(x0, by, pw, 14);
    ctx.fillStyle = css(mix(TH.card, TH.fg, .5), a); ctx.fillRect(x0, by, bx(BASEK) - x0, 14);
    ctx.fillStyle = css(TH.accent, a); ctx.fillRect(bx(BASEK), by, Math.max(0, bx(pk) - bx(BASEK)), 14);
    var ma2 = a * E(t, 25.6, 26.1), mf = F(21);
    line(bx(.051), by - 6, bx(.051), by + 20, TH.fg, ma2, 3);
    if (C) mf = Math.min(mf, 9 / S);
    var mw2 = T('measured ', x0, by + 26 + mf, mf, { c: TH.muted, w: 600, a: ma2 });
    T('0.051', x0 + mw2, by + 26 + mf, mf, { c: TH.fg, w: 800, a: ma2, tn: true, mw: 1574 - x0 - mw2 });
    } else {
      var gx0 = x0 + 4, gx1 = x1 + 6, gy0 = 540, gy1 = 402, tt;
      var KXx = function (gb) { return gx0 + 14 + (gx1 - gx0 - 22) * (gb - 13.3) / 2.01; }, KY = function (v) { return gy0 - (gy0 - gy1) * (v - .022) / .036; };
      line(gx0, gy0, gx1, gy0, TH.hair, a, 1.5);
      ctx.save(); ctx.beginPath(); ctx.moveTo(KXx(sizeAt(20)), KY(predAt(20)));
      for (tt = 20.4; tt < Math.min(t, 24.6); tt += .05) ctx.lineTo(KXx(sizeAt(tt)), KY(predAt(tt)));
      if (t < 24.7) ctx.lineTo(KXx(sizeAt(t)), KY(pk));
      ctx.strokeStyle = css(TH.accent, a); ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
      T('all 4-bit', KXx(15.31), KY(BASEK) + 26, F(18), { al: 'right', c: TH.muted, w: 600, a: a });
      T('← smaller file', gx0, gy0 + F(18) + 9, F(18), { c: TH.muted, w: 600, a: a });
      var px = KXx(sizeAt(t)), py = KY(pk), ma2 = a * E(t, 25.6, 26.1), my = lerp(py, KY(.051), E(t, 25.6, 26.2));
      ctx.fillStyle = css(TH.card, a); ctx.beginPath(); ctx.arc(px, py, 9, 0, 6.2832); ctx.fill(); ctx.strokeStyle = css(TH.accent, a); ctx.lineWidth = 3.5; ctx.stroke();
      if (ma2 > 0) {
        ctx.fillStyle = css(TH.fg, ma2); ctx.beginPath(); ctx.arc(px, my, 7.5, 0, 6.2832); ctx.fill();
        var mw3 = T('measured ', px + 44, gy1 + 14, F(21), { c: TH.text, w: 600, a: ma2 });
        T('0.051', px + 44 + mw3, gy1 + 14, F(21), { c: TH.fg, w: 800, a: ma2, tn: true });
        line(px + 38, gy1 + 10, px + 11, my - 5, TH.fg, ma2 * .6, 1.5);
      }
    }
    /* tally */
    var n3 = 0; for (i = 0; i < 32; i++) if (dropT[i] != null && t >= dropT[i] + .25) n3++;
    var n5 = t >= UP0 + .3 ? 1 : 0, cnt = [n3, 32 - n3 - n5, n5], y0 = C ? 610 : 638, ph = C ? 66 : 58;
    for (i = 0; i < 3; i++) {
      var ty = y0 + i * ph, bits = i + 3;
      for (var j = 0; j < bits; j++) { ctx.fillStyle = css(mix(TH.card, TH.fg, cnt[i] ? .55 : .2), a); ctx.fillRect(x0, ty - j * 9 - 7, 30, 6.5); }
      T(String(cnt[i]), x0 + 104, ty, C ? 56 : 46, { c: cnt[i] ? TH.fg : TH.muted, w: 800, a: a, tn: true, al: 'right' });
      T((C ? '× ' : 'at ') + bits + '-bit', x0 + 118, ty, F(22, 9.5), { c: TH.muted, w: 600, a: a, mw: pw - 110 });
    }
  }
}

/* ---------- result ---------- */
function cnt(t, t0, d, a, b) { return lerp(a, b, eo(seg(t, t0, t0 + d))); }
/* [name, GB, KL against the Q4_K_M reference]; same numbers as ROWS in blobq-demo.js */
var PF = { iq3: ['IQ3_M', 12.768, .070237], auto: ['llama.cpp auto', 13.33, .059159], mix: ['Hand-mixed', 13.41, .060557], iq4: ['IQ4_XS', 15.309, .034459], us: ['BLOB-Q', 13.365, .050509] };
function result(t) {
  if (t < 32.6) return;
  var i, a = E(t, 32.65, 33.1), X0 = C ? 170 : 160, X1 = C ? 1530 : 940, Y0 = C ? 664 : 750, Y1 = C ? 336 : 340, g0 = 11.95, g1 = 15.65, k0 = .03, k1 = .074, lf = F(20, 10), nf = F(22, 11);
  function px(g) { return X0 + (g - g0) / (g1 - g0) * (X1 - X0); }
  function py(k) { return Y0 - (k - k0) / (k1 - k0) * (Y0 - Y1); }
  function dot(g, k, r, c, al) { if (al <= .004) return; ctx.beginPath(); ctx.arc(px(g), py(k), r + 3.5, 0, 6.2832); ctx.fillStyle = css(TH.card, al); ctx.fill(); ctx.beginPath(); ctx.arc(px(g), py(k), r, 0, 6.2832); ctx.fillStyle = css(c, al); ctx.fill(); }
  if (!C) T('Size vs. quality', 90, 262, 46, { c: TH.fg, w: 800, a: a });
  T(C ? 'Output drift (KL), lower is better' : 'Output drift (KL divergence), lower is better', C ? 70 : 90, C ? 284 : 302, lf, { c: TH.muted, w: 600, a: a });
  [.03, .04, .05, .06, .07].forEach(function (k) { line(X0, py(k), X1, py(k), TH.hair, a * (k === .03 ? 1 : .55), 1.5); T(k.toFixed(2), X0 - 14, py(k) + lf * .35, lf, { al: 'right', c: TH.muted, w: 500, a: a }); });
  [13, 14, 15].forEach(function (g) { T(g + ' GB', px(g), Y0 + lf + 12, lf, { al: 'center', c: TH.muted, w: 500, a: a }); });
  /* the frontier without BLOB-Q, then with it: the middle knee is pulled down as BLOB-Q lands */
  var u = E(t, 34.7, 35.6), old = [PF.iq3, PF.auto, PF.iq4], grow = E(t, 33.5, 34.3), kn = [lerp(PF.auto[1], PF.us[1], u), lerp(PF.auto[2], PF.us[2], u)], col = mix(TH.card, TH.fg, .5);
  if (u > 0) {
    ctx.beginPath(); old.forEach(function (q, i) { ctx[i ? 'lineTo' : 'moveTo'](px(q[1]), py(q[2])); }); ctx.lineTo(px(kn[0]), py(kn[1])); ctx.closePath();
    ctx.fillStyle = css(TH.accent, .16); ctx.fill();
  }
  if (grow > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(X0, Y1 - 40, (X1 - X0) * grow, Y0 - Y1 + 60); ctx.clip();
    ctx.beginPath(); old.forEach(function (q, i) { ctx[i ? 'lineTo' : 'moveTo'](px(q[1]), py(q[2])); });
    ctx.strokeStyle = css(col); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.setLineDash([9, 8]); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  if (u > 0) {
    ctx.beginPath(); ctx.moveTo(px(PF.iq3[1]), py(PF.iq3[2])); ctx.lineTo(px(kn[0]), py(kn[1])); ctx.lineTo(px(PF.iq4[1]), py(PF.iq4[2]));
    ctx.strokeStyle = css(TH.accent, sat(u * 5)); ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
  }
  var R = C ? 13 : 10, P = [['iq3', 16, -14, 'left', 33], ['auto', px(13.08) - px(13.33), lf * .5, 'right', 33.2], ['mix', 16, -12, 'left', 33.3], ['iq4', C ? 0 : -6, C ? -26 : -22, 'left', 33.5]];
  line(px(13.08) + 8, py(PF.auto[2]) + 2, px(13.33) - R - 6, py(PF.auto[2]), TH.muted, .7 * E(t, 33.2, 33.6), 1.5);
  P.forEach(function (q) { var v = PF[q[0]], al = E(t, q[4], q[4] + .4); dot(v[1], v[2], R, col, al); T(v[0], px(v[1]) + q[1], py(v[2]) + q[2], nf, { al: q[3], c: TH.text, w: 600, a: al }); });
  T('without BLOB-Q', px(14.1) + 16, py(.05) - 10, lf, { c: TH.muted, w: 600, a: E(t, 34, 34.5) });
  if (u > 0) {
    dot(kn[0], kn[1], C ? 20 : 16, TH.accent, sat(u * 5));
    T('BLOB-Q', px(PF.us[1]) - (C ? 30 : 26), py(PF.us[2]) + (C ? 50 : 38), C ? F(28, 14) : 36, { al: 'right', c: TH.fg, w: 800, a: E(t, 35.2, 35.7) });
  }
  var h = E(t, 35.4, 36), dy = (1 - h) * 20, pct = '−' + Math.round(cnt(t, 35.4, 1.1, 0, 15)) + '%';
  if (C) {
    T(pct, 66, 856, 132, { c: TH.fg, w: 800, a: h, tn: true });
    T('output drift,', 490, 806, F(22), { c: TH.fg, w: 700, a: h }); T('same size', 490, 854, F(22), { c: TH.fg, w: 700, a: h });
    a = E(t, 36, 36.6);
    T('20% smaller, 15% faster', 1530, 806, F(22), { al: 'right', c: TH.fg, w: 700, a: a }); T('than Q4_K_M', 1530, 854, F(22), { al: 'right', c: TH.fg, w: 700, a: a });
    return;
  }
  T(pct, 1036, 430 + dy, 200, { c: TH.fg, w: 800, a: h, tn: true });
  T('output drift vs llama.cpp auto,', 1044, 480 + dy, F(26), { c: TH.fg, w: 700, a: h, mw: 500 });
  T('at the same size and speed', 1044, 514 + dy, F(26), { c: TH.fg, w: 700, a: h, mw: 500 });
  var st = [['−20%', 'file size vs Q4_K_M', 36], ['+15%', 'speed vs Q4_K_M', 36.25]];
  for (i = 0; i < 2; i++) { a = E(t, st[i][2], st[i][2] + .6); T(st[i][0], 1044 + i * 256, 616, 52, { c: TH.fg, w: 800, a: a, mw: 236 }); T(st[i][1], 1044 + i * 256, 650, F(21), { c: TH.text, w: 600, a: a, mw: 236 }); }
  a = E(t, 36.5, 37.1); line(1044, 686, 1540, 686, TH.hair, a * .8, 1.5);
  T('Same task score: 262 vs 254 of 307', 1044, 728, F(22), { c: TH.text, w: 600, a: a, mw: 496 });
}


/* ---------- frame ---------- */
var ui = { i: -1, op: '', w: '', tm: '', st: '' };
var capEl = root.querySelector('.fa-cap span'), scnEl = root.querySelector('.fa-scn'), tmEl = root.querySelector('.fa-tm');
var fillEl = root.querySelector('.fa-fill'), knobEl = root.querySelector('.fa-knob'), barEl = root.querySelector('.fa-bar');
var stepEls = root.querySelectorAll('.fa-steps li');

function render(T0) {
  T0 = clamp(T0, 0, DUR);
  var t = T0 < INS ? T0 : T0 < INS + INL ? INS : T0 < CUT0 + INL ? T0 - INL : T0 - INL + CUT1 - CUT0;
  EV = T0 >= INS && T0 < INS + INL ? T0 - INS : -1;
  readTheme(); layout();
  ctx.setTransform(DPR * S, 0, 0, DPR * S, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';

  var cam = camera(t);
  ruler(t); readout(t);
  var ba = 1 - E(t, 32.5, 33);
  if (ba > 0) { if (t < 7.4) loaf(t, cam); else block(t, cam, ba); }
  caliper(cam);
  probes(t, cam);
  blockLabels(t, cam);
  panel(t); localPanel();
  result(t);

  /* DOM chrome: also a pure function of t */
  var i = sceneIdx(T0), sc = SC[i], te = i < SC.length - 1 ? SC[i + 1].t0 : DUR + 1, k;
  if (i !== ui.i) {
    ui.i = i; capEl.textContent = sc.cap; scnEl.textContent = sc.title;
    for (k = 0; k < stepEls.length; k++) stepEls[k].className = sc.step === k + 1 ? 'on' : sc.step > k + 1 ? 'done' : '';
  }
  var op = (i === 0 ? 1 : seg(T0, sc.t0, sc.t0 + .35)) * seg(te - T0, 0, .2);
  op = op.toFixed(2); if (op !== ui.op) { ui.op = op; capEl.style.opacity = op; }
  var w = (T0 / DUR * 100).toFixed(2) + '%';
  if (w !== ui.w) { ui.w = w; fillEl.style.width = w; knobEl.style.left = w; barEl.setAttribute('aria-valuenow', T0.toFixed(1)); }
  var tm = '0:' + ('0' + Math.floor(T0)).slice(-2) + ' / 0:' + Math.round(DUR);
  if (tm !== ui.tm) { ui.tm = tm; tmEl.textContent = tm; }
}
/* ---------- player ---------- */
var cur = 0, playing = false, wall0 = 0, film0 = 0, raf = 0, userPaused = false, poster = false;
var ppBtn = root.querySelector('.fa-pp'), bigBtn = root.querySelector('.fa-big');
var ICON = { play: 'M6 4l11 6-11 6z', pause: 'M5 4h3.6v12H5zM11.4 4H15v12h-3.6z', replay: 'M10 3.5V1L5.6 4.8 10 8.6V6a4.5 4.5 0 1 1-4.5 4.5H3A7 7 0 1 0 10 3.5z' };
function syncBtn() {
  var st = playing ? 'pause' : (cur >= DUR - .01 && !poster) ? 'replay' : 'play';
  if (st === ui.st) return; ui.st = st;
  ppBtn.querySelector('path').setAttribute('d', ICON[st]);
  ppBtn.setAttribute('aria-label', st === 'pause' ? 'Pause' : st === 'replay' ? 'Replay' : 'Play');
}
var touch = window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches, scrollAt = -1e9, skip = false;
if (touch) window.addEventListener('scroll', function () { scrollAt = performance.now(); }, { passive: true });
function frame() {
  if (!playing) return;
  /* phones: draw every other frame while the page is scrolling, so scrolling gets the time */
  if (touch && performance.now() - scrollAt < 160 && (skip = !skip)) { raf = requestAnimationFrame(frame); return; }
  cur = film0 + (performance.now() - wall0) / 1000;
  if (cur >= DUR) { cur = DUR; playing = false; render(cur); syncBtn(); return; }
  render(cur);
  raf = requestAnimationFrame(frame);
}
function play() {
  if (playing) return;
  if (poster) { poster = false; root.classList.remove('poster'); cur = 0; }
  if (cur >= DUR - .01) cur = 0;
  playing = true; film0 = cur; wall0 = performance.now(); syncBtn();
  raf = requestAnimationFrame(frame);
}
function pause() {
  if (!playing) return;
  playing = false; cancelAnimationFrame(raf); syncBtn();
}
function seek(t) {
  cur = clamp(+t || 0, 0, DUR);
  if (playing) { film0 = cur; wall0 = performance.now(); }
  render(cur); syncBtn();
}
function toggle() { if (playing) { userPaused = true; pause(); } else { userPaused = false; play(); } }

ppBtn.addEventListener('click', toggle);
bigBtn.addEventListener('click', function (e) { e.stopPropagation(); userPaused = false; play(); });
stage.addEventListener('click', toggle);

/* progress bar: ticks + scrubbing */
(function () {
  var track = root.querySelector('.fa-track');
  for (var i = 1; i < SC.length; i++) { var tk = document.createElement('i'); tk.className = 'fa-tick'; tk.style.left = (SC[i].t0 / DUR * 100) + '%'; track.appendChild(tk); }
  var drag = false, was = false;
  function at(e) { var r = barEl.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1) * DUR; }
  barEl.addEventListener('pointerdown', function (e) {
    drag = true; was = playing; pause(); if (poster) { poster = false; root.classList.remove('poster'); }
    try { barEl.setPointerCapture(e.pointerId); } catch (x) {}
    seek(at(e)); e.preventDefault();
  });
  barEl.addEventListener('pointermove', function (e) { if (drag) seek(at(e)); });
  function up() { if (!drag) return; drag = false; if (was && cur < DUR - .01) play(); else userPaused = true; }
  barEl.addEventListener('pointerup', up); barEl.addEventListener('pointercancel', up);
  barEl.addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { seek(cur + d); e.preventDefault(); }
    else if (e.key === ' ' || e.key === 'Enter') { toggle(); e.preventDefault(); }
    else if (e.key === 'Home') { seek(0); e.preventDefault(); }
    else if (e.key === 'End') { seek(DUR); e.preventDefault(); }
  });
})();

window.film = {
  duration: DUR,
  scenes: SC.map(function (s) { return { start: s.t0, title: s.title, caption: s.cap }; }),
  seek: seek, play: function () { userPaused = false; play(); }, pause: function () { userPaused = true; pause(); },
  get time() { return cur; }, get playing() { return playing; }
};

/* redraw on size / theme / font changes */
var fsBtn = root.querySelector('.fa-fs');
if (root.requestFullscreen) fsBtn.addEventListener('click', function () { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen(); }); else fsBtn.hidden = true;
function redraw() { resize(); render(cur); }
if (window.ResizeObserver) new ResizeObserver(redraw).observe(stage); else window.addEventListener('resize', redraw);
if (window.matchMedia) {
  var mq = matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) mq.addEventListener('change', redraw); else if (mq.addListener) mq.addListener(redraw);
}
if (window.MutationObserver) new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);

/* start-up */
var qs = /[?&]t=([\d.]+)/.exec(location.search);
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
resize();
if (qs) { userPaused = true; seek(parseFloat(qs[1])); }
else if (reduce) { userPaused = true; poster = true; root.classList.add('poster'); seek(DUR); }
else {
  seek(0);
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (es) {
      var vis = es[es.length - 1].intersectionRatio >= .4;
      if (vis) { if (!userPaused && !playing && cur < DUR - .01) play(); }
      else if (playing) pause();
    }, { threshold: [0, .4, .75] }).observe(stage);
  } else play();
}
};
