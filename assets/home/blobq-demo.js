// BLOB-Q 思路落地 LLM 端侧部署：体积-失真散点图 + 方案选择器 + 详情面板。
// 主页卡片和技术报告页共用。数字全部来自实验报告（2026-12-24），改数据只改 ROWS / ALLOC。
(function () {
  var RAM = 24, REF_GB = 16.81; // 笔记本内存；Q4_K_M 的体积
  var ROWS = [
    { id: 'iq3m', sp: [17.1, 16.4, 274], name: 'IQ3_M', tag: 'uniform', gb: 12.768, bpw: '3.74', ppl: '+4.18%', top1: '89.25%', kld: 0.070237, anchor: 'start', dx: -8, dy: -13,
      desc: 'One llama.cpp format for the whole model.' },
    { id: 'tbpw', sp: [17.6, 17.5, 283], name: 'llama.cpp auto', tag: 'baseline', gb: 13.33, bpw: '3.90', ppl: '+1.99%', top1: '90.11%', kld: 0.059159, anchor: 'end', dx: -11, dy: 4,
      desc: 'llama.cpp\'s built-in per-tensor allocation, <code>--target-bpw 3.9</code>.' },
    { id: 'blobq', sp: [17.4, 17.25, 284.5], name: 'BLOB-Q', tag: 'ours', gb: 13.365, bpw: '3.91', ppl: '+0.96%', top1: '90.70%', kld: 0.050509, anchor: 'end', dx: -17, dy: 4,
      desc: 'Sensitivity measured for 32 groups of weights, bits assigned by dynamic programming.' },
    { id: 'mix', sp: [17.2, 17.1, 277], name: 'Hand-mixed', tag: 'baseline', gb: 13.41, bpw: '3.92', ppl: '+2.68%', top1: '90.00%', kld: 0.060557, anchor: 'start', dx: 10, dy: -12,
      desc: 'A hand-tuned mix of formats by layer type.' },
    { id: 'iq4xs', sp: [17.0, 17.0, 292], name: 'IQ4_XS', tag: 'uniform', gb: 15.309, bpw: '4.48', ppl: '−0.03%', top1: '91.93%', kld: 0.034459, anchor: 'end', dx: 12, dy: 22,
      desc: 'One llama.cpp format for the whole model.' }
  ];
  function wr(r) { return (r.sp[0] + r.sp[1]) / 2; } // 写代码和写中文的平均生成速度
  ROWS.forEach(function (r) { r.wr = wr(r).toFixed(1); });
  // 星形图五根轴：[名字, 取值, 圆心的值, 外圈的值, 显示]；外圈 = 五个方案里最好的。圆心：质量轴是最差的方案，体积是 Q4_K_M，速度从 0 起
  // （速度各方案只差几个百分点，和重复测量的波动一样大，所以不放大刻度；读提示词的速度同理，只放报告页的表里）
  var AX = [
    ['Perplexity', function (r) { return parseFloat(r.ppl.replace('−', '-')); }, 4.18, -0.03, function (r) { return r.ppl; }],
    ['Top-1 agreement', function (r) { return parseFloat(r.top1); }, 89.25, 91.93, function (r) { return parseFloat(r.top1).toFixed(1) + '%'; }],
    ['File size', function (r) { return r.gb; }, 16.81, 12.768, function (r) { return r.gb.toFixed(1) + ' GB'; }],
    ['Speed', wr, 0, 17.55, function (r) { return r.wr + ' tok/s'; }],
    ['KL divergence', function (r) { return r.kld; }, 0.070237, 0.034459, function (r) { return r.kld.toFixed(3); }]
  ];
  // 主页星形图：BLOB-Q 对一个方案。灰色正五边形 = 对方，五根轴同一把尺（好多少的比值），伸出去就是更好。
  // 差距在 3% 以内（和重复测量的波动一样大）或任务分的差距在抽样误差以内，都写 On par，原始数字照样标出。
  // gb 体积；ctx 任务评测里能跑的上下文（Q4_K_M 在 128k 下 GPU 内存不够，降到 96k）；ok 307 题答对数；rd / wr 读、写 tok/s；kl 相对参照模型的 KL 散度
  var HOME = {
    blobq: { gb: 13.365, ctx: 128, ok: 262, rd: 284.5, wr: 17.325, kl: 0.050509 },
    q4km: { tab: 'Q4_K_M', gb: 16.81, ctx: 96, ok: 254, rd: 272.5, wr: 15.125, axes: ['gb', 'ctx', 'ok', 'rd', 'wr'], head: 'Smaller and faster, same task score', note: 'Q4_K_M, the standard 4-bit build' },
    tbpw: { tab: 'llama.cpp auto', gb: 13.33, ok: 257, rd: 283, wr: 17.55, kl: 0.059159, axes: ['gb', 'kl', 'ok', 'rd', 'wr'], head: 'Same size and speed, closer output', note: 'llama.cpp\'s own bit allocation' },
    mix: { tab: 'Hand-mixed', gb: 13.41, ok: 260, rd: 277, wr: 17.15, kl: 0.060557, axes: ['gb', 'kl', 'ok', 'rd', 'wr'], head: 'Same size and speed, closer output', note: 'bits picked by hand' }
  };
  // [名字, 越小越好, 显示]
  var HAX = {
    gb: ['File size', 1, function (v) { return v.toFixed(1); }, ' GB'], ctx: ['Context', 0, function (v) { return v + 'k'; }, ''], ok: ['Task score', 0, String, ''],
    rd: ['Reading', 0, function (v) { return Math.round(v); }, ' tok/s'], wr: ['Writing', 0, function (v) { return v.toFixed(1); }, ' tok/s'], kl: ['Output drift', 1, function (v) { return v.toFixed(3); }, '']
  };
  function mountHome(el) {
    var sel = 'q4km', C0 = 0.6, C1 = 1.36, B = HOME.blobq; // 圆心 60%，外圈 136%
    el.classList.add('bq-demo', 'home');
    el.innerHTML = '<h3 class="bq-sub"></h3><div class="bq-view" role="group" aria-label="Compare BLOB-Q with"><span>vs</span>' + ['q4km', 'tbpw', 'mix'].map(function (id) { return '<button type="button" data-id="' + id + '">' + HOME[id].tab + '</button>'; }).join('') + '</div><div class="bq-chart"></div><p class="st-note"></p>';
    var chart = el.querySelector('.bq-chart');
    function draw() {
      var X = HOME[sel], ax = X.axes, w = Math.max(250, Math.round(chart.clientWidth)), r = Math.min(116, w / 2 - 84), cx = w / 2, cy = r + 54, h = Math.round(r * 1.81 + 106);
      function pt(i, f) { var a = (-90 + i * 72) * Math.PI / 180; return [cx + Math.cos(a) * r * f, cy + Math.sin(a) * r * f]; }
      function poly(g) { return ax.map(function (a, i) { return pt(i, g(a)).map(function (v) { return v.toFixed(1); }).join(','); }).join(' '); }
      function better(k) { return HAX[k][1] ? X[k] / B[k] : B[k] / X[k]; }
      function f(k) { return (better(k) - C0) / (C1 - C0); }
      var ref = (1 - C0) / (C1 - C0), s = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + X.head + ': BLOB-Q against ' + X.tab + '. Farther out is better.">';
      s += '<polygon class="st-g" points="' + poly(function () { return 1; }) + '"/>';
      ax.forEach(function (k, i) { var p = pt(i, 1); s += '<line class="st-g" x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>'; });
      s += '<g class="st-s" data-id="blobq"><polygon points="' + poly(f) + '"/></g><polygon class="st-x" points="' + poly(function () { return ref; }) + '"/>';
      ax.forEach(function (k, i) {
        var a = HAX[k], p = pt(i, f(k)), e = pt(i, 1), top = !i, low = i === 2 || i === 3, side = top ? 'middle' : i < 3 ? 'start' : 'end', x = (e[0] + (top ? 0 : low ? (i === 2 ? -26 : 26) : i === 1 ? 8 : -8)).toFixed(1), y = top ? e[1] - 41 : low ? e[1] + 18 : e[1] - 14;
        var d = Math.round((B[k] / X[k] - 1) * 100), par = k === 'ok' || Math.abs(d) <= 3;
        function t(cls, dy, txt) { s += '<text class="' + cls + '" text-anchor="' + side + '" x="' + x + '" y="' + (y + dy).toFixed(1) + '">' + txt + '</text>'; }
        s += '<circle class="st-c" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (par ? 3 : 5) + '"/>';
        t('ax', 0, a[0]); t(par ? 'st-d par' : 'st-d', 18, par ? 'On par' : (d > 0 ? '+' : '−') + Math.abs(d) + '%'); t('ax', 33, a[2](B[k]) + ' vs ' + a[2](X[k]) + a[3]);
      });
      chart.innerHTML = s + '</svg>';
      el.querySelector('h3').textContent = X.head;
      el.querySelector('.st-note').innerHTML = '<span><i class="me"></i>BLOB-Q</span><span><i></i>' + X.note + '</span>';
      el.querySelectorAll('.bq-view button').forEach(function (b) { var on = b.dataset.id === sel; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }
    el.querySelectorAll('.bq-view button').forEach(function (b) { b.addEventListener('click', function () { sel = b.dataset.id; draw(); }); });
    draw();
    if (window.ResizeObserver) { var last = chart.clientWidth; new ResizeObserver(function () { if (Math.abs(chart.clientWidth - last) > 4) { last = chart.clientWidth; draw(); } }).observe(chart); }
  }
  function row(id) { return ROWS.filter(function (r) { return r.id === id; })[0]; }

  function mount(el, opt) {
    if (!el) return;
    if (opt && opt.compact) return mountHome(el);
    el.classList.add('bq-demo');
    el.innerHTML = '<div class="bq-view" role="group" aria-label="Chart"><button type="button" data-v="star">Star plot</button><button type="button" data-v="size">Size vs. KL</button></div><div class="bq-chart"></div><div class="bq-pick" role="group" aria-label="Quantization scheme"></div>' +
      '<div class="bq-detail" aria-live="polite"><div class="bq-d1"><div class="bq-name"><b></b><span class="bq-tag"></span></div><p class="bq-desc"></p>' +
      '<div class="bq-mem" title="Q4_K_M: ' + REF_GB + ' GB"><i></i><u style="left:' + (REF_GB / RAM * 100).toFixed(1) + '%"></u></div>' +
      '<p class="bq-memcap"><b></b> of weights on a 24 GB laptop <span>· tick: Q4_K_M, 16.81 GB</span></p></div>' +
      '<div class="bq-d2"><div class="bq-metrics"><div><b data-k="wr"></b><span>tok/s, writing</span></div><div><b data-k="ppl"></b><span>perplexity</span></div>' +
      '<div><b data-k="top1"></b><span>top-1 agreement</span></div><div><b data-k="kld"></b><span>KL divergence</span></div>' +
      '</div></div>';
    var chart = el.querySelector('.bq-chart'), pick = el.querySelector('.bq-pick'), detail = el.querySelector('.bq-detail'), sel = null, sx, sy, plot, view = /[?&]view=size/.test(location.search) ? 'size' : 'star';

    ROWS.forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button'; b.dataset.id = r.id; b.textContent = r.name;
      if (r.tag === 'ours') b.className = 'ours';
      b.addEventListener('click', function () { hover = null; select(view === 'star' && r.id === sel ? 'blobq' : r.id); });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && view === 'star') { hover = r.id; light(); } });
      b.addEventListener('pointerleave', function () { if (hover) { hover = null; light(); } });
      pick.appendChild(b);
    });

    el.querySelectorAll('.bq-view button').forEach(function (b) { b.addEventListener('click', function () { view = b.dataset.v; draw(); }); });

    // ---- 星形图：五个方案画在一起，BLOB-Q 填色压在最上面；悬停或点选某个方案时突出它，其余变淡 ----
    var hover = null;
    function star() {
      var w = Math.max(260, Math.round(chart.clientWidth)), small = w < 440, R = small ? Math.min(98, w / 2 - 70) : 138, h = Math.round(R * 1.81 + 88), cx = w / 2, cy = R + 40;
      var A = row('blobq'), order = ['iq3m', 'iq4xs', 'mix', 'tbpw'];
      function pt(i, f) { var a = (-90 + i * 72) * Math.PI / 180; return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; }
      function f(i, r) { var a = AX[i]; return 0.12 + 0.88 * Math.max(0, Math.min(1, (a[1](r) - a[2]) / (a[3] - a[2]))); }
      function poly(g) { return AX.map(function (a, i) { return pt(i, g(i)).map(function (v) { return v.toFixed(1); }).join(','); }).join(' '); }
      function shape(r) {
        return '<g class="st-s" data-id="' + r.id + '"><polygon points="' + poly(function (i) { return f(i, r); }) + '"/>' + AX.map(function (a, i) { var p = pt(i, f(i, r)); return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (r.id === 'blobq' ? 4.5 : 3.2) + '"/>'; }).join('') + '</g>';
      }
      var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Star plot of five builds on five measures, farther out is better">';
      [0.34, 0.56, 0.78, 1].forEach(function (g) { s += '<polygon class="st-g" points="' + poly(function () { return g; }) + '"/>'; });
      AX.forEach(function (a, i) { var p = pt(i, 1); s += '<line class="st-g" x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>'; });
      order.forEach(function (id) { s += shape(row(id)); });
      s += shape(A);
      AX.forEach(function (a, i) {
        var p = pt(i, 1), low = i === 2 || i === 3, side = !i ? 'middle' : i < 3 ? 'start' : 'end', x = (!i ? p[0] : low ? p[0] + (i === 2 ? -22 : 22) : p[0] + (i === 1 ? 9 : -9)).toFixed(1), y = !i ? p[1] - 25 : low ? p[1] + 19 : p[1] - 12;
        s += '<text class="ax" text-anchor="' + side + '" x="' + x + '" y="' + y.toFixed(1) + '">' + (small && i === 1 ? 'Top-1 match' : a[0]) + '</text><text class="st-v" data-i="' + i + '" text-anchor="' + side + '" x="' + x + '" y="' + (y + 14).toFixed(1) + '"></text>';
      });
      chart.innerHTML = s + '</svg><p class="st-note">Farther out is better.</p>';
      light();
    }
    function light() { // 只切换强调状态和数值，不重画
      var id = hover || (sel === 'blobq' ? null : sel), svg = chart.querySelector('svg'), A = row('blobq'), top = id && id !== 'blobq' ? id : null;
      if (!svg) return;
      svg.classList.toggle('dim', !!top);
      chart.querySelectorAll('.st-s').forEach(function (g) { g.classList.toggle('hot', g.dataset.id === top); });
      chart.querySelectorAll('.st-v').forEach(function (v) {
        var a = AX[+v.dataset.i], stack = +v.dataset.i > 0;
        v.innerHTML = '<tspan class="me">' + a[4](A) + '</tspan>' + (top ? '<tspan class="ot" style="fill:var(--b-' + top + ')"' + (stack ? ' x="' + v.getAttribute('x') + '" dy="14"' : '') + '>' + (stack ? '' : ' ') + 'vs ' + a[4](row(top)).replace(/ (tok\/s|GB)$/, '') + '</tspan>' : '');
      });
      pick.querySelectorAll('button').forEach(function (b) { var on = b.dataset.id === (top || 'blobq'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }

    function draw() {
      el.classList.toggle('star', view === 'star');
      el.querySelectorAll('.bq-view button').forEach(function (b) { var on = b.dataset.v === view; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      if (view === 'star') return star();
      var w = Math.max(260, Math.round(chart.clientWidth)), small = w < 440, h = small ? 232 : 280;
      var L = 38, Rt = 12, T = 26, B = 34, gmin = small ? 11.7 : 12.4, gmax = 15.8, kmax = 0.08; // 窄屏左边多留一点，给左侧标签让位
      function x(g) { return +(L + (g - gmin) / (gmax - gmin) * (w - L - Rt)).toFixed(1); }
      function y(k) { return +(h - B - k / kmax * (h - B - T)).toFixed(1); }
      var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Model size against output distortion. At the same size, BLOB-Q has the lowest distortion.">';
      s += '<text class="ax" x="' + L + '" y="12">' + (small ? 'KL divergence (lower is better)' : 'KL divergence from the reference (lower is better)') + '</text>';
      [0, 0.02, 0.04, 0.06, 0.08].forEach(function (k) {
        s += '<line class="gl" x1="' + L + '" x2="' + (w - Rt) + '" y1="' + y(k) + '" y2="' + y(k) + '"/><text class="ax" x="' + (L - 6) + '" y="' + (y(k) + 4) + '" text-anchor="end">' + (k ? k.toFixed(2) : '0') + '</text>';
      });
      (small ? [12, 13, 14, 15] : [12.5, 13, 13.5, 14, 14.5, 15, 15.5]).forEach(function (g) {
        s += '<text class="ax" x="' + x(g) + '" y="' + (h - B + 16) + '" text-anchor="middle">' + g + '</text>';
      });
      s += '<text class="ax" x="' + (w - Rt) + '" y="' + (h - 2) + '" text-anchor="end">model size (GB)</text>';
      var u = ROWS.filter(function (r) { return r.tag === 'uniform'; });
      s += '<line class="ref" x1="' + x(u[0].gb) + '" y1="' + y(u[0].kld) + '" x2="' + x(u[1].gb) + '" y2="' + y(u[1].kld) + '"/>';
      s += '<text class="ax" x="' + x(14.3) + '" y="' + (y(0.052) - 4) + '">uniform formats</text>';
      sx = x; sy = y; plot = { L: L, base: h - B };
      s += '<g class="xh"><line class="xh-h"/><line class="xh-v"/><text class="xh-ty"></text><text class="xh-tx"></text></g>';
      ROWS.forEach(function (r) {
        var rad = r.tag === 'ours' ? 6.5 : 5;
        s += '<g class="pt' + (r.tag === 'ours' ? ' ours' : '') + '" data-id="' + r.id + '"><title>' + r.name + ': ' + r.gb.toFixed(2) + ' GB, ' + r.wr + ' tok/s, KL divergence ' + r.kld.toFixed(4) + '</title>' +
          '<circle class="hit" cx="' + x(r.gb) + '" cy="' + y(r.kld) + '" r="15"/><circle class="halo" cx="' + x(r.gb) + '" cy="' + y(r.kld) + '" r="' + (rad + 4.5) + '"/>' +
          '<circle class="dot" cx="' + x(r.gb) + '" cy="' + y(r.kld) + '" r="' + rad + '"/>' +
          '<text x="' + (x(r.gb) + r.dx) + '" y="' + (y(r.kld) + r.dy) + '" text-anchor="' + r.anchor + '">' + r.name + '</text></g>';
      });
      chart.innerHTML = s + '</svg>';
      chart.querySelectorAll('.pt').forEach(function (g) {
        g.addEventListener('click', function () { select(g.dataset.id); });
        g.addEventListener('mouseenter', function () { select(g.dataset.id); });
      });
      mark();
    }

    function mark() {
      if (view === 'star') return light();
      chart.querySelectorAll('.pt').forEach(function (g) { g.classList.toggle('on', g.dataset.id === sel); });
      var r = sel && row(sel), xh = chart.querySelector('.xh');
      if (r && xh && sx) {
        var px = sx(r.gb), py = sy(r.kld), hl = xh.children[0], vl = xh.children[1], ty = xh.children[2], tx = xh.children[3];
        hl.setAttribute('x1', plot.L); hl.setAttribute('x2', px); hl.setAttribute('y1', py); hl.setAttribute('y2', py);
        vl.setAttribute('x1', px); vl.setAttribute('x2', px); vl.setAttribute('y1', py); vl.setAttribute('y2', plot.base);
        ty.setAttribute('x', plot.L + 4); ty.setAttribute('y', py + 13); ty.textContent = r.kld.toFixed(3);
        tx.setAttribute('x', px + 5); tx.setAttribute('y', plot.base - 5); tx.textContent = r.gb.toFixed(2) + ' GB';
      }
      pick.querySelectorAll('button').forEach(function (b) { var on = b.dataset.id === sel; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }

    function select(id) {
      if (id === sel) return;
      sel = id;
      var r = row(id);
      detail.classList.toggle('ours', r.tag === 'ours');
      detail.querySelector('.bq-name b').textContent = r.name;
      var tag = detail.querySelector('.bq-tag'); tag.textContent = r.tag; tag.className = 'bq-tag ' + r.tag;
      detail.querySelector('.bq-desc').innerHTML = r.desc;
      detail.querySelector('.bq-mem i').style.width = (r.gb / RAM * 100).toFixed(1) + '%';
      detail.querySelector('.bq-memcap b').textContent = r.gb.toFixed(2) + ' GB';
      detail.querySelectorAll('.bq-metrics b').forEach(function (b) { var k = b.dataset.k; b.textContent = k === 'kld' ? r.kld.toFixed(3) : r[k]; });
      mark();
    }

    draw();
    select('blobq');
    if (window.ResizeObserver) {
      var last = chart.clientWidth;
      new ResizeObserver(function () { if (Math.abs(chart.clientWidth - last) > 4) { last = chart.clientWidth; draw(); } }).observe(chart);
    }
  }

  window.KX = window.KX || {};
  window.KX.mountBlobq = mount;
})();
