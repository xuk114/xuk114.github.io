// 会折射的玻璃（Liquid Glass）。KX.liquid(el, opt)：按元素的尺寸和圆角算出一张位移图，
// 用 SVG 滤镜把背后的画面在边缘弯折，再叠一点色散；中间保持磨砂，字才看得清。
// 只用在导航栏上（背后是真实的页面内容）；卡片的折射在 glassbg.js 里画，不走这里。
// backdrop-filter: url(#…) 目前只有 Chromium 内核会真的渲染。其他浏览器（含 iPhone 上的全部浏览器）保持 CSS 里的普通磨砂玻璃。
(function () {
  window.KX = window.KX || {};
  var NS = 'http://www.w3.org/2000/svg', seq = 0, host;
  var ua = navigator.userAgent, off = /[?&]noliquid\b/.test(location.search);
  var ok = !off && /Chrome\/\d/.test(ua) && !/iPhone|iPad|CriOS/.test(ua) && !(window.matchMedia && matchMedia('(prefers-reduced-transparency: reduce)').matches);

  // 边缘剖面：凸起的圆弧（squircle），x = 0 在最外沿、1 在斜面内侧。按折射定律算光线偏移的形状，再归一到最外沿 = 1
  function profile(n) {
    var N = 256, out = new Float32Array(N + 1), i;
    for (i = 0; i <= N; i++) {
      var x = Math.max(.05, i / N), u = 1 - x, h = Math.pow(1 - Math.pow(u, 4), .25), th = Math.atan(Math.pow(u, 3) / Math.pow(h, 3) * 1.6);
      out[i] = Math.tan(th - Math.asin(Math.sin(th) / n)) * (h + .35);
    }
    for (i = N; i >= 0; i--) out[i] /= out[0];
    return out;
  }
  // 位移图：R / G 通道存 x / y 方向的偏移（128 = 不动）；第二张图的透明度 = 磨砂的程度（中间 1，边缘 0）
  function maps(w, h, r, o) {
    var ext = o.flatTop ? r + o.bezel + 4 : 0; // flatTop：上边接着别的玻璃，把形状往上延长，上边缘就不弯折
    var q = o.res || 2, W = Math.max(2, Math.round(w * q)), H = Math.max(2, Math.round(h * q)), P = profile(1.5), Z = 1 - 1 / (o.zoom || 1), max = o.bend + Math.max(w, h) / 2 * Z;
    var c = document.createElement('canvas'), m = document.createElement('canvas'); c.width = m.width = W; c.height = m.height = H;
    var a = c.getContext('2d'), b = m.getContext('2d'), A = a.createImageData(W, H), B = b.createImageData(W, H), x, y;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var px = (x + .5) / q - w / 2, py = (y + .5) / q - h / 2 + ext / 2, sx = px < 0 ? -1 : 1, sy = py < 0 ? -1 : 1;
      var qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - (h + ext) / 2 + r, l, nx, ny, d;
      if (qx > 0 && qy > 0) { l = Math.sqrt(qx * qx + qy * qy) || 1; nx = qx / l; ny = qy / l; d = r - l; }
      else if (qx > qy) { nx = 1; ny = 0; d = r - qx; } else { nx = 0; ny = 1; d = r - qy; }
      var t = Math.max(0, Math.min(1, d / o.bezel)), v = t < 1 ? P[Math.round(t * 256)] * o.bend : 0, k = (y * W + x) * 4;
      A.data[k] = Math.round(127.5 - (nx * sx * v + px * Z) / max * 127.5); A.data[k + 1] = Math.round(127.5 - (ny * sy * v + py * Z) / max * 127.5); A.data[k + 2] = 128; A.data[k + 3] = 255;
      t = Math.max(0, Math.min(1, (d / o.bezel - .25) / .75)); B.data[k + 3] = Math.round(255 * t * t * (3 - 2 * t));
    }
    a.putImageData(A, 0, 0); b.putImageData(B, 0, 0);
    return { disp: c.toDataURL(), mask: m.toDataURL(), scale: max * 2 };
  }
  function node(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
  function build(id, w, h, r, o) {
    var M = maps(w, h, r, o), f = node('filter', { id: id, filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h, 'color-interpolation-filters': 'sRGB' });
    function add(tag, at) { f.appendChild(node(tag, at)); }
    var img = { x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none' };
    add('feImage', Object.assign({ href: M.disp, result: 'map' }, img));
    var src = o.edgeBlur ? 'src' : 'SourceGraphic'; if (o.edgeBlur) add('feGaussianBlur', { 'in': 'SourceGraphic', stdDeviation: o.edgeBlur, result: 'src' });
    if (o.fringe) { // 色散：红绿蓝三个通道偏移量略有不同，再加回一起
      ['1 0 0 0 0  0 0 0 0 0  0 0 0 0 0', '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0'].forEach(function (mx, i) {
        add('feDisplacementMap', { 'in': src, in2: 'map', scale: (M.scale * (1 + (1 - i) * o.fringe)).toFixed(2), xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + i });
        add('feColorMatrix', { 'in': 'd' + i, type: 'matrix', values: mx + '  0 0 0 1 0', result: 'c' + i });
      });
      add('feBlend', { 'in': 'c0', in2: 'c1', mode: 'screen', result: 'c01' }); add('feBlend', { 'in': 'c01', in2: 'c2', mode: 'screen', result: 'bent' });
    } else add('feDisplacementMap', { 'in': src, in2: 'map', scale: M.scale.toFixed(2), xChannelSelector: 'R', yChannelSelector: 'G', result: 'bent' });
    if (o.blur) {
      add('feGaussianBlur', { 'in': 'bent', stdDeviation: o.blur, edgeMode: 'duplicate', result: 'soft' });
      add('feImage', Object.assign({ href: M.mask, result: 'mask' }, img));
      add('feComposite', { 'in': 'soft', in2: 'mask', operator: 'in', result: 'mid' });
      add('feMerge', {}); var g = f.lastChild; g.appendChild(node('feMergeNode', { 'in': 'bent' })); g.appendChild(node('feMergeNode', { 'in': 'mid' }));
    }
    return f;
  }
  // 磨砂尽量用 before: 'blur(…)'（浏览器原生模糊，便宜）。blur 和 fringe 要在滤镜里多跑几遍，每帧贵好几毫秒，只适合短暂出现的小元素
  // opt：bezel 斜面宽度、bend 最外沿弯折多少 px、zoom 整体放大（透镜用）、blur 中间磨砂、edgeBlur 边缘磨砂、fringe 色散、grow 玻璃层比元素每边大多少、
  //      prop 写到哪个 CSS 变量、after 滤镜后面接的函数
  KX.liquid = function (el, opt) {
    if (!ok || !el) return false;
    if (!host) { host = node('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }); document.body.appendChild(host); }
    var o = Object.assign({ bezel: 22, bend: 22, blur: 8, fringe: 0, grow: 0, prop: '--lg', after: 'saturate(1.6)' }, opt), cur, tm, lw = 0, lh = 0;
    function run() {
      var w = Math.round(el.offsetWidth + o.grow * 2), h = Math.round(el.offsetHeight + o.grow * 2); if (w < 8 || h < 8 || (w === lw && h === lh)) return;
      lw = w; lh = h;
      var r = Math.min(parseFloat(getComputedStyle(el).borderBottomLeftRadius) || 0, w / 2, h / 2), oo = Object.assign({}, o, { bezel: Math.min(o.bezel, w / 2, h / 2) });
      var id = 'lg-' + (++seq), f = build(id, w, h, r, oo), old = cur; host.appendChild(f); cur = f;
      el.style.setProperty(o.prop, (o.before || '') + ' url(#' + id + ') ' + o.after);
      if (old) old.remove();
    }
    run();
    if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(tm); tm = setTimeout(run, lw ? 90 : 0); }).observe(el);
    return true;
  };
  KX.liquid.on = ok;
  // 宽度会变的元素（导航栏的透镜）：按 step 预先备好各档宽度的滤镜，滑动时只切换编号，不现算
  KX.liquidSizes = function (el, step, o, range) {
    if (!ok) return null;
    if (!host) { host = node('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }); document.body.appendChild(host); }
    var ids = {}, now;
    function make(w, h) { if (ids[w]) return; var id = 'lg-' + (++seq); host.appendChild(build(id, w, h, h / 2, o)); ids[w] = { url: 'url(#' + id + ') ' + (o.after || ''), maps: [].map.call(host.lastChild.querySelectorAll('feDisplacementMap'), function (m) { return [m, +m.getAttribute('scale')]; }) }; }
    function all() { var r = range(), w; if (!r[2]) return; for (w = Math.floor(r[0] / step) * step; w <= r[1] + step; w += step) make(w, r[2]); }
    setTimeout(all, 60);
    // k：折射强度 0–1。到 0 时画面和没有透镜完全一样，可以直接藏起来，不会出现重影
    return function (w, k) { if (!ids[w]) make(w, el.offsetHeight); ids[w].maps.forEach(function (m) { m[0].setAttribute('scale', (m[1] * k).toFixed(2)); }); if (w !== now) { now = w; el.style.setProperty('--lg', ids[w].url); } };
  };
})();
