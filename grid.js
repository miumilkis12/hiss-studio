// Сетка клеток по живому видео: клетки мельче там, где контуры (лицо, мечи), крупнее на ровном.
// Фаза 1: светится только обводка клетками. Фаза 2: клетки заполняются, проявляется видео.
window.makeGrid = function (cv, opt) {
  opt = opt || {};
  const gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: false, alpha: !!opt.alpha });
  if (!gl) return null;
  let up1 = false; let lastWH = [9,16];
  const pick = () => { const v = document.getElementById(cv.dataset.src || 'gvid'); if (v && v.tagName === 'VIDEO' && v.readyState < 2) return (up1 || cv.dataset.nofb) ? null : (document.getElementById('gimg') || v); return v; };
  const VS = `#version 300 es
  in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv; out vec4 o;
  uniform sampler2D T; uniform vec2 R; uniform vec2 VA; uniform float t, rev, fill; uniform vec2 M; uniform float MP; uniform float FIT; uniform float TL; uniform float LT; uniform float FL; uniform float UP; uniform float FM; uniform vec2 FC; uniform float DR; uniform float AL, SK, FD, KX, SY, RB; uniform vec4 RC, FE, FK; float gFL = 0.; float gFM = 0.;
  // где на экране лежит видео: по высоте экрана, по центру
  vec2 VS(){ if(RC.z>0.) return RC.zw; float h = R.y*1.16; if(FIT>.5){ h = max(R.y, R.x*VA.y/VA.x); if(UP>.5) h = min(h, R.y*1.04); } return vec2(h*VA.x/VA.y, h); }
  vec2 toV(vec2 px){ vec2 sz = VS(); vec2 o = RC.z>0. ? RC.xy : vec2((R.x-sz.x)*.5, FIT>.5 ? (R.y-sz.y)*.5 : R.y-sz.y); o.y += SY; vec2 r0 = (px-o)/sz; if(gFL>.5) r0.x = 1.-r0.x; if(gFM>0.){ vec2 dq = (r0-FC)/vec2(.165,.145); if(dot(dq,dq)<1.) r0.x = 2.*FC.x - r0.x; } return r0; }
  float L(vec2 v){ if(v.x<0.||v.y<0.||v.x>1.||v.y>1.) return 0.; vec3 c = texture(T, v).rgb; return dot(c, vec3(.299,.587,.114)); }
  vec3 C(vec2 v){ if(v.x<0.||v.y<0.||v.x>1.||v.y>1.) return vec3(0.); return texture(T, v).rgb; }
  float edge(vec2 px, float s){ vec2 a = toV(px); vec2 d = vec2(s)/VS();
    float gx = L(a+vec2(d.x,0.)) - L(a-vec2(d.x,0.)); float gy = L(a+vec2(0.,d.y)) - L(a-vec2(0.,d.y));
    return length(vec2(gx,gy)); }
  float h21(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5); }
  void main(){
    vec2 px = uv*R;
    // стекание: каждый квадратик отрывается сам (снизу вверх, со своей задержкой) и падает вниз с ускорением
    vec2 px0 = px;
    if (DR > 0.) { float cs = 12.*R.y/1000.; float cx = floor(px.x/cs); float j0 = floor(px.y/cs); float hit = -1.; float oy = 0.;
      for (int n = 0; n < 90; n++) { float j = j0 + float(n); float yj = j*cs;
        float rd = fract(sin(dot(vec2(cx, j), vec2(12.9898, 78.233)))*43758.5453);
        float rg = fract(rd*17.31); float dj = (yj/R.y)*.28 + rd*.6; float tt = max(0., DR*1.7 - dj);
        float jit = tt > 0. ? sin(tt*90. + rd*6.28)*cs*.04*exp(-tt*25.) : 0.; // отрыв: лёгкое вздрагивание
        float o = R.y*(1.5 + rg*1.6)*tt*tt + jit;
        if (px.y >= yj - o && px.y < yj - o + cs) { hit = j; oy = o; break; }
        if (yj > R.y*1.05) break; }
      if (hit < 0.) px = vec2(-1e5); else px.y += oy; }
    vec2 Mx = M - (px0 - px); // мышь в координатах падающего квадрата
    // зеркало включается не сразу: блоки клеток переключаются по одному, картинка «пересыпается»
    { vec2 bk = floor(px/(24.*R.y/1000.)); float hb = fract(sin(dot(bk, vec2(12.9898,78.233)))*43758.5453); gFL = FL > 0. ? step(hb, FL) : 0.; gFM = FM > 0. ? step(hb, FM) : 0.; }
    // объём: яркое (цветы, лицо) ближе к зрителю, при наклоне сдвигается сильнее фона
    { float l0 = L(toV(px)); px += vec2(TL*(l0-.25)*R.y*.045, -abs(TL)*(l0-.25)*R.y*.01); }
    // фон: выгнутая сетка, как экран-купол
    vec2 q = (uv-.5)*vec2(R.x/R.y,1.); float r2 = dot(q,q); vec2 b = q*(1.+.28*r2);
    vec2 g = abs(fract(b*vec2(9.,9.)+.5)-.5)/fwidth(b*9.); float gl = 1.-min(min(g.x,g.y),1.);
    vec3 col = vec3(.035,.036,.04) + vec3(.55,.57,.6)*gl*.3*(1.-smoothstep(.2,.9,length(q)));
    // мышь: рядом с курсором клетки крупнеют и рассыпаются
    float md = length(px0 - M)/R.y; float mk = MP*exp(-md*md*110.); float mk2 = MP*exp(-md*md*55.);
    // разлёт: клетки у курсора отталкиваются наружу, в центре открывается «окно»
    float push = MP*R.y*.02*exp(-md*md*14.); vec2 dir = (px0 - M)/max(length(px0 - M), 1.);
    float hole = 1.;
    px -= dir*push;
    // дерево клеток: 96 → 48 → 24 → 12 → 6 → 3 px
    float s = 96.*R.y/1000.; vec2 cell = floor(px/s)*s; float lvl = 0.;
    for(int i=0;i<5;i++){
      float e = edge(cell+s*.5, s*.5);
      float lumC = L(toV(cell+s*.5));
      float need = e*3.2 + lumC*.55*float(i<2);
      float thr = .05 + float(i)*.05;
      if(need < thr) break;
      s *= .5; cell = floor(px/s)*s; lvl += 1.;
    }
    vec2 cc = cell + s*.5; vec2 vv = toV(cc);
    float inside = step(0.,vv.x)*step(0.,vv.y)*step(vv.x,1.)*step(vv.y,1.);
    vec3 vc = C(vv); float lum = dot(vc, vec3(.299,.587,.114));
    float e = edge(cc, s);
    // клетка: заливка с тонким зазором, внутри мелкая «пиксельная» фактура
    vec2 f = (px-cell)/s;
    // под мышкой клетка сжимается в маленький квадрат и отлетает от курсора в случайную сторону
    { float sc = 1. - .6*mk2; vec2 jr = vec2(h21(cell*1.7), h21(cell*2.3)) - .5; vec2 cd = normalize(cc - Mx + 1e-3);
      vec2 off = (cd*.9 + jr*1.4)*mk2*1.1; f = (f - .5 - off)/sc + .5;
      if (mk2 > .02 && (f.x < 0. || f.y < 0. || f.x > 1. || f.y > 1.)) { o = vec4(vec3(.035,.036,.04) + vec3(.5,.52,.55)*gl*.3*(1.-smoothstep(.2,.9,length(q))), 1.); return; } }
    float bd = min(min(f.x,f.y), min(1.-f.x,1.-f.y))*s*(1. - .6*mk2);
    float gap = smoothstep(.0, 1.2, bd);
    float border = 1.-smoothstep(.0, 1.2, bd);
    // цвет: хром (серый с холодным отливом), гранат только на насыщенно-красном (губы)
    float mx = max(vc.r,max(vc.g,vc.b)), mn = min(vc.r,min(vc.g,vc.b)); float sat = mx>0.? (mx-mn)/mx : 0.;
    float red = 0.; { vec2 dv = vec2(7.)/VS();
      for(int k=0;k<9;k++){ vec2 o2 = vec2(float(k%3)-1., float(k/3)-1.)*dv; vec3 z = C(vv+o2); float zx = max(z.r,max(z.g,z.b)), zn = min(z.r,min(z.g,z.b));
        red += step(.5,(zx-zn)/max(zx,1e-3))*step(z.g*1.7,z.r)*step(z.b*1.2,z.r)*step(dot(z,vec3(.299,.587,.114)),.45); }
      red = smoothstep(6.5, 8.5, red); if (FIT < .5) red *= step(vv.y, .55); } // на портрете гранат только на камнях ниже лица, губы не красим
    vec3 chrome = vec3(.93,.96,1.)*pow(lum,.92)*1.15;
    vec3 garnet = mix(vec3(.06,.004,.016), vec3(.27,.025,.07), smoothstep(.12,.5,lum));
    if (RB > .5) { garnet = mix(vec3(.2,.035,.075), vec3(.52,.1,.21), smoothstep(.05,.45,lum)); garnet = mix(garnet, vec3(.8,.6,.67), smoothstep(.62,.98,lum)); } // часы: камни цветом нашего рубина
    vec3 cellc = mix(chrome, garnet, red);
    // камень на груди (lil 07.12 06:54): только центральный кристалл, цвет из кадра, насыщеннее, еле заметное мерцание
    if (FIT < .5) { float mq = clamp((vv.y-.192)/.086,0.,1.); float hw = .05*pow(sin(3.1416*mq),.8); float zone = (1.-smoothstep(hw-.006,hw+.002,abs(vv.x-.535)))*step(.192,vv.y)*step(vv.y,.278); // форма камня по фото
      float rr = step(vc.g*1.35, vc.r)*step(vc.b*1.12, vc.r)*step(.06, vc.r);
      float st = zone*rr; if (st > 0.) { float pl = 1. + .08*sin(t*2.2 + vv.y*9.);
        vec3 rub = mix(vec3(.2,.035,.075), vec3(.52,.1,.21), smoothstep(.05,.45,lum)); rub = mix(rub, vec3(.78,.62,.68), smoothstep(.6,.98,lum)); rub *= pl; // цвета нашего рубина
        cellc = mix(cellc, rub, st); } }
    // появление: клетки заливаются от крупных к мелким и сверху вниз, с разбросом
    float rnd = h21(cell + s);
    float fk = UP > .5 ? smoothstep(0., .12, fill*1.5 - rnd*.12 - uv.y*1.25) : smoothstep(0., .25, fill*1.35 - rnd*.35 - (1.-uv.y)*.12);
    // обводка: светятся рамки клеток на контурах
    float edgeA = smoothstep(.04,.2,e) * inside * smoothstep(0.,.06,vv.x)*smoothstep(0.,.06,1.-vv.x)*smoothstep(0.,.04,vv.y);
    // кинжалы рассыпаются: клетки клинков уходят по одной, кончики первыми (их место занимают летящие квадраты)
    float kk = 0.; { float bm = KX > 0. ? step(KX - (vv.y-.3)*.08, abs(vv.x-.5))*step(.16,vv.y)*step(.06,lum) : step(.5, smoothstep(.42,.6,lum)*(1.-smoothstep(.42,.55,vv.y)));
      kk = step(h21(cell*.7+3.), SK*1.15-.05 + (vv.y-.5)*.3*step(0.,KX))*bm*step(.001,SK); }
    float rk = UP > .5 ? smoothstep(0.,.1, rev*1.4 - rnd*.08 - uv.y*1.2) : smoothstep(0.,.3, rev*1.3 - rnd*.3);
    vec3 line = vec3(.86,.9,.95)*(.35+.65*smoothstep(.1,.35,e));
    float fdl = 1.; if (FD > 0.) { float kp = 0.; if (FK.z > 0.) { vec2 dk2 = (vv - FK.xy)/FK.zw; kp = 1. - smoothstep(.85, 1.15, length(dk2)); } fdl = 1. - FD*(1.-kp); }
    col += line * border * edgeA * rk * (1.-fk*.75) * (1.-kk) * fdl;
    col += vec3(.9,.93,.97) * border * mk * .35 * inside * step(.05, lum);
    float vig = FIT>.5 ? (UP>.5 ? smoothstep(0.,.05,vv.x)*smoothstep(0.,.05,1.-vv.x) : 1.) : smoothstep(0.,.08,vv.x)*smoothstep(0.,.08,1.-vv.x)*smoothstep(0.,.05,vv.y)*smoothstep(0.,.05,1.-vv.y);
    float cov = fk*inside*vig*max(smoothstep(.07+LT,.13+LT*1.25, lum), smoothstep(.12,.3,e)*step(.06,lum));
    cov *= 1. - kk;
    if (FIT > .5 && lvl < 2. && lum < .2) cov = 0.; if (RB > .5 && ((lvl < 2. && lum < .45) || (lvl < 3. && lum < .2))) cov = 0.; if (RB > .5) cov *= 1. - smoothstep(.21,.28,abs(vv.x-.5)); // часы: дым без крупных серых плашек, по бокам чёрный // в сцене лилий без крупных серых плашек в тёмных местах
    if (FE.z > 0.) { vec2 de = (vv - FE.xy)/FE.zw; cov *= smoothstep(.85, 1.15, length(de)); }
    if (AL > .5 && UP > .5) cov *= 1. - smoothstep(.8, .97, vv.y);
    { float keep = 0.; if (FK.z > 0.) { vec2 dk = (vv - FK.xy)/FK.zw; keep = 1. - smoothstep(.85, 1.15, length(dk)); }
      cov *= 1. - FD*(1.-keep)*step(h21(cell*1.9+5.), FD*1.2-.1+(1.-uv.y)*.15); }
    col = mix(col, cellc*gap*(.92+.08*sin(px.y*3.1416)), cov);
    // блик-пробег по клеткам
    float ph = fract(t/7.);
    float sweep = exp(-pow((uv.x*.8+uv.y*.55 - ph*2.6+.5)*7.,2.));
    float fig = fk*inside*smoothstep(.08,.25,lum)*gap;
    col += mix(vec3(.85,.9,1.), vec3(1.), lum)*sweep*(.18+.5*pow(lum,1.5))*fig;
    col += vec3(.9,.93,1.)*exp(-pow((uv.x*.8+uv.y*.55 - ph*2.6+.62)*30.,2.))*.25*fig;
    // низ: блики бегут вдоль скрещённых кинжалов, искры с клинков
    { float low = 1.-smoothstep(.38,.55,uv.y); vec2 qa = (uv-.5)*vec2(R.x/R.y,1.);
      float d1 = dot(qa, normalize(vec2(1.,1.))), d2 = dot(qa, normalize(vec2(-1.,1.)));
      float p1 = fract(t/3.1)*1.6-.9, p2 = fract(t/3.1+.5)*1.6-.9;
      float g = exp(-pow((d1-p1)*14.,2.)) + exp(-pow((d2-p2)*14.,2.));
      float bladeA = smoothstep(.35,.6,lum)*low*fk*inside*gap;
      col += vec3(.95,.97,1.)*g*.55*bladeA;
      float sp2 = h21(cell*1.3 + floor(t*4.)*3.1); col += vec3(1.)*step(.975, sp2)*sin(fract(t*4.)*3.1416)*.6*bladeA*step(1.,lvl); }
    // редкие искры хрома на отдельных клетках
    float sp = h21(cell + floor(t*1.3)*7.); col += vec3(1.)*step(.993, sp)*sin(fract(t*1.3)*3.1416)*.35*fig*step(1.,lvl);
    o = vec4(mix(vec3(.035,.036,.04), col, hole), AL > .5 ? clamp(cov*1.2 + border*edgeA*rk*.6*(1.-kk), 0., 1.) : 1.);
  }`;
  function sh(t, s) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.log(gl.getShaderInfoLog(x)); return x; }
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const U = n => gl.getUniformLocation(pr, n);
  const S = { rev: 0, fill: 0, t: 0, mp: 0, mx: -9999, my: -9999, sk: 0, fd: 0 };
  let lx = 0, ly = 0; if (opt.mouse !== false) addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) * cv.width / r.width, y = (r.bottom - e.clientY) * cv.height / r.height; const sp = Math.hypot(x - lx, y - ly); lx = x; ly = y; S.mx = x; S.my = y; S.mp = Math.min(1, S.mp + sp / 120); });
  let dpr = 1;
  function size() { dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = cv.clientWidth * dpr || innerWidth * dpr; cv.height = cv.clientHeight * dpr || innerHeight * dpr; gl.viewport(0, 0, cv.width, cv.height); }
  size(); addEventListener('resize', size);
  function draw() { if (cv.clientWidth && (Math.abs(cv.clientWidth * dpr - cv.width) > 1 || Math.abs(cv.clientHeight * dpr - cv.height) > 1)) size(); // после смены ширины окна (закреплённые блоки меняют размер позже события resize)
    let w = lastWH[0], h = lastWH[1];
    const ext = S.pre ? S.pre() : null; // 11.12: сборка квадратов нарисована видеокартой прямо в текстуру — без копирования холста
    if (ext) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ext.tex); w = ext.w; h = ext.h; lastWH = [w, h]; }
    else gl.bindTexture(gl.TEXTURE_2D, tx);
    const src = ext ? null : pick(); // пока новое видео подгружается, держим последний кадр (без мигания фото)
    if (src) { const sw = src.videoWidth || src.naturalWidth || (src.tagName === "CANVAS" ? src.width : 0), sh = src.videoHeight || src.naturalHeight || (src.tagName === "CANVAS" ? src.height : 0);
      // 11.12 телефон: неподвижную картинку и кадр-картинку, который не сменился, заново в видеокарту не гоним (звезда, меч, часы, лилии)
      const key = !window.__MOB ? null : src.tagName === 'IMG' ? (src.currentSrc || src.src) : (src.__v != null ? src.__v : null);
      if (sw && (src.readyState === undefined || src.readyState >= 2)) { if (!(key != null && src === S.lsrc && key === S.lkey)) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); S.lsrc = src; S.lkey = key; w = sw; h = sh; lastWH = [w, h]; if (src.tagName === 'VIDEO') up1 = true; } }
    S.mp *= .93;
    gl.uniform2f(U('R'), cv.width, cv.height); gl.uniform2f(U('VA'), w || 9, h || 16);
    gl.uniform1f(U('t'), S.t); gl.uniform1f(U('rev'), S.rev); gl.uniform1f(U('fill'), S.fill);
    gl.uniform2f(U('M'), S.mx, S.my); gl.uniform1f(U('UP'), cv.dataset.up ? 1 : 0); gl.uniform1f(U('FL'), S.fb || 0); gl.uniform1f(U('LT'), +(cv.dataset.lt || 0)); gl.uniform1f(U('TL'), S.tl || 0); gl.uniform1f(U('FIT'), cv.dataset.fit === 'cover' ? 1 : 0); gl.uniform1f(U('RB'), cv.dataset.rb ? 1 : 0); gl.uniform1f(U('MP'), S.mp); gl.uniform1f(U('FM'), S.fm || 0); gl.uniform1f(U('DR'), S.dr || 0); gl.uniform2f(U('FC'), S.fcx || .52, .694); gl.uniform1f(U('AL'), opt.alpha ? 1 : 0); gl.uniform1f(U('SK'), S.sk || 0); gl.uniform1f(U('FD'), S.fd || 0); gl.uniform1f(U('KX'), S.kx || 0); gl.uniform1f(U('SY'), S.sy || 0); const rc = S.rc || [0,0,0,0], fe = S.fe || [0,0,0,0], fk = S.fk || [0,0,0,0]; gl.uniform4f(U('RC'), rc[0], rc[1], rc[2], rc[3]); gl.uniform4f(U('FE'), fe[0], fe[1], fe[2], fe[3]); gl.uniform4f(U('FK'), fk[0], fk[1], fk[2], fk[3]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  S.draw = draw; S.size = size; S.gl = gl;
  return S;
};
(function(){ const cv = document.getElementById('gcv'); if (!cv || window.__GRID_NOAUTO) return; const S = window.GRID = window.makeGrid(cv);
  if (S && !window.__GRID_MANUAL) (function loop(ts) { S.t = ts / 1000; if (cv.style.opacity !== '0.000' && cv.style.opacity !== '0') S.draw(); requestAnimationFrame(loop); })(0); })();
