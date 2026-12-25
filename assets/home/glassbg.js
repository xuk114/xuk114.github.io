// 玻璃卡片的背景：一张 WebGL 画布，一遍画完"底色 + 几何图形 + 每张卡片里折射、磨砂后的样子"。
// 卡片本身不用 backdrop-filter（大面积时每帧都要重新截取背后的画面，4K 高刷屏吃不消），只叠半透明填充和高光。
// 图案钉在页面坐标上，和内容一起滚，不需要脚本去追滚动位置，所以不会抖。画布只比视口高一截，
// 快滚出这一截时才整块挪动并重画一次，平时滚动没有任何开销。
// 手机上改用一组 512 px 高的小画布拼起来（tiled）：滚动时一次最多补一小块，没有整块重画的那一下卡顿，
// Safari 收放地址栏也不用重建。
// KX.glassCards('section.c, article.c')。没有 WebGL 时什么都不做，页面保持 glass.css 里的普通磨砂。
(function () {
  window.KX = window.KX || {};
  // 颜色和位置同 glass.css 的 --art / --bg。art：[半径 vmax, x, y, 颜色 rgba]
  var ART = [[40, .10, .06], [34, .92, .10], [30, .58, .52], [40, .88, .92], [38, .12, .90]];
  var SKIN = {
    light: { bg: [247, 243, 237], sat: 1.5, art: [[255, 160, 118, .66], [255, 204, 122, .62], [255, 190, 170, .40], [255, 140, 146, .50], [170, 164, 255, .46]] },
    dark: { bg: [14, 12, 11], sat: 1.4, art: [[206, 86, 40, .56], [156, 100, 30, .44], [120, 50, 40, .30], [156, 48, 74, .46], [70, 66, 160, .46]] }
  };
  // 几何图形的颜色：三档浅色调、一个强调色。底色是 SKIN 里的 bg
  var PAL = { light: ['f0e9df', 'eddfd1', 'e9cdb9', 'e2a387'], dark: ['1a1614', '221b17', '33241c', '8a4b32'] };
  var MAX = 16, PAD = 520, TALL = 1100; // 画布比视口上下各多出 PAD；底色渐变每 TALL px 镜像重复一次
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = 'precision highp float;' +
    'uniform vec2 cv,vp;uniform float px,pad,mul,sat,nc;uniform vec3 bg,ag[5];uniform vec4 ac[5];uniform float clr; uniform vec3 pl[4];uniform vec4 rc[' + MAX + '];uniform float rr[' + MAX + '];' +
    // 视口坐标 p 处的背景；s = 图形边缘的虚化半径
    'vec2 fold(vec2 p){return vec2(p.x,abs(mod(p.y+vp.y,2.*vp.y)-vp.y));}' +
    'vec3 art(vec2 p){p=fold(p);vec3 c=bg;float M=max(vp.x,vp.y)*.01;' +
    'for(int j=0;j<5;j++){int i=4-j;vec3 g=i==0?ag[0]:i==1?ag[1]:i==2?ag[2]:i==3?ag[3]:ag[4];vec4 k=i==0?ac[0]:i==1?ac[1]:i==2?ac[2]:i==3?ac[3]:ac[4];float f=i==2?.72:.7;c=mix(c,k.rgb,k.a*mul*clamp(1.-distance(p,g.yz*vp)/(g.x*M*f),0.,1.));}return c;}' +
    'vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1.,0.)).x,f.x),mix(h2(i+vec2(0.,1.)).x,h2(i+1.).x,f.x),f.y);}' +
    'vec3 pick(float k){return k<.5?pl[0]:k<1.5?pl[1]:k<2.5?pl[2]:pl[3];}' +
    // 一格里的图形，返回到边界的距离（格宽 = 1，里面为正）。f 已随机转过方向
    'float shape(vec2 f,float k){if(k<.30)return 1.-length(f);if(k<.46)return min(.5-length(f-vec2(.5,0.)),f.y+1.);if(k<.60)return .3-length(f-.5);if(k<.76){float l=length(f);return min(1.-l,l-.62);}if(k<.90)return min(1.-length(f),1.-length(1.-f));return (1.-f.x-f.y)*.7071;}' +
    'vec2 turn(vec2 f,float r){r=floor(r*4.);return r>2.?vec2(1.-f.y,f.x):r>1.?1.-f:r>0.?vec2(f.y,1.-f.x):f;}' +
    // 包豪斯拼块：图形成簇出现，簇和簇之间整片留白；大多贴近底色，偶尔一个淡淡的强调色。
    // p 页面坐标，s 虚化半径（卡片外接近 0，磨砂里约 24）
    'vec3 back(vec2 p,float s){const float Z=150.;vec3 c=mix(bg,art(p),.16);vec2 i=floor(p/Z),h=h2(i+7.),g=h2(i*1.3+41.),e=h2(i*2.1+13.),f=turn(p/Z-i,h.x);float w=max(s,.7)/Z,d=shape(f,h.y);' +
    'float on=step(clr,max(i.x*Z-vp.x*.5,vp.x*.5-(i.x+1.)*Z))*step(e.x,.92*smoothstep(.46,.74,vn(i/3.1+5.)));' +
    'float k=g.x<.46?0.:g.x<.80?1.:g.x<.93?2.:3.;return mix(c,pick(k),on*(k>2.5?.62:1.)*smoothstep(-w,w,d));}' +
    // 凸起的圆边（squircle）按折射定律算出的偏移，最外沿归一到 1
    'float lens(float x){x=clamp(x,.05,1.);float u=1.-x,h=pow(1.-u*u*u*u,.25),th=atan(u*u*u/(h*h*h)*1.6);return tan(th-asin(sin(th)/1.5))*(h+.35)/.6237;}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,cv.y-gl_FragCoord.y)/px;p.y+=pad;vec3 c=back(p,.8/px);' +
    'for(int i=0;i<' + MAX + ';i++){if(float(i)>=nc)break;vec4 r=rc[i];vec2 h=r.zw*.5,q0=p-r.xy-h,q=abs(q0)-h+rr[i];if(max(q.x,q.y)>rr[i]+1.)continue;' +
    'vec2 n;float d;if(q.x>0.&&q.y>0.){float l=length(q);n=q/max(l,.001);d=rr[i]-l;}else if(q.x>q.y){n=vec2(1.,0.);d=rr[i]-q.x;}else{n=vec2(0.,1.);d=rr[i]-q.y;}' +
    'float cov=clamp(d*px+.5,0.,1.);if(cov<=0.)continue;n*=sign(q0);float t=clamp(d/32.,0.,1.),e=lens(t)*36.*(1.-smoothstep(.85,1.,t)),s=mix(1.5,24.,smoothstep(.2,1.,t));vec3 g;' +
    'if(t<1.)g=vec3(back(p-n*e*1.07,s).r,back(p-n*e,s).g,back(p-n*e*.93,s).b);else g=back(p,s);' +
    'g=mix(g,bg,.22*smoothstep(.2,1.,t));g=clamp(mix(vec3(dot(g,vec3(.213,.715,.072))),g,sat),0.,1.);c=mix(c,g,cov);break;}' +
    'c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}';

  KX.glassCards = function (sel) {
    var root = document.documentElement;
    if (/[?&]noliquid\b/.test(location.search) || (window.matchMedia && matchMedia('(prefers-reduced-transparency: reduce)').matches)) return false;
    var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn('glass shader', gl.getShaderInfoLog(s)); }
    var rep = document.querySelector('.rep'), pr, U, tiled = !!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);
    function isDark() { return root.classList.contains('dark') || (!root.classList.contains('light') && matchMedia('(prefers-color-scheme: dark)').matches); }
    function setup() {
    pr = gl.createProgram(); U = {};
    sh(gl.VERTEX_SHADER, VS); sh(gl.FRAGMENT_SHADER, FS); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr); gl.uniform3fv(u('ag'), flat(ART)); gl.uniform1f(u('mul'), rep ? .6 : 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return true;
    }
    if (!setup()) return false;
    function u(n) { return U[n] || (U[n] = gl.getUniformLocation(pr, n)); }
    function flat(a) { return new Float32Array([].concat.apply([], a)); }
    function rgba(a) { return flat(a.map(function (k) { return [k[0] / 255, k[1] / 255, k[2] / 255, k[3]]; })); }

    var box = document.createElement('div'); box.className = 'gl-box'; box.setAttribute('aria-hidden', 'true'); if (!tiled) box.appendChild(cv); document.body.appendChild(box); root.classList.add('gl');
    var els = [].slice.call(document.querySelectorAll(sel)).slice(0, MAX), rad = [], W = 0, H = 0, px = 1, raf = 0, top = 0, dead = false;
    var T = 512, AHEAD = 768, tiles = [], ver = 0, settle = 0; // 手机：每块的高度、屏幕外提前画多远
    function skin() {
      var dark = isDark(), k = SKIN[dark ? 'dark' : 'light'];
      gl.uniform3fv(u('pl'), flat(PAL[dark ? 'dark' : 'light'].map(function (x) { var n = parseInt(x, 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; })));
      gl.uniform3f(u('bg'), k.bg[0] / 255, k.bg[1] / 255, k.bg[2] / 255); gl.uniform1f(u('sat'), k.sat); gl.uniform4fv(u('ac'), rgba(k.art));
      dirty();
    }
    function frame() { gl.uniform2f(u('cv'), cv.width, cv.height); gl.uniform2f(u('vp'), W, TALL); gl.uniform1f(u('clr'), rep ? rep.clientWidth / 2 + 12 : -1e5); gl.uniform1f(u('px'), px); }
    function size() {
      if (tiled) return sizeTiles();
      W = root.clientWidth; H = window.innerHeight; var h = H + 2 * PAD;
      px = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(9e6 / (W * h))); // 像素总数封顶 900 万（不是每帧都画，可以给足清晰度）
      cv.width = Math.round(W * px); cv.height = Math.round(h * px); cv.style.width = W + 'px'; cv.style.height = h + 'px';
      gl.viewport(0, 0, cv.width, cv.height); frame();
      rad = els.map(function (e) { return parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0; }); draw();
    }
    var R = new Float32Array(MAX * 4), Q = new Float32Array(MAX);
    function cards(a, b, y) { // 页面坐标 a..b 之间的卡片交给着色器
      var n = 0;
      els.forEach(function (e, i) { var r = e.getBoundingClientRect(); if (r.bottom + y < a || r.top + y > b || !r.width) return; R.set([r.left, r.top + y, r.width, r.height], n * 4); Q[n++] = Math.min(rad[i], r.width / 2, r.height / 2); });
      gl.uniform4fv(u('rc'), R); gl.uniform1fv(u('rr'), Q); gl.uniform1f(u('nc'), n); gl.uniform1f(u('pad'), a); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function sizeTiles() {
      H = window.innerHeight; var w = root.clientWidth, n = Math.ceil((Math.max(H, screen.height, screen.width) + 2 * AHEAD) / T) + 1;
      if (w === W && n === tiles.length) return ask(); // 只是地址栏收放
      W = w; px = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * px); cv.height = Math.round(T * px);
      gl.viewport(0, 0, cv.width, cv.height); frame();
      while (tiles.length < n) { var c = document.createElement('canvas'); box.appendChild(c); tiles.push({ el: c, k: null, ver: -1 }); }
      tiles.forEach(function (t) { t.el.width = cv.width; t.el.height = cv.height; t.el.style.width = W + 'px'; t.el.style.height = T + 'px'; t.g = t.el.getContext('2d', { alpha: false }); t.k = null; t.el.style.visibility = 'hidden'; });
      rad = els.map(function (e) { return parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0; }); draw();
    }
    function drawTiles() {
      var y = window.pageYOffset, k, t, far = [], a = Math.max(0, Math.floor((y - AHEAD) / T)), b = Math.floor((y + H + AHEAD) / T);
      function paint(k) { t = tiles[k % tiles.length]; cards(k * T, k * T + T, y); t.g.drawImage(cv, 0, 0); if (t.k !== k) { t.el.style.transform = 'translateY(' + k * T + 'px)'; t.el.style.visibility = ''; } t.k = k; t.ver = ver; }
      for (k = a; k <= b; k++) {
        t = tiles[k % tiles.length]; if (t.k === k && t.ver === ver) continue;
        if (k * T < y + H && k * T + T > y) paint(k); else if (t.k !== k || !settle) far.push(k); // 屏幕里的马上画，屏幕外的一帧补一块
      }
      far.sort(function (p, q) { var m = (y + H / 2) / T - .5; return Math.abs(p - m) - Math.abs(q - m); });
      if (far.length) paint(far[0]); if (far.length > 1) ask();
    }
    function dirty() { ver++; ask(); if (tiled) { clearTimeout(settle); settle = setTimeout(function () { settle = 0; ask(); }, 150); } }
    function draw() {
      if (dead) return; if (tiled) return drawTiles();
      var y = window.pageYOffset; top = Math.round(y - PAD);
      cards(top, top + H + 2 * PAD, y);
      cv.style.transform = 'translateY(' + top + 'px)';
    }
    function tick() { raf = 0; draw(); }
    function scrolled() { if (tiled || Math.abs(window.pageYOffset - PAD - top) > PAD * .55) ask(); }
    function ask() { if (!raf) raf = requestAnimationFrame(tick); }
    window.addEventListener('scroll', scrolled, { passive: true }); window.addEventListener('resize', size);
    if (window.ResizeObserver) { var ro = new ResizeObserver(dirty); els.forEach(function (e) { ro.observe(e); }); }
    new MutationObserver(skin).observe(root, { attributes: true, attributeFilter: ['class'] });
    var mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', skin);
    cv.addEventListener('webglcontextrestored', function () { if (tiled && setup()) { dead = false; W = 0; skin(); size(); } });
    cv.addEventListener('webglcontextlost', function (e) { dead = true; if (tiled) return e.preventDefault(); // 手机切到后台会收回显卡资源：已画好的小块还在，回来再接着画
       root.classList.remove('gl'); box.remove(); }); // 显卡重置：退回普通磨砂
    skin(); size();
    return true;
  };
})();
