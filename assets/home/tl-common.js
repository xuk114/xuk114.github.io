// 时间线系列变体共用：内容数据 + 小组件（剪枝演示、新加坡时钟、主题切换）。
// 正式上线时，数据部分对应 Jekyll 的 _data/*.yml，组件部分保留为一个小脚本即可。
window.KX = (function () {
  var L = {
    mail: 'mailto:xu_kaixin@a-star.edu.sg',
    scholar: 'https://scholar.google.com/citations?user=NBIqaHQAAAAJ',
    github: 'https://github.com/Akimoto-Cris',
    linkedin: 'https://www.linkedin.com/in/kaixin-xu',
    astar: 'https://www.a-star.edu.sg/',
    ntu: 'https://www.ntu.edu.sg/',
    lin: 'https://personal.ntu.edu.sg/wslin/Home.html',
    nus: 'https://www.iss.nus.edu.sg/',
    sysu: 'https://www.sysu.edu.cn/sysuen/'
  };

  var orgs = {
    astar: { mono: 'A★', name: 'I2R, A*STAR', color: '#c8372d' },
    ntu: { mono: 'NTU', name: 'NTU', color: '#a3123a' },
    nus: { mono: 'NUS', name: 'NUS', color: '#d96b00' },
    sysu: { mono: '中大', name: 'Sun Yat-sen University', color: '#1b6b3a' }
  };

  var papers = [
    { id: 'blobq', venue: 'ECCV 2026', short: 'BLOB-Q',
      title: 'BLOB-Q: Boosting Low Bit ViT Quantization via Global Optimization on Model Distortion',
      tldr: 'Low-bit ViT quantization as one global optimization over model distortion.',
      img: 'images/eccv26_thumbnail.png', size: [2380, 1496], paper: 'https://openreview.net/pdf?id=XQZMISj5W3',
      code: 'https://github.com/Akimoto-Cris/BLOB-Q', tags: ['quantization', 'ViT'] },
    { id: 'tpami', venue: 'TPAMI 2025', short: 'Distortion-minimized Layerwise Pruning',
      title: 'Efficient Distortion-minimized Layerwise Pruning',
      tldr: 'How much can each layer lose? Pick the ratios that hurt the output least.',
      img: 'images/tpami25_thumbnail.png', size: [2741, 1258], paper: 'https://ieeexplore.ieee.org/document/11072282/',
      tags: ['pruning'] },
    { id: 'lpvit', venue: 'ECCV 2024', short: 'LPViT',
      title: 'LPViT: Low-Power Semi-structured Pruning for Vision Transformers',
      tldr: 'Semi-structured pruning for vision transformers, with power as the target.',
      img: 'images/eccv24_pipeline.png', size: [2886, 796], paper: 'https://www.ecva.net/papers/eccv_2024/papers_ECCV/papers/08994.pdf',
      code: 'https://github.com/Akimoto-Cris/LPViT', tags: ['pruning', 'ViT', 'low power'] },
    { id: 'iccv', venue: 'ICCV 2023', short: 'Layer-Adaptive Weight Pruning',
      title: 'Efficient Joint Optimization of Layer-Adaptive Weight Pruning in Deep Neural Networks',
      tldr: 'Jointly optimizing the pruning of every layer in a network.',
      img: 'images/poster.jpg', size: [4494, 3179],
      paper: 'https://openaccess.thecvf.com/content/ICCV2023/html/Xu_Efficient_Joint_Optimization_of_Layer-Adaptive_Weight_Pruning_in_Deep_Neural_ICCV_2023_paper.html',
      code: 'https://github.com/Akimoto-Cris/RD_PRUNE', tags: ['pruning'] }
  ];

  // t: paper | job | edu | talk | award | code
  var events = [
    { d: '2026-10', t: 'award', h: 'Named a <a href="https://neurips.cc/Conferences/2026/ProgramCommittee">Top Reviewer</a> for NeurIPS 2026 (top 12%).' },
    { d: '2026-07', t: 'paper', p: 'blobq', h: '<b>BLOB-Q</b> accepted to <a href="https://openreview.net/forum?id=XQZMISj5W3">ECCV 2026</a>.' },
    { d: '2025-12', nomonth: true, t: 'edu', org: 'ntu', h: 'Passed my PhD <b>qualifying exam</b> at NTU.' }, // 月份待补
    { d: '2025-07', t: 'paper', p: 'tpami', h: 'Our layerwise pruning paper is out in <a href="https://ieeexplore.ieee.org/abstract/document/11072282">TPAMI</a>.' },
    { d: '2025-03', t: 'award', org: 'astar', h: 'Received an <a href="https://www.a-star.edu.sg/Scholarships/overview">A*STAR scholarship award</a>.' },
    { d: '2024-12', t: 'talk', h: 'Talk: “Towards Accurate and Efficient Visual Model Pruning”, International Research Forum of AI+, <a href="https://data-starcloud.pcl.ac.cn/">Peng Cheng Laboratory</a>, Shenzhen.' },
    { d: '2024-09', t: 'code', h: '<a href="https://github.com/Akimoto-Cris/LPViT/">Code</a> for LPViT released.' },
    { d: '2024-07', t: 'paper', p: 'lpvit', h: '<b>LPViT</b> accepted to <a href="https://www.ecva.net/papers/eccv_2024/papers_ECCV/papers/08994.pdf">ECCV 2024</a>.' },
    { d: '2023-10', t: 'paper', p: 'iccv', h: '<b>Layer-adaptive pruning</b> at ICCV 2023, with <a href="https://github.com/Akimoto-Cris/RD_PRUNE">code</a> on GitHub.' },
    { d: '2023-10', t: 'award', h: 'Placed 26th in the <a href="https://www.datafountain.cn/competitions/644">AI+ visual feature coding</a> competition on DataFountain.' },
    { d: '2023-07', t: 'paper', h: 'A paper accepted to <a href="https://ieeexplore.ieee.org/document/10222371/">ICIP 2023</a>.' },
    { d: '2023-04', t: 'job', org: 'astar', h: 'Promoted to <b>Senior Research Engineer</b> at I2R, A*STAR.' },
    { d: '2023-01', t: 'edu', org: 'ntu', h: 'Started a <b>part-time PhD</b> at <a href="' + L.ntu + '">NTU</a> with <a href="' + L.lin + '">Weisi Lin</a>.' },
    { d: '2020-08', t: 'job', org: 'astar', h: 'Joined <a href="' + L.astar + '">I2R, A*STAR</a> full-time as a <b>Research Engineer</b>.' },
    { d: '2020-07', t: 'edu', org: 'nus', h: '<b>M.Tech</b> from <a href="' + L.nus + '">NUS</a>, the reason I moved to Singapore.' },
    { d: '2020-02', t: 'job', org: 'astar', h: 'Showed up at I2R as a student attachment.' },
    { d: '2019-07', t: 'edu', org: 'sysu', h: '<b>B.Eng</b> from <a href="' + L.sysu + '">Sun Yat-sen University</a>, Guangzhou.' },
    { d: '2018-01', when: '2017–18', t: 'award', org: 'sysu', h: 'Scholarship awards, two years running, at <a href="https://seit.sysu.edu.cn/">SEIT, SYSU</a>.' }
  ];

  var types = {
    paper: { icon: '📄', label: 'Papers' },
    job: { icon: '💼', label: 'Work' },
    edu: { icon: '🎓', label: 'School' },
    talk: { icon: '🎤', label: 'Talks' },
    award: { icon: '🏆', label: 'Awards' },
    code: { icon: '💻', label: 'Code' }
  };

  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function when(e) { return e.when || (e.nomonth ? '' : MON[+e.d.slice(5) - 1] + ' ') + e.d.slice(0, 4); }
  function month(e) { return e.when || (e.nomonth ? '' : MON[+e.d.slice(5) - 1]); }
  function paper(id) { for (var i = 0; i < papers.length; i++) if (papers[i].id === id) return papers[i]; }
  function byYear(list) {
    var out = [], cur;
    (list || events).forEach(function (e) {
      var y = e.d.slice(0, 4);
      if (!cur || cur.year !== y) { cur = { year: y, items: [] }; out.push(cur); }
      cur.items.push(e);
    });
    return out;
  }
  function orgChip(id) {
    var o = orgs[id];
    return o ? '<span class="org" style="--oc:' + o.color + '" title="' + o.name + '">' + o.mono + '</span>' : '';
  }

  // ---- 共用样式（依赖页面定义的 --fg --muted --card --line --accent）----
  var st = document.createElement('style');
  st.textContent =
    '.org{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:20px;padding:0 6px;border-radius:5px;' +
    'font:700 10.5px/1 system-ui,"Microsoft YaHei",sans-serif;letter-spacing:.03em;color:#fff;background:var(--oc);vertical-align:middle}' +
    '.pd svg{display:block;width:100%;height:auto;overflow:visible}' +
    '.pd line{stroke:var(--accent);stroke-linecap:round;transition:opacity .25s,stroke-width .25s}' +
    '.pd circle{fill:var(--card);stroke:var(--fg);stroke-width:1.4}' +
    '.pd text{fill:var(--muted);font:11px system-ui,sans-serif;text-anchor:middle}' +
    '.pd-ctl{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-top:10px;font-size:13.5px;color:var(--muted)}' +
    '.pd-ctl label{display:flex;align-items:center;gap:8px;flex:1;min-width:210px}' +
    '.pd-ctl input[type=range]{flex:1;accent-color:var(--accent);min-width:90px}' +
    '.pd-ctl output{width:34px;color:var(--fg);font-variant-numeric:tabular-nums}' +
    '.pd-bits{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}' +
    '.pd-bits button{border:0;background:none;color:var(--muted);font:inherit;padding:4px 10px;cursor:pointer}' +
    '.pd-bits button+button{border-left:1px solid var(--line)}' +
    '.pd-bits button.on{background:var(--accent);color:#fff}' +
    '.pd-read{margin:10px 0 0;font-size:14px;color:var(--muted)}.pd-read b{color:var(--fg);font-variant-numeric:tabular-nums}' +
    '.wm-map{position:relative}.wm .wm-top{position:absolute;inset:0;height:100%;pointer-events:none;will-change:transform}.wm-off .wm-ring{animation-play-state:paused}.wm svg{display:block;width:100%;height:auto;cursor:pointer}' +
    '.wm circle{fill:color-mix(in srgb,var(--muted) 34%,transparent);transition:fill .15s}' +
    '.wm circle.v{fill:var(--accent)}.wm circle.hov{fill:var(--fg)}' +
    '.wm .wm-ring{fill:none;stroke:var(--accent);stroke-width:1.4;transform-box:fill-box;transform-origin:center;animation:wmring 2.4s ease-out infinite;pointer-events:none}' +
    '@keyframes wmring{0%{transform:scale(.5);opacity:.9}100%{transform:scale(2.8);opacity:0}}' +
    '@media (prefers-reduced-motion:reduce){.wm .wm-ring{animation:none;opacity:.5}}' +
    '.wm-arcs-on circle.v{fill:color-mix(in srgb,var(--accent) 50%,transparent)}.wm-arcs-on circle.home{fill:var(--accent)}' +
    '.wm-arcs path{fill:none;stroke:var(--accent);stroke-width:1.5;stroke-linecap:round;opacity:.85;stroke-dasharray:1;' +
    'animation:wmdraw 1s ease-out backwards;transition:opacity .15s,stroke-width .15s;pointer-events:none}' +
    '@keyframes wmdraw{from{stroke-dashoffset:1}}' +
    '.wm-arcs .wm-end{fill:var(--accent);stroke:var(--card);stroke-width:1.5;transform-box:fill-box;transform-origin:center;animation:wmpop .35s ease-out backwards;pointer-events:none}' +
    '@keyframes wmpop{from{opacity:0;transform:scale(.2)}}' +
    '.wm-arcs .wm-fly{fill:var(--fg);pointer-events:none}' +
    '.wm-arcs.dim path{opacity:.16}.wm-arcs.dim path.hot{opacity:1;stroke-width:2.6}' +
    '.wm-still .wm-arcs path,.wm-still .wm-arcs .wm-end,.wm-still .wm-ring{animation:none}' +
    '.wm-tip{position:absolute;pointer-events:none;background:var(--fg);color:var(--bg);font-size:12px;line-height:1;padding:5px 8px;border-radius:6px;transform:translate(-50%,-150%);white-space:nowrap;opacity:0;transition:opacity .1s}' +
    '.wm-read{margin:10px 0 0;font-size:14px;line-height:1.5;color:var(--muted)}.wm-read b{color:var(--fg);font-variant-numeric:tabular-nums}' +
    '.wm-hint{margin:8px 0 0;font-size:12.5px;line-height:1.5}.wm-hint .todo{display:inline-block}';
  document.head.appendChild(st);

  // ---- 剪枝 / 量化小演示 ----
  function mountDemo(el) {
    if (!el) return;
    var layers = [5, 8, 8, 4], W = 560, H = 236, px = 26, top = 16, bot = 200, NS = 'http://www.w3.org/2000/svg';
    var seed = 11;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var scale = [1, 0.5, 0.8];
    var nodes = layers.map(function (n, i) {
      var x = px + i * (W - 2 * px) / (layers.length - 1), a = [];
      for (var j = 0; j < n; j++) a.push({ x: x, y: top + (bot - top) * (j + 0.5) / n });
      return a;
    });
    el.classList.add('pd');
    el.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A small neural network whose connections disappear as you prune it"></svg>' +
      '<div class="pd-ctl"><label>Prune <input type="range" min="0" max="95" value="60" aria-label="Fraction of weights pruned"><output></output></label>' +
      '<div class="pd-bits" role="group" aria-label="Bits per weight"><button data-b="32">32-bit</button><button data-b="8">8</button><button data-b="4" class="on">4</button><button data-b="2">2</button></div></div>' +
      '<p class="pd-read"></p>';
    var svg = el.querySelector('svg'), range = el.querySelector('input'), out = el.querySelector('output'), read = el.querySelector('.pd-read');
    var edges = [], labels = [];
    for (var l = 0; l < layers.length - 1; l++) {
      nodes[l].forEach(function (a) {
        nodes[l + 1].forEach(function (b) {
          var ln = document.createElementNS(NS, 'line');
          ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y); ln.setAttribute('x2', b.x); ln.setAttribute('y2', b.y);
          svg.appendChild(ln);
          edges.push({ m: Math.pow(rnd(), 1.5) * scale[l], l: l, el: ln });
        });
      });
      var tx = document.createElementNS(NS, 'text');
      tx.setAttribute('x', (nodes[l][0].x + nodes[l + 1][0].x) / 2); tx.setAttribute('y', H - 8);
      svg.appendChild(tx); labels.push(tx);
    }
    nodes.forEach(function (col) {
      col.forEach(function (n) {
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', n.x); c.setAttribute('cy', n.y); c.setAttribute('r', 5.5);
        svg.appendChild(c);
      });
    });
    var sorted = edges.map(function (e) { return e.m; }).sort(function (a, b) { return a - b; });
    var bits = 4;
    function update() {
      var s = +range.value / 100;
      var thr = s <= 0 ? -1 : sorted[Math.min(sorted.length - 1, Math.floor(s * sorted.length))];
      var n = bits >= 32 ? 0 : Math.pow(2, bits) - 1, kept = [0, 0, 0], tot = [0, 0, 0], k = 0;
      edges.forEach(function (e) {
        var on = e.m >= thr, q = n ? Math.max(1, Math.round(e.m * n)) / n : e.m;
        tot[e.l]++;
        if (on) { kept[e.l]++; k++; }
        e.el.style.opacity = on ? 0.2 + 0.75 * q : 0.05;
        e.el.style.strokeWidth = on ? 0.5 + 2.8 * q : 0.5;
      });
      labels.forEach(function (t, i) { t.textContent = Math.round(100 * kept[i] / tot[i]) + '% kept'; });
      out.textContent = range.value + '%';
      var frac = (k / edges.length) * (bits / 32), x = 1 / frac;
      read.innerHTML = '<b>' + k + '</b> of ' + edges.length + ' weights left, at <b>' + bits + '</b> bits each: about <b>' +
        (x >= 10 ? Math.round(x) : x.toFixed(1)) + '×</b> smaller.';
    }
    range.addEventListener('input', update);
    el.querySelectorAll('.pd-bits button').forEach(function (b) {
      b.addEventListener('click', function () {
        bits = +b.dataset.b;
        el.querySelectorAll('.pd-bits button').forEach(function (x) { x.classList.toggle('on', x === b); });
        update();
      });
    });
    update();
  }

  // ---- 引用数：仓库里的爬虫每天更新这个文件；取不到就显示页面里写着的数字 ----
  function cites(el) {
    if (!el || !window.fetch) return;
    fetch('https://cdn.jsdelivr.net/gh/xuk114/xuk114.github.io@google-scholar-stats/gs_data_shieldsio.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) { if (/^\d+$/.test(d.message)) el.textContent = d.message; }).catch(function () {});
  }

  // ---- 新加坡实时时钟 ----
  function clock(el) {
    if (!el) return;
    function tick() {
      el.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit' });
    }
    tick(); setInterval(tick, 20000);
  }

  // ---- 可展开的卡片：触屏和窄屏点卡片空白处或按钮都能展开；桌面端是悬停，由 CSS 负责 ----
  function folds() {
    document.querySelectorAll('.fold').forEach(function (card) {
      var btn = card.querySelector('.more'), body = card.querySelector('.fold-more'), name = btn.textContent, open = false, anim = null;
      var KEYS = ['height', 'paddingTop', 'marginTop', 'marginBottom', 'borderTopWidth', 'opacity'];
      function now() { var c = getComputedStyle(body), o = {}; KEYS.forEach(function (k) { o[k] = c[k]; }); return o; }
      function flip() {
        open = !open;
        btn.setAttribute('aria-expanded', open);
        btn.textContent = open ? 'Show less' : name;
        if (!body.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { card.classList.toggle('open', open); return; }
        // 收起状态：高度和间距全为 0，首尾两帧不会跳
        var shut = { height: '0px', paddingTop: '0px', marginTop: '0px', marginBottom: '0px', borderTopWidth: '0px', opacity: '0' };
        var from = anim ? now() : open ? shut : null; // 动画中途再点，从当前位置接着走
        if (anim) anim.cancel();
        card.classList.add('open'); card.classList.toggle('closing', !open);
        var full = now(); from = from || full;
        body.style.overflow = 'hidden';
        var a = anim = body.animate([from, open ? full : shut], { duration: open ? 380 : 280, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'both' });
        a.onfinish = function () { if (anim !== a) return; anim = null; card.classList.toggle('open', open); card.classList.remove('closing'); a.cancel(); body.style.overflow = ''; };
      }
      btn.addEventListener('click', flip);
      card.addEventListener('click', function (e) {
        if (getComputedStyle(btn).display === 'none' || e.target.closest('a, button') || body.contains(e.target)) return;
        if (String(window.getSelection())) return; // 正在选字
        var near = [].some.call(card.querySelectorAll('a, button'), function (x) { // 想点链接但点偏了，不当作展开
          var r = x.getBoundingClientRect(); return r.width && e.clientX > r.left - 10 && e.clientX < r.right + 10 && e.clientY > r.top - 10 && e.clientY < r.bottom + 10;
        });
        if (!near) flip();
      });
    });
  }

  // ---- 生活照：悬停放大，触屏点一下放大、再点任意处收起 ----
  function shots() {
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches, cur = null;
    var desk = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)');
    function plain(btn) { return desk.matches && !!btn.closest('.bio'); } // 头像卡里的照片在电脑上已经够大，不再弹大图
    function show(btn, tap) {
      if (plain(btn) || cur && cur.btn === btn) return; hide();
      var im = btn.querySelector('img'), r = btn.getBoundingClientRect(), k = im.getAttribute('height') / im.getAttribute('width');
      var W = Math.min(desk.matches && k < 1 ? 600 : 340, innerWidth - 32, (innerHeight - 24 - 50 - 80) / k + 16), box = document.createElement('figure'), big = im.cloneNode(), cap = document.createElement('figcaption');
      big.loading = 'eager'; cap.textContent = '📍 ' + btn.dataset.cap; box.className = 'shot-pop' + (tap ? ' tap' : ''); box.style.width = W - 16 + 'px';
      var media = document.createElement('div'); media.className = 'shot-media'; media.appendChild(big); box.appendChild(media); box.appendChild(cap); big.style.aspectRatio = 1 / k; document.body.appendChild(box);
      // 以缩略图为中心放大，不出屏幕，也不压到底部导航栏
      var b = box.getBoundingClientRect(), x = Math.max(12, Math.min(innerWidth - b.width - 12, r.left + r.width / 2 - b.width / 2)), y = Math.max(12, Math.min(innerHeight - b.height - 76, r.top + r.height / 2 - b.height / 2));
      box.style.left = x + 'px'; box.style.top = y + 'px';
      var from = { transform: 'translate(' + (r.left - x) + 'px,' + (r.top - y) + 'px) scale(' + r.width / b.width + ')', clipPath: 'inset(0 0 ' + Math.max(0, 100 - r.height / (b.height * r.width / b.width) * 100) + '% 0 round 40px)', opacity: 0 };
      cur = { btn: btn, box: box, from: from, tap: tap };
      if (btn.dataset.live && (tap || !still)) live(cur, media);
      if (!still) box.animate([from, { opacity: 1, offset: .35 }, { transform: 'none', clipPath: 'inset(-70px -70px -70px -70px round 22px)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.32,.72,0,1)' });
    }
    // 实况照片：大图上播放视频，音量 100%。访客还没点过页面时浏览器不许出声，先静音播，点一下再出声
    function live(c, media) {
      var v = c.video = document.createElement('video'), tag = document.createElement('span'); tag.className = 'shot-live';
      v.muted = !!document.querySelector('.dock'); v.loop = v.playsInline = true; v.preload = 'auto'; v.volume = 1; v.src = c.btn.dataset.live; media.appendChild(v); media.appendChild(tag);
      function label() { tag.textContent = v.muted ? 'LIVE · click for sound' : 'LIVE'; }
      v.addEventListener('playing', function () { media.classList.add('on'); }); v.addEventListener('volumechange', label); label();
      v.play().catch(function (e) { if (e.name === 'NotAllowedError' && cur === c) { v.muted = true; v.play().catch(function () {}); } });
    }
    function hide() {
      if (!cur) return; var c = cur; cur = null;
      if (c.video) { var v = c.video, t0 = performance.now(); (function fade() { var k = 1 - (performance.now() - t0) / 220; if (k > 0 && !still) { v.volume = k; requestAnimationFrame(fade); } else { v.pause(); v.removeAttribute('src'); v.load(); } })(); }
      if (still) { c.box.remove(); return; }
      c.box.animate([{ clipPath: 'inset(0 0 0 0 round 22px)', opacity: 1 }, c.from], { duration: 240, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).onfinish = function () { c.box.remove(); };
    }
    document.querySelectorAll('.shot').forEach(function (btn) {
      var wait = 0; if (plain(btn)) btn.tabIndex = -1;
      btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') wait = setTimeout(function () { show(btn); }, 110); });
      btn.addEventListener('pointerleave', function (e) { clearTimeout(wait); if (e.pointerType === 'mouse') hide(); });
      btn.addEventListener('click', function (e) { e.stopPropagation(); clearTimeout(wait); if (cur && cur.tap) hide(); else if (!cur) show(btn, true); else if (cur.btn === btn && cur.video && cur.video.muted) { cur.video.muted = false; cur.video.currentTime = 0; cur.video.play().catch(function () {}); } });
      btn.addEventListener('blur', hide);
    });
    document.addEventListener('click', hide); window.addEventListener('scroll', hide, { passive: true }); window.addEventListener('resize', hide);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  }

  // ---- 音乐：点封面才加载 YouTube 播放器，悬浮在右下角，主页和报告页都一样 ----
  // 两种大小：小条（.mini）点一下展开，点 – 或标题缩回。两侧空得下时默认完整，否则默认小条。
  function tune() {
    var btn = document.querySelector('.tune'), dock = null, still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!btn) return;
    sheet(function () { return !!dock; });
    function close() { if (!dock) return; dock.remove(); dock = null; btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); }
    function size(mini) {
      if (dock.classList.contains('mini') === mini) return; dock.classList.toggle('mini', mini);
      if (!still) dock.animate([{ opacity: .4, transform: mini ? 'scale(1.15)' : 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.32,.72,0,1)' });
    }
    // 几秒后正片还没开始（YouTube 先放广告，或手机浏览器不许自动出声），就展开，让人能点到"跳过"或播放键；
    // 正片一开始再自动缩回。中途自己点过大小，就不再管。
    function watch(d) {
      var f = d.querySelector('iframe'), state = null, n = 0, tm = setInterval(function () {
        if (d !== dock || d.hands) return stop();
        if (state === null) f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
        if (state === 1) { if (d.auto) size(true); return stop(); }
        if (++n > 8 && !d.auto && (state === -1 || state === 5 || state === 2) && d.classList.contains('mini')) { d.auto = true; size(false); } // 3 = 正在缓冲，继续等
      }, 400);
      function hear(e) { if (e.source !== f.contentWindow) return; try { var m = JSON.parse(e.data), v = m.info && m.info.playerState; if (typeof v === 'number') state = v; } catch (x) {} }
      function stop() { clearInterval(tm); window.removeEventListener('message', hear); }
      window.addEventListener('message', hear);
    }
    btn.addEventListener('click', function () {
      if (dock) return close();
      var id = btn.dataset.yt, from = '&start=' + btn.dataset.start, name = btn.dataset.title + ' by ' + btn.dataset.artist;
      dock = document.createElement('section'); dock.className = 'dock' + (matchMedia('(min-width: 1800px)').matches ? '' : ' mini'); dock.setAttribute('aria-label', 'Music player');
      dock.innerHTML = '<p><button type="button" class="nm" title="Resize player">' + btn.dataset.title + '<small>' + btn.dataset.artist + '</small></button><a target="_blank" rel="noopener" href="' + btn.dataset.apple + '">Apple Music</a><button type="button" class="sm" aria-label="Shrink player">–</button><button type="button" class="x" aria-label="Close player">✕</button></p>' +
        '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + from + '" title="' + name + '" allow="autoplay *; encrypted-media *; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
      dock.addEventListener('click', function (e) {
        if (e.target.closest('.x')) { close(); btn.focus({ preventScroll: true }); }
        else if (dock.classList.contains('mini')) { this.hands = true; size(false); }
        else if (e.target.closest('.sm, .nm')) { this.hands = true; size(true); }
      });
      document.body.appendChild(dock); btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); watch(dock);
      if (!still) dock.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.32,.72,0,1)' });
    });
  }

  // ---- 放着音乐时点进报告：报告盖在主页上面打开，主页（和里面的播放器）不卸载，音乐不断 ----
  // 地址栏、后退、前进都和真的换了页一样；没在放音乐时就是普通跳转。
  function sheet(playing) {
    var root = document.documentElement, fr = null, back = null, title = document.title;
    function open(url) {
      if (fr) return;
      var f = fr = document.createElement('iframe'), film = window.film, was = !!(film && film.playing); f.className = 'sheet'; f.src = url; f.title = 'Report';
      back = { y: window.pageYOffset, play: was }; document.body.appendChild(f);
      (function wait() {
        if (fr !== f) return; var d = null; try { d = f.contentDocument; } catch (e) {}
        if (!d || d.URL === 'about:blank' || d.readyState === 'loading') return setTimeout(wait, 30);
        d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (a && a.host !== location.host) { a.target = '_blank'; a.rel = 'noopener'; } }, true);
        d.documentElement.style.overscrollBehavior = 'contain';
        document.title = d.title; root.classList.add('sheet-on'); f.contentWindow.focus(); if (was) film.pause();
      })();
    }
    function close() {
      if (!fr) return; fr.remove(); fr = null; root.classList.remove('sheet-on'); document.title = title;
      window.scrollTo({ top: back.y, behavior: 'auto' }); if (back.play) window.film.play();
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="blobq-llm.html"]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !playing()) return;
      e.preventDefault(); history.pushState({ sheet: a.href }, '', a.href); open(a.href);
    });
    window.addEventListener('popstate', function (e) { if (e.state && e.state.sheet) open(e.state.sheet); else close(); });
    KX.sheetHome = function (url) { history.pushState(null, '', url); close(); }; // 报告导航栏上的回主页按钮调用
  }

  // ---- 深浅色 ----
  // 默认跟随设备。按钮选了和设备不同的才记住；一旦和设备一致就清掉，继续跟随。
  function theme(btn) {
    var root = document.documentElement, k = 'kx-theme', mq = matchMedia('(prefers-color-scheme: dark)');
    var q = /[?&]theme=(light|dark)/.exec(location.search); // 预览用：?theme=light 强制主题
    function sys() { return mq.matches ? 'dark' : 'light'; }
    function pin(v) {
      if (v === sys()) v = null;
      root.classList.remove('dark', 'light');
      if (v) root.classList.add(v);
      try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {}
    }
    function saved() { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function now() { return root.classList.contains('dark') ? 'dark' : root.classList.contains('light') ? 'light' : sys(); }
    if (q) root.classList.add(q[1]); else pin(saved());
    if (mq.addEventListener) mq.addEventListener('change', function () { if (!q) pin(saved()); });
    window.addEventListener('storage', function (e) { if (e.key === k && !q) pin(saved()); }); // 盖在上面的报告页换了主题，主页跟着换
    if (btn) btn.addEventListener('click', function () { pin(now() === 'dark' ? 'light' : 'dark'); });
  }

  // ---- 去过的国家 / 地区：点阵世界地图 ----
  // 名单写死在 VISITED 里。要临时改名单，在网址后加 ?edit 就能直接点地图勾选。
  var VISITED = ['Singapore', 'Australia', 'Austria', 'China', 'Denmark', 'France', 'Germany', 'Hong Kong', 'Italy', 'Japan',
    'Malaysia', 'Sweden', 'Taiwan', 'Thailand', 'United Arab Emirates'];
  function mountMap(el, opt) {
    var W = window.KX_WORLD;
    if (!el || !W) return;
    opt = opt || {};
    var home = opt.home || 'Singapore', key = 'kx-visited', NS = 'http://www.w3.org/2000/svg', U = 10;
    var visited = (opt.visited || VISITED).slice();
    var edit = false;
    if (edit) {
      try { var sv = JSON.parse(localStorage.getItem(key)); if (Array.isArray(sv)) visited = sv; } catch (e) {}
    }
    el.classList.add('wm');
    el.innerHTML = '<div class="wm-map"><svg viewBox="0 0 ' + W.cols * U + ' ' + W.rows * U + '" role="img" aria-label="Dot map of the world with the places I have been highlighted"></svg><svg class="wm-top" viewBox="0 0 ' + W.cols * U + ' ' + W.rows * U + '" aria-hidden="true"></svg><span class="wm-tip"></span></div>' +
      '<p class="wm-read"></p>' +
      (edit ? '<p class="wm-hint"><span class="todo">预览模式：直接点地图，标记或取消你去过的国家 / 地区（会记在这个浏览器里）。选完把上面这行名单发给我。</span></p>' : '');
    var svg = el.querySelector('svg'), topSvg = el.querySelector('.wm-top'), tip = el.querySelector('.wm-tip'), read = el.querySelector('.wm-read');
    var owner = {}, dots = [], homeDot = null;
    W.c.forEach(function (c, i) {
      dots[i] = c[1].map(function (idx) {
        var col = idx % W.cols, row = Math.floor(idx / W.cols), d = document.createElementNS(NS, 'circle');
        d.setAttribute('cx', (col + 0.5) * U); d.setAttribute('cy', (row + 0.5) * U); d.setAttribute('r', 3.3);
        svg.appendChild(d); owner[idx] = i;
        if (c[0] === home && !homeDot) homeDot = d;
        return d;
      });
    });
    if (homeDot) {
      var ring = document.createElementNS(NS, 'circle');
      ring.setAttribute('cx', homeDot.getAttribute('cx')); ring.setAttribute('cy', homeDot.getAttribute('cy')); ring.setAttribute('r', 5);
      ring.setAttribute('class', 'wm-ring'); topSvg.appendChild(ring);
      homeDot.setAttribute('r', 4.6); homeDot.classList.add('home'); topSvg.appendChild(homeDot);
    }
    // 航线风格（默认）：从 home 出发，向每个去过的地方画一条弧线。传 style:'dots' 可退回只点亮的样式。
    var arcG = null, arcOf = {};
    if ((opt.style || 'arcs') === 'arcs' && homeDot) {
      el.classList.add('wm-arcs-on');
      arcG = document.createElementNS(NS, 'g'); arcG.setAttribute('class', 'wm-arcs');
      topSvg.insertBefore(arcG, ring);
    }
    function mk(tag, attrs) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      return n;
    }
    function anchor(i) { // 该国点阵里离重心最近的那个点，作为弧线落点
      var sx = 0, sy = 0, best = null, bd = 1e9;
      dots[i].forEach(function (d) { sx += +d.getAttribute('cx'); sy += +d.getAttribute('cy'); });
      sx /= dots[i].length; sy /= dots[i].length;
      dots[i].forEach(function (d) {
        var q = Math.pow(d.getAttribute('cx') - sx, 2) + Math.pow(d.getAttribute('cy') - sy, 2);
        if (q < bd) { bd = q; best = d; }
      });
      return [+best.getAttribute('cx'), +best.getAttribute('cy')];
    }
    function drawArcs() {
      if (!arcG) return;
      arcG.innerHTML = ''; arcOf = {};
      var hx = +homeDot.getAttribute('cx'), hy = +homeDot.getAttribute('cy'), still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still\b/.test(location.search), list = [];
      el.classList.toggle('wm-still', still); // 减少动态效果时（或网址带 ?still）直接显示画好的状态
      W.c.forEach(function (c, i) {
        if (c[0] === home || visited.indexOf(c[0]) < 0) return;
        var a = anchor(i);
        list.push({ i: i, x: a[0], y: a[1], d: Math.sqrt(Math.pow(a[0] - hx, 2) + Math.pow(a[1] - hy, 2)) || 1 });
      });
      list.sort(function (a, b) { return a.d - b.d; });
      list.forEach(function (t, k) {
        var nx = -(t.y - hy) / t.d, ny = (t.x - hx) / t.d;
        if (ny > 0) { nx = -nx; ny = -ny; } // 弧线一律向上拱
        var b = Math.max(14, t.d * 0.26), cx = (hx + t.x) / 2 + nx * b, cy = (hy + t.y) / 2 + ny * b;
        var d = 'M' + hx + ' ' + hy + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + t.x + ' ' + t.y, delay = 0.25 + k * 0.09;
        var path = mk('path', { d: d, pathLength: 1 }); path.style.animationDelay = delay + 's';
        var end = mk('circle', { cx: t.x, cy: t.y, r: 4, 'class': 'wm-end' }); end.style.animationDelay = (delay + 0.8) + 's';
        arcG.appendChild(path); arcG.appendChild(end); arcOf[t.i] = path;
        if (!still) { // 沿弧线飞过去的小亮点，每条线每 9 秒飞一次
          var fly = mk('circle', { r: 2.4, 'class': 'wm-fly', opacity: 0 }), beg = (2.2 + k * 0.6) + 's';
          fly.appendChild(mk('animateMotion', { path: d, dur: '9s', begin: beg, repeatCount: 'indefinite', calcMode: 'linear', keyPoints: '0;1;1', keyTimes: '0;0.22;1' }));
          fly.appendChild(mk('animate', { attributeName: 'opacity', values: '0;1;1;0;0', keyTimes: '0;0.02;0.2;0.22;1', dur: '9s', begin: beg, repeatCount: 'indefinite' }));
          arcG.appendChild(fly);
        }
      });
    }
    function paint() {
      W.c.forEach(function (c, i) {
        var on = visited.indexOf(c[0]) >= 0;
        dots[i].forEach(function (d) { d.classList.toggle('v', on); });
      });
      var names = visited.filter(function (n) { return n !== home; }).sort();
      if (visited.indexOf(home) >= 0) names.unshift(home + ' (home)');
      read.innerHTML = '<b>' + visited.length + '</b> ' + (visited.length === 1 ? 'place' : 'countries and regions') + ' so far: ' + names.join(' · ');
      drawArcs();
    }
    function at(ev) {
      var r = svg.getBoundingClientRect();
      var col = Math.floor((ev.clientX - r.left) / r.width * W.cols), row = Math.floor((ev.clientY - r.top) / r.height * W.rows);
      var i = owner[row * W.cols + col];
      return i === undefined ? null : { i: i, x: (col + 0.5) / W.cols * r.width, y: (row + 0.5) / W.rows * r.height };
    }
    var hov = -1;
    function setHov(i) {
      if (i === hov) return;
      if (hov >= 0) dots[hov].forEach(function (d) { d.classList.remove('hov'); });
      hov = i;
      if (hov >= 0) dots[hov].forEach(function (d) { d.classList.add('hov'); });
      if (arcG) {
        arcG.classList.toggle('dim', !!arcOf[i]);
        for (var k in arcOf) arcOf[k].classList.toggle('hot', +k === i);
      }
    }
    svg.addEventListener('mousemove', function (ev) {
      var h = at(ev);
      setHov(h ? h.i : -1);
      if (h) { tip.textContent = W.c[h.i][0]; tip.style.left = h.x + 'px'; tip.style.top = h.y + 'px'; tip.style.opacity = 1; }
      else tip.style.opacity = 0;
    });
    // 会动的线和亮点单独一层，不连累底下两千个点重画；滚出屏幕就停
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { var on = es[es.length - 1].isIntersecting; el.classList.toggle('wm-off', !on); if (on) topSvg.unpauseAnimations(); else topSvg.pauseAnimations(); }).observe(el);
    svg.addEventListener('mouseleave', function () { setHov(-1); tip.style.opacity = 0; });
    if (edit) {
      svg.addEventListener('click', function (ev) {
        var h = at(ev);
        if (!h) return;
        var n = W.c[h.i][0], k = visited.indexOf(n);
        if (k >= 0) visited.splice(k, 1); else visited.push(n);
        try { localStorage.setItem(key, JSON.stringify(visited)); } catch (e) {}
        paint();
      });
    }
    paint();
  }

  // ---- 泳道式时间线：年份为行，学业 / 工作 / 产出为列 ----
  var laneRows = [
    { label: '2026', ys: ['2026'], school: 'ntu', work: 'astar' },
    { label: '2025', ys: ['2025'], school: 'ntu', work: 'astar' },
    { label: '2024', ys: ['2024'], school: 'ntu', work: 'astar' },
    { label: '2023', ys: ['2023'], school: 'ntu', work: 'astar' },
    { label: '2021–22', ys: ['2021', '2022'], work: 'astar' },
    { label: '2020', ys: ['2020'], school: 'nus', work: 'astar' },
    { label: '2019', ys: ['2019'], school: 'sysu' },
    { label: '2017–18', ys: ['2017', '2018'], school: 'sysu' }
  ];
  function laneOf(e) {
    if (e.t === 'edu' || (e.t === 'award' && e.org === 'sysu')) return 'school';
    if (e.t === 'job' || (e.t === 'award' && e.org === 'astar')) return 'work';
    return 'out';
  }
  function lanesHTML() {
    function cell(row, name) {
      var org = row[name], items = events.filter(function (e) { return row.ys.indexOf(e.d.slice(0, 4)) >= 0 && laneOf(e) === name; });
      var html = items.map(function (e) { return '<p>' + types[e.t].icon + ' ' + e.h + (e.when || e.nomonth ? '' : '<small>' + month(e) + '</small>') + '</p>'; }).join('');
      if (!html && org) html = '<span class="quiet">' + orgs[org].name + '</span>';
      return '<div class="c' + (org ? ' on' : '') + (items.length ? '' : ' quiet') + '"' + (org ? ' style="--oc:' + orgs[org].color + '"' : '') + '>' + html + '</div>';
    }
    return '<div class="hd"></div><div class="hd">🎓 SCHOOL</div><div class="hd">💼 WORK</div><div class="hd">📄 PAPERS, TALKS, THE REST</div>' +
      laneRows.map(function (r) {
        var cells = cell(r, 'school') + cell(r, 'work') + cell(r, 'out'); // 整行都没有事件的年份标 empty，窄屏下隐藏
        return '<div class="y' + (cells.indexOf('<p>') < 0 ? ' empty' : '') + '">' + r.label + '</div>' + cells;
      }).join('');
  }

  return { L: L, orgs: orgs, papers: papers, events: events, types: types, when: when, month: month, paper: paper, byYear: byYear, orgChip: orgChip, mountDemo: mountDemo, clock: clock, cites: cites, theme: theme, folds: folds, shots: shots, tune: tune, mountMap: mountMap, lanesHTML: lanesHTML };
})();
