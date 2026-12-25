// 底部导航栏：标签 + 主题按钮。选中的底块带弹簧，可以像 iOS 标签栏一样按住左右拖。
// KX.mountNav({ home: 'timeline-glass.html', tabs: [...] })：子页面用自己的章节做标签，左边多一个回主页的按钮。
(function () {
  window.KX = window.KX || {};
  // [标签, 锚点 id, 主页上对应的元素, 窄屏短写]
  var HOME = [['Home', 'top', '.me'], ['Latest Projects', 'latest', '.bq', 'Latest'], ['Papers', 'papers-1', '.p'], ['Working &amp; Education', 'timeline', '.lanes-card', 'Work &amp; Edu'], ['Miscs', 'miscs', '.map']];
  KX.mountNav = function (opt) {
    opt = opt || {};
    var TABS = opt.tabs || HOME, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, n = TABS.length;
    var nav = document.createElement('nav'); nav.className = 'nv'; nav.setAttribute('aria-label', 'Sections');
    nav.innerHTML = (opt.home ? '<div class="nv-one"><i class="nv-bg"></i><a class="nv-home" href="' + opt.home + '#latest" title="Homepage" aria-label="Back to homepage">←</a></div>' : '') + '<div class="nv-tabs"><i class="nv-bg"></i><i class="nv-pill"></i>' + TABS.map(function (t) { return '<a href="#' + t[1] + '">' + (t[3] ? '<span class="lg">' + t[0] + '</span><span class="sm">' + t[3] + '</span>' : t[0]) + '</a>'; }).join('') + '<i class="nv-lens"></i></div>' +
      '<div class="nv-one"><i class="nv-bg"></i><button id="theme" type="button" title="Toggle theme" aria-label="Toggle theme">◐</button></div>';
    document.body.insertBefore(nav, document.body.firstChild);
    var bar = nav.querySelector('.nv-tabs'), pill = nav.querySelector('.nv-pill'), lens = nav.querySelector('.nv-lens'), as = [].slice.call(bar.querySelectorAll('a'));
    var secs = TABS.map(function (t) { var e = document.querySelector(t[2]); if (e) e.id = e.id || t[1]; return e; });
    as.forEach(function (a, i) { if (secs[i]) a.href = '#' + secs[i].id; });

    // 每个标签的中心和宽度（标签长短不一），滑动时在相邻两个之间插值
    var mid = [], wid = [];
    function measure() { as.forEach(function (a, i) { wid[i] = a.offsetWidth; mid[i] = a.offsetLeft + wid[i] / 2; }); }
    function mix(a, t) { var i = Math.max(0, Math.min(n - 2, Math.floor(t))); return a[i] + (a[i + 1] - a[i]) * (t - i); }

    // ---- 底块的位置是一根弹簧：x 以"第几个标签"为单位；lift = 透镜抬起的程度 ----
    var sel = -1, x = 0, v = 0, goal = 0, lift = 0, raf = 0, last = 0, drag = null, lock = 0, STEP = 6, bend = null;
    function place() {
      var k = Math.min(.22, Math.abs(v) * .022), c = mix(mid, x), w = mix(wid, Math.max(0, Math.min(n - 1, x)));
      var lw = Math.round(w / STEP) * STEP, sx = 1 + lift * .1 + k, sy = 1 + lift * .2 - k * .5;
      pill.style.width = lens.style.width = lw + 'px'; // 宽度取整到 STEP，剩下的零头用缩放补，两层形状始终一致
      pill.style.transform = lens.style.transform = 'translateX(' + (c - lw / 2).toFixed(2) + 'px) scale(' + (sx * w / lw).toFixed(4) + ',' + sy.toFixed(4) + ')';
      if (bend) bend(lw, lift);
      lens.style.setProperty('--l', lift.toFixed(3));
      lens.style.visibility = lift > .01 ? 'visible' : 'hidden';
      var near = Math.max(0, Math.min(n - 1, Math.round(x))); as.forEach(function (a, i) { a.classList.toggle('on', i === near); });
    }
    function step(t) {
      var dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
      v += ((goal - x) * 210 - v * 21) * dt; x += v * dt;
      var up = drag && drag.on ? 1 : Math.min(1, Math.max(0, Math.abs(goal - x) * 3 + Math.abs(v) * .25 - .05)); lift += (up - lift) * Math.min(1, dt * (up > lift ? 22 : 11));
      if (!drag && Math.abs(goal - x) < .002 && Math.abs(v) < .02 && lift < .01) { x = goal; v = 0; lift = 0; raf = 0; place(); return; }
      place(); raf = requestAnimationFrame(step);
    }
    function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
    function to(i, jump) {
      if (i === sel && !drag) { if (goal !== i) { goal = i; wake(); } return; }
      sel = i; goal = i; as.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (jump || still) { x = i; v = lift = 0; place(); } else wake();
    }
    function go(i) {
      to(i); lock = Date.now() + 900;
      if (secs[i]) window.scrollTo({ top: i ? secs[i].getBoundingClientRect().top + window.pageYOffset - 24 : 0, behavior: still ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', i ? '#' + secs[i].id : location.pathname + location.search);
    }
    as.forEach(function (a, i) { a.draggable = false; a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (!bar.dragged) go(i); }); });

    // ---- 按住拖动 ----
    function at(e) { var px = e.clientX - bar.getBoundingClientRect().left, i = 0; while (i < n - 2 && px > mid[i + 1]) i++; return Math.max(-.12, Math.min(n - .88, i + (px - mid[i]) / (mid[i + 1] - mid[i]))); }
    bar.addEventListener('pointerdown', function (e) { if (e.button) return; bar.dragged = false; drag = { x: e.clientX, on: false, id: e.pointerId }; });
    window.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on && Math.abs(e.clientX - drag.x) > 6) { drag.on = bar.dragged = true; bar.classList.add('drag'); }
      if (drag.on) { goal = at(e); wake(); }
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return; var on = drag.on; drag = null; bar.classList.remove('drag');
      if (on) { var i = Math.max(0, Math.min(n - 1, Math.round(goal))); if (e.type === 'pointerup') { sel = -1; go(i); } else { goal = sel; wake(); } setTimeout(function () { bar.dragged = false; }, 0); }
    }
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);

    // ---- 滚到哪一段就选中哪一段 ----
    function spy() {
      if (drag || Date.now() < lock) return;
      var line = Math.min(innerHeight * .4, 220), i, hit = 0, end = window.pageYOffset + innerHeight >= document.documentElement.scrollHeight - 4;
      for (i = 0; i < n; i++) if (secs[i] && secs[i].getBoundingClientRect().top <= line) hit = i;
      to(end ? n - 1 : hit, sel < 0);
    }
    measure(); // 字体加载完、窗口变宽变窄时重新量
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { measure(); place(); }); as.forEach(function (a) { ro.observe(a); }); }
    // 报告从主页上盖着打开过、又刷新了：此时后退只换网址不换页面，补一次加载
    if (opt.home) {
      var here = location.pathname; window.addEventListener('popstate', function () { if (location.pathname !== here) location.reload(); });
      nav.querySelector('.nv-home').addEventListener('click', function (e) { // 盖在主页上面打开的：收起报告，回到离开时的位置，音乐不断
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        try { if (window !== parent && parent.KX && parent.KX.sheetHome) { e.preventDefault(); parent.KX.sheetHome(this.href.split('#')[0]); } } catch (x) {}
      });
    }
    {
      // 从子页面带锚点跳过来：锚点是脚本加的，浏览器自己找不到，这里补一次定位
      var hs = secs.map(function (e) { return e && '#' + e.id; }).indexOf(location.hash);
      if (location.hash && hs > 0) { var jump = function () { window.scrollTo({ top: secs[hs].getBoundingClientRect().top + window.pageYOffset - 24, behavior: 'auto' }); }; jump(); window.addEventListener('load', jump); }
      spy(); window.addEventListener('scroll', spy, { passive: true }); window.addEventListener('resize', spy);
    }

    if (KX.liquid && document.documentElement.classList.contains('glass')) {
      nav.querySelectorAll('.nv-bg').forEach(function (b) { KX.liquid(b, { bezel: 18, bend: 20, blur: 0, before: 'blur(3.5px)' }); });
      bend = KX.liquidSizes && KX.liquidSizes(lens, STEP, { bezel: 13, bend: 9, zoom: 1.1, fringe: .05, after: 'saturate(1.3)' }, function () { return [Math.min.apply(0, wid), Math.max.apply(0, wid), lens.offsetHeight]; });
    }
    return nav;
  };
})();
