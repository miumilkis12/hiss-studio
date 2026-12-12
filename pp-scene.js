// ЛИЛИИ → РАБОТЫ → ЧАСЫ (утверждённая проба lil 08.12, «идеален»). Сцена внутри закреплённого блока работ.
(function(){
 const pp=document.getElementById('pp'), cv=document.getElementById('pgcv'), mix=document.getElementById('pmix'); if(!pp||!cv||!window.makeGrid) return;
 const S=window.makeGrid(cv), m=mix.getContext('2d'); if(!S) return;
 const vL=document.getElementById('gvLi'), vC=document.getElementById('pvC'), wk=document.getElementById('works'), od=document.getElementById('order');
 const hero=document.getElementById('phero'), heroImg=document.getElementById('pheroImg'), lbl=document.getElementById('plbl'), cnt=document.getElementById('pcnt');
 const W=[1,2,3,4,5].map(i=>{const im=new Image();im.src='ppw/w'+i+'.jpg';return im});
 const sst=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const cl=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a))), ease=t=>t*t*(3-2*t);
 function seek(v,t){if(v.readyState>=1&&v.duration){t=Math.min(v.duration-.15,Math.max(0,t*v.duration));if(!v.seeking&&Math.abs(v.currentTime-t)>.03)v.currentTime=t;}}
 function pose(i,rot){const a=(i-rot)*.62,c=Math.cos(a),cw=600,ch=cw*.6,s=.5+.5*c,sq=.72+.28*c;
   return {x:640+Math.sin(a)*470,y:372+(1-c)*36,w:cw*s*sq,h:ch*s,z:c,a:cl(.05,.65,c),vis:Math.abs(a)<1.7};}
 function drawCarousel(rot){
   m.fillStyle='#050506';m.fillRect(0,0,1280,720);
   W.map((im,i)=>[i,pose(i,rot)]).filter(o=>o[1].vis).sort((a,b)=>a[1].z-b[1].z).forEach(([i,q])=>{
     if(!W[i].complete)return;m.globalAlpha=q.a;m.drawImage(W[i],q.x-q.w/2,q.y-q.h/2,q.w,q.h);
     m.strokeStyle='rgba(240,242,245,.9)';m.lineWidth=2;m.strokeRect(q.x-q.w/2,q.y-q.h/2,q.w,q.h);});
   m.globalAlpha=1; }
 const mk=()=>{const c=document.createElement('canvas');c.width=1280;c.height=720;return c;};
 const lilyC=mk(),lc=lilyC.getContext('2d',{willReadFrequently:true}), cardC=mk(),cc=cardC.getContext('2d',{willReadFrequently:true});
 const carC=mk(),kc=carC.getContext('2d',{willReadFrequently:true}), clkC=mk(),qc=clkC.getContext('2d',{willReadFrequently:true});
 const R0=pose(0,0);
 const LITE=!!window.__MOB||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4; // 11.12: лёгкий режим частиц
 let s1=3; const rr=()=>(s1=(s1*16807)%2147483647)/2147483647;
 function lumAt(d,x,y,sz){let s=0,n=0;const st=Math.max(2,sz/4|0);for(let yy=y+1;yy<y+sz&&yy<720;yy+=st)for(let xx=x+1;xx<x+sz&&xx<1280;xx+=st){const o=(yy*1280+xx)*4;s+=d[o]*.3+d[o+1]*.59+d[o+2]*.11;n++;}return n?s/n:0;}
 function tiles(ctx,thr,x0,y0,x1,y1,full){const d=ctx.getImageData(0,0,1280,720).data,T=[];
   for(let y=y0;y<y1;y+=32)for(let x=x0;x<x1;x+=32){const r=rr(),k=r<.35?1:(r<.8||LITE)?2:4,z=32/k;
     for(let a=0;a<k;a++)for(let b=0;b<k;b++){const tx=x+a*z,ty=y+b*z;if(tx>=x1||ty>=y1)continue;const L=lumAt(d,tx,ty,z);if(full||L>thr)T.push({x:tx,y:ty,s:z,L});}}
   return T;}
 function shuffle(A){for(let i=A.length-1;i>0;i--){const j=rr()*(i+1)|0;[A[i],A[j]]=[A[j],A[i]];}return A;}
 function pairUp(src,dst){const S2=shuffle(src.slice()),out=[];
   dst.forEach((t,i)=>{const s=S2[i%S2.length];out.push({sx:s.x,sy:s.y,ss:s.s,dx:t.x,dy:t.y,ds:t.s,dl:(1-s.y/720)*.38+rr()*.14,ph:rr()*6.28,fall:0});});
   for(let i=dst.length;i<S2.length;i++){const s=S2[i];out.push({sx:s.x,sy:s.y,ss:s.s,dl:(1-s.y/720)*.38+rr()*.14,ph:rr()*6.28,fall:1});}
   return out;}
 function chrome(x,y,w,h,ph,t,a){ if(w<10) return;
   const sh=Math.pow(Math.max(0,Math.sin(t*2.2+ph+(x+y)*.006)),6);
   m.globalAlpha=a*(.06+.2*sh);m.fillStyle='#f2f6ff';m.fillRect(x,y,w,Math.max(1,h*.18));m.fillRect(x,y,Math.max(1,w*.12),h);
   m.globalAlpha=a*.22;m.fillStyle='#000';m.fillRect(x,y+h-Math.max(1,h*.14),w,Math.max(1,h*.14));
   if(sh>.5){m.globalAlpha=a*.12*sh;m.fillStyle='#ffffff';m.fillRect(x,y,w,h);} }
 function drawMorphGen(list,A,B,g,t,under,boost){
   m.fillStyle='#050506';m.fillRect(0,0,1280,720);
   if(under&&under.a>0){m.globalAlpha=under.a;m.drawImage(under.c,0,0);m.globalAlpha=1;}
   for(const o of list){const e=cl(o.dl,o.dl+.5,g);
     if(o.fall){const a=1-cl(.3,1,e);if(a<=0)continue;const y=o.sy+e*e*620,x=o.sx+Math.sin(o.ph+e*4)*14*e;m.globalAlpha=a;m.drawImage(A,o.sx,o.sy,o.ss,o.ss,x,y,o.ss,o.ss);chrome(x,y,o.ss,o.ss,o.ph,t,a);continue;}
     if(e<=0){m.globalAlpha=1;m.drawImage(A,o.sx,o.sy,o.ss,o.ss,o.sx,o.sy,o.ss,o.ss);continue;}
     const u=ease(e),v=1-u, cx=o.sx+(o.dx-o.sx)*.25, cy=780+o.ph*12;
     const x=v*v*o.sx+2*v*u*cx+u*u*o.dx, y=v*v*o.sy+2*v*u*cy+u*u*o.dy, z=o.ss+(o.ds-o.ss)*u, f=cl(.5,.95,e);
     m.globalAlpha=1-f;m.drawImage(A,o.sx,o.sy,o.ss,o.ss,x,y,z,z);
     m.globalAlpha=f;m.drawImage(B,o.dx,o.dy,o.ds,o.ds,x,y,z+.4,z+.4);
     if(boost){const bb=boost*f*(1-cl(.88,1,e));if(bb>0)BQ.push(o.dx,o.dy,o.ds,x,y,z,bb);}
     chrome(x,y,z,z,o.ph,t,1-cl(.9,1,e)*.7);
   }
   if(BQ.length){ m.globalCompositeOperation='lighter'; for(let i=0;i<BQ.length;i+=7){const bb=BQ[i+6];m.globalAlpha=bb;m.drawImage(B,BQ[i],BQ[i+1],BQ[i+2],BQ[i+2],BQ[i+3],BQ[i+4],BQ[i+5]+.4,BQ[i+5]+.4);} m.fillStyle='#c9d0da'; for(let i=0;i<BQ.length;i+=7){m.globalAlpha=BQ[i+6]*.35;m.fillRect(BQ[i+3],BQ[i+4],BQ[i+5],BQ[i+5]);} m.globalCompositeOperation='source-over'; BQ.length=0; }
   m.globalAlpha=1; }
 const BQ=[];
 // 11.12 (lil «да»): та же сборка квадратов, но рисует видеокарта (как девочка на главной), а не процессор по одному квадрату.
 // Математика полёта, хромовые блики и свечение повторяют drawMorphGen один в один; результат сразу в текстуре сетки.
 function makeGM(gl){ if(!gl||!gl.createVertexArray) return null;
  const VS=`#version 300 es
  layout(location=0) in vec2 c; layout(location=1) in vec3 s0; layout(location=2) in vec3 d0; layout(location=3) in vec3 k0;
  uniform float g,t,boost,pass; out vec2 lc,uA,uB; out float vf,va,vca,vsh,vz,vm,vbb;
  float cl(float a,float b,float x){return clamp((x-a)/(b-a),0.,1.);}
  void main(){ float sx=s0.x,sy=s0.y,ss=s0.z,dx=d0.x,dy=d0.y,ds=d0.z,dl=k0.x,ph=k0.y,fall=k0.z;
   float e=cl(dl,dl+.5,g); float x,y,z,f=0.,a=1.,ca=0.,m,bb=0.;
   if(fall>.5){ a=1.-cl(.3,1.,e); y=sy+e*e*620.; x=sx+sin(ph+e*4.)*14.*e; z=ss; ca=a; m=1.; if(a<=0.) z=0.; }
   else if(e<=0.){ x=sx; y=sy; z=ss; m=0.; }
   else { float u=e*e*(3.-2.*e),v=1.-u,cx=sx+(dx-sx)*.25,cy=780.+ph*12.;
     x=v*v*sx+2.*v*u*cx+u*u*dx; y=v*v*sy+2.*v*u*cy+u*u*dy; z=ss+(ds-ss)*u; f=cl(.5,.95,e); ca=1.-cl(.9,1.,e)*.7; m=2.;
     bb=boost*f*(1.-cl(.88,1.,e)); }
   if(pass>.5&&bb<=0.) z=0.;
   vec2 q=vec2(x,y)+c*z; lc=c; vz=z; vf=f; va=a; vca=ca; vm=m; vbb=bb;
   vsh=pow(max(0.,sin(t*2.2+ph+(x+y)*.006)),6.);
   uA=vec2((sx+c.x*ss)/1280.,1.-(sy+c.y*ss)/720.); uB=vec2((dx+c.x*ds)/1280.,1.-(dy+c.y*ds)/720.);
   gl_Position=vec4(q.x/640.-1.,1.-q.y/360.,0.,1.); }`;
  const FS=`#version 300 es
  precision highp float; in vec2 lc,uA,uB; in float vf,va,vca,vsh,vz,vm,vbb; uniform sampler2D TA,TB; uniform float pass; out vec4 o;
  void over(inout vec4 d,vec3 c,float a){ d.rgb=c*a+d.rgb*(1.-a); d.a=a+d.a*(1.-a); }
  void main(){ vec3 A=texture(TA,uA).rgb;
   if(pass>.5){ vec3 B=texture(TB,uB).rgb; o=vec4(B*vbb+vec3(.788,.816,.855)*vbb*.35,0.); return; }
   vec4 d;
   if(vm<.5) d=vec4(A,1.);
   else if(vm<1.5) d=vec4(A*va,va);
   else { vec3 B=texture(TB,uB).rgb; float f=vf; d=vec4(f*B+(1.-f)*(1.-f)*A,1.-f*(1.-f)); }
   if(vm>.5&&vz>=10.){ float px=lc.x*vz,py=lc.y*vz, ca=vca, la=ca*(.06+.2*vsh);
     if(py<max(1.,vz*.18)) over(d,vec3(.949,.965,1.),la);
     if(px<max(1.,vz*.12)) over(d,vec3(.949,.965,1.),la);
     if(py>=vz-max(1.,vz*.14)) over(d,vec3(0.),ca*.22);
     if(vsh>.5) over(d,vec3(1.),ca*.12*vsh); }
   o=d; }`;
  const BV=`#version 300 es
  layout(location=0) in vec2 c; out vec2 u; void main(){ u=vec2(c.x,1.-c.y); gl_Position=vec4(c.x*2.-1.,1.-c.y*2.,0.,1.); }`;
  const BF=`#version 300 es
  precision highp float; in vec2 u; uniform sampler2D TA; uniform float al; out vec4 o; void main(){ o=vec4(texture(TA,u).rgb*al,al); }`;
  function prog(v,f){ const P=gl.createProgram(); [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([k,src])=>{const x=gl.createShader(k);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(x));gl.attachShader(P,x);}); gl.linkProgram(P); return gl.getProgramParameter(P,gl.LINK_STATUS)?P:null; }
  const P=prog(VS,FS), PB=prog(BV,BF); if(!P||!PB) return null;
  const U=(p,n)=>gl.getUniformLocation(p,n);
  const quad=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,quad); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
  const vao=gl.createVertexArray(), inst=gl.createBuffer(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,inst); for(let i=0;i<3;i++){ gl.enableVertexAttribArray(1+i); gl.vertexAttribPointer(1+i,3,gl.FLOAT,false,36,i*12); gl.vertexAttribDivisor(1+i,1); }
  const vaoB=gl.createVertexArray(); gl.bindVertexArray(vaoB); gl.bindBuffer(gl.ARRAY_BUFFER,quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); gl.bindVertexArray(null);
  const mkT=()=>{ const x=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,x); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); return x; };
  const out=mkT(); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1280,720,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  const fb=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,out,0);
  const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER,null); if(!ok) return null;
  const TX=new Map(); // холст → текстура; перезаливаем только когда сменился набор квадратов (холсты-источники неподвижны)
  function tex(cv,key){ let r=TX.get(cv); if(r&&r.key===key) return r.t; if(!r){ r={t:mkT()}; TX.set(cv,r); } gl.bindTexture(gl.TEXTURE_2D,r.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,cv); r.key=key; return r.t; }
  let curList=null, n=0;
  function load(list){ const a=new Float32Array(list.length*9); list.forEach((o,i)=>{ const j=i*9; a[j]=o.sx;a[j+1]=o.sy;a[j+2]=o.ss;a[j+3]=o.dx||0;a[j+4]=o.dy||0;a[j+5]=o.ds||0;a[j+6]=o.dl;a[j+7]=o.ph;a[j+8]=o.fall?1:0; });
   gl.bindBuffer(gl.ARRAY_BUFFER,inst); gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW); curList=list; n=list.length; }
  const R={tex:out,w:1280,h:720};
  return { draw(list,A,B,g,t,under,boost){
    if(list!==curList) load(list);
    const tA=tex(A,list), tB=tex(B,list), tU=under&&under.a>0?tex(under.c,under.c===B?list:1):null;
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.viewport(0,0,1280,720); gl.disable(gl.DEPTH_TEST);
    gl.clearColor(5/255,5/255,6/255,1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if(tU){ gl.useProgram(PB); gl.bindVertexArray(vaoB); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tU); gl.uniform1i(U(PB,'TA'),0); gl.uniform1f(U(PB,'al'),under.a); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); }
    gl.useProgram(P); gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,tB);
    gl.uniform1i(U(P,'TA'),0); gl.uniform1i(U(P,'TB'),1); gl.uniform1f(U(P,'g'),g); gl.uniform1f(U(P,'t'),t); gl.uniform1f(U(P,'boost'),boost||0); gl.uniform1f(U(P,'pass'),0);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);
    if(boost){ gl.blendFunc(gl.ONE,gl.ONE); gl.uniform1f(U(P,'pass'),1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n); }
    gl.activeTexture(gl.TEXTURE0);
    return R; } };
 }
 const GM=(()=>{ try{ return makeGM(S.gl); }catch(e){ return null; } })(); let gmArgs=null; S.pre=()=>{ const a=gmArgs; gmArgs=null; return a&&GM?GM.draw(...a):null; };
 window.__GM=!!GM;
 let movers=null, movers2=null, clkReady=false, mvTry=0, mv2Try=0;
 function buildMovers(){
   cc.fillStyle='#050506';cc.fillRect(0,0,1280,720);cc.drawImage(W[0],R0.x-R0.w/2,R0.y-R0.h/2,R0.w,R0.h);
   const src=tiles(lc,55,0,0,1280,720,false), dst=tiles(cc,14,Math.round(R0.x-R0.w/2),Math.round(R0.y-R0.h/2),Math.round(R0.x+R0.w/2),Math.round(R0.y+R0.h/2),false);
   return src.length>20?pairUp(src,dst):null; }
 function buildMovers2(){
   kc.fillStyle='#050506';kc.fillRect(0,0,1280,720);
   W.map((im,i)=>[i,pose(i,4)]).filter(o=>o[1].vis).sort((a,b)=>a[1].z-b[1].z).forEach(([i,q])=>{kc.globalAlpha=q.a;kc.drawImage(W[i],q.x-q.w/2,q.y-q.h/2,q.w,q.h);});kc.globalAlpha=1;
   const src=tiles(kc,16,0,0,1280,720,false), dst=tiles(qc,48,1280*.24|0,0,1280*.76|0,720,false);
   return src.length>20&&dst.length>20?pairUp(src,dst):null; }
 let car0C=null; function car0(){ if(car0C)return car0C; if(!W.every(i=>i.complete))return cardC; car0C=mk();const k=car0C.getContext('2d');
   k.fillStyle='#050506';k.fillRect(0,0,1280,720); W.map((im,i)=>[i,pose(i,0)]).filter(o=>o[1].vis).sort((a,b)=>a[1].z-b[1].z).forEach(([i,q])=>{k.globalAlpha=q.a;k.drawImage(W[i],q.x-q.w/2,q.y-q.h/2,q.w,q.h);k.strokeStyle='rgba(240,242,245,.9)';k.lineWidth=2;k.strokeRect(q.x-q.w/2,q.y-q.h/2,q.w,q.h);}); k.globalAlpha=1; return car0C; }
 function ROT(p){const g=cl(.46,.72,p)*4,i=Math.min(3,Math.floor(g)),f=g-i;return i+ease(cl(.45,1,f));}
 // 11.12 телефон: последний кадр лилий и первый кадр часов — из картинок-кадров (iPhone видео не перематывает)
 if(window.__LS){ const lst=window.__LS.last; const tryL=()=>{ if(movers) return; if(lst.complete&&lst.naturalWidth&&W[0].complete&&W[0].naturalWidth){ lc.drawImage(lst,0,0,1280,720); movers=buildMovers(); car0(); } else setTimeout(tryL,400); }; setTimeout(tryL,2000); }
 if(window.__CS){ const fst=window.__CS.first; const tryC=()=>{ if(clkReady) return; if(fst.complete&&fst.naturalWidth){ qc.fillStyle='#050506';qc.fillRect(0,0,1280,720);qc.drawImage(fst,0,0,1280,720);clkReady=true; } else setTimeout(tryC,400); }; setTimeout(tryC,1000); }
 // заранее при загрузке (разбор аниматора 08.12): скрытая копия лилий → последний кадр → квадраты, снимок карусели, прогрев шейдера. На стыке только рисуем.
 { const vH=document.createElement('video'); vH.muted=true; vH.playsInline=true; vH.preload='auto'; vH.src=vL.currentSrc||vL.getAttribute('src')||'liliya-i.mp4';
   const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:400}):setTimeout(f,60);
   const go=()=>{ if(movers) return; if(!(W[0].complete&&W[0].naturalWidth)){ setTimeout(go,200); return; }
     idle(()=>{ lc.drawImage(vH,0,0,1280,720); movers=buildMovers(); window.__ppMv=performance.now()|0; idle(()=>{ car0(); vH.removeAttribute('src'); vH.load();
       idle(()=>{ try{ m.fillStyle='#050506'; m.fillRect(0,0,1280,720); m.drawImage(lilyC,0,0); S.t=0; S.rev=1; S.fill=1; S.dr=0; S.draw(); }catch(e){} }); }); }); };
   vH.addEventListener('loadedmetadata',()=>{ vH.currentTime=Math.max(0,vH.duration-.05); },{once:true});
   vH.addEventListener('seeked',go,{once:true}); vH.load(); setTimeout(()=>{ if(!movers&&vH.readyState<2){ const q=vH.play(); q&&q.then(()=>{vH.pause(); vH.currentTime=Math.max(0,(vH.duration||1)-.05);}).catch(()=>{}); } },3000); }
 { const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:400}):setTimeout(f,60); const pre2=()=>{ if(movers2) return; if(clkReady&&W.every(i=>i.complete&&i.naturalWidth)) idle(()=>{ if(!movers2) movers2=buildMovers2(); }); else setTimeout(pre2,400); }; setTimeout(pre2,1500);
   const preC=()=>{ if(clkReady) return; seek(vC,0); if(vC.readyState>=2&&!vC.seeking&&vC.currentTime<.2){qc.fillStyle='#050506';qc.fillRect(0,0,1280,720);qc.drawImage(vC,0,0,1280,720);clkReady=true;} else setTimeout(preC,300); }; setTimeout(preC,800); }
 // прогресс: закреплённый блок работ (0..1) → таймлайн пробы .26..1 (часы на сайте забирают сцену после .87)
 let P=.26, lt=0;
 function frame(ts){
   const wt=wk.getBoundingClientRect().top, ot=od?od.getBoundingClientRect().top:1e9;
   const on=wt<=1&&ot>1; window.__PPon=on||(ot<=1&&wt<=1)?1:0; pp.style.opacity=on?'1':'0'; if(od) od.style.opacity=ot>1?'0':'';
   const target=.26+.62*(window.__wP||0); const dt=Math.min(.1,(ts-(lt||ts))/1000); lt=ts;
   if(!on){ P=target;
     // заранее, пока лилии сайта ещё на экране: снимок последнего кадра и раскладка квадратов (иначе на стыке подвисало)
     if(!movers&&W[0].complete&&W[0].naturalWidth&&(window.SCP||0)>.9&&vL.readyState>=2&&!vL.seeking&&vL.duration&&vL.currentTime>vL.duration-.3&&(++mvTry%10===1)){ lc.drawImage(vL,0,0,1280,720); movers=buildMovers(); }
     requestAnimationFrame(frame); return; }
   let d=(target-P)*(1-Math.pow(.91,dt*60)); const mxs=(window.__MOB?1.6:.36)*dt; /* 11.12 телефон: сцена идёт за пальцем, без отставания на стыках */ d=Math.max(-mxs,Math.min(mxs,d)); P+=d;
   const p=P; S.t=ts/1000; S.rev=1; S.tl=0;
   let src;
   if(p<.42){src='M'; if(!movers&&vL.readyState>=1&&vL.duration&&!vL.seeking&&Math.abs(vL.currentTime-(vL.duration-.05))>.02) vL.currentTime=vL.duration-.05;} else if(p<.72){src='W';} else if(p<.88){src='X';} else {src='C';seek(vC,cl(.88,1,p));}
   if(p<.88&&!clkReady){seek(vC,0); if(vC.readyState>=2&&!vC.seeking&&vC.currentTime<.2){qc.fillStyle='#050506';qc.fillRect(0,0,1280,720);qc.drawImage(vC,0,0,1280,720);clkReady=true;}}
   if(window.__MOB&&src!=='W'){ mix.__v=(mix.__v||0)+1; frame.lr=null; }
   if(src==='M'){ if(!movers&&vL.readyState>=2&&!vL.seeking){lc.drawImage(vL,0,0,1280,720);if(!movers&&vL.currentTime>vL.duration-.3&&(++mvTry%20===1))movers=buildMovers();}
     if(movers){ const ag=[movers,lilyC,cardC,cl(.265,.415,p),ts/1000,{c:car0(),a:sst(.37,.415,p)},.9]; if(GM) gmArgs=ag; else drawMorphGen(...ag); } else if(vL.readyState>=2)m.drawImage(vL,0,0,1280,720); }
   else if(src==='W'){ const rr=ROT(p), wc=W.every(i=>i.complete); if(!window.__MOB||rr!==frame.lr||!wc||!frame.wc){ drawCarousel(rr); frame.lr=rr; frame.wc=wc; mix.__v=(mix.__v||0)+1; } } // 11.12 телефон: карусель стоит — кадр не перерисовываем
   else if(src==='X'){ if(!movers2&&clkReady&&W.every(i=>i.complete)&&(++mv2Try%20===1))movers2=buildMovers2();
     if(movers2){ const ag=[movers2,carC,clkC,cl(.72,.87,p),ts/1000,{c:clkC,a:sst(.83,.88,p)}]; if(GM) gmArgs=ag; else drawMorphGen(...ag); } else drawCarousel(4); }
   else { if(vC.readyState>=2){m.fillStyle='#050506';m.fillRect(0,0,1280,720);m.drawImage(vC,0,0,1280,720);} else if(clkReady) m.drawImage(clkC,0,0); }
   cv.dataset.rb=(src==='C'||(src==='X'&&p>.82))?'1':'';
   if(src==='M'){const k=cl(.28,.36,p);if(k<.5)cv.dataset.up='1';else delete cv.dataset.up;cv.dataset.lt=(.42*(1-k)).toFixed(3);}
   else {delete cv.dataset.up;cv.dataset.lt='0';}
   { const j=src==='M'?1-ease(cl(.27,.36,p)):0, tl=(window.__LTL||0)*j, lp=window.__LP!=null?window.__LP:1;
     if(j>0){ const ins=4*j; cv.style.inset=(-ins)+'%'; cv.style.width=(100+2*ins)+'%'; cv.style.height=(100+2*ins)+'%';
       cv.style.transform=`rotateY(${(tl*9).toFixed(2)}deg) rotateX(${((2-lp*4)*j).toFixed(2)}deg) scale(${(1+(.02+lp*.06)*j).toFixed(3)})`; }
     else if(cv.style.transform){ cv.style.transform=''; cv.style.inset=''; cv.style.width=''; cv.style.height=''; }
     S.tl=tl; }
   // телефон (вертикальный экран): сцена 16:9 не обрезается, а сжимается в полосу по ширине (карусель целиком), к лилиям и часам — снова на весь экран
   { const r0=pp.getBoundingClientRect(), port=r0.height>r0.width*1.15;
     if(port){ const bnd=src==='M'?ease(cl(.33,.42,p)):src==='W'?1:src==='X'?1-ease(cl(.74,.84,p)):0, band=Math.min(1,(r0.width*720/1280*1.3)/r0.height), bh=1-(1-band)*bnd;
       if(bnd>0){ cv.style.top=((1-bh)/2*100).toFixed(2)+'%'; cv.style.height=(bh*100).toFixed(2)+'%'; cv.style.bottom='auto'; const fe=(bnd*16).toFixed(1), mk=`linear-gradient(180deg,transparent 0,#000 ${fe}%,#000 ${100-fe}%,transparent 100%)`; cv.style.webkitMaskImage=mk; cv.style.maskImage=mk; } else if(cv.style.top){ cv.style.top=''; cv.style.height=''; cv.style.bottom=''; cv.style.webkitMaskImage=''; cv.style.maskImage=''; } } }
   S.fill=1; S.dr=0; S.draw();
   const rot=ROT(p), ci=Math.round(rot), q=pose(ci,rot), r=cv.getBoundingClientRect();
   const k=Math.max(r.width/1280,r.height/720), ox=(r.width-1280*k)/2, oy=(r.height-720*k)/2;
   const near=1-Math.min(1,Math.abs(rot-ci)*6);
   const ha=src==='W'?ease(cl(.44,.48,p))*(1-ease(cl(.71,.74,p)))*near:0;
   hero.style.opacity=ha.toFixed(3);hero.style.pointerEvents=ha>.6?'auto':'none';
   if(ha>0){ if(heroImg.dataset.i!=ci){heroImg.src=W[ci].src;heroImg.dataset.i=ci;}
     { const pr=pp.getBoundingClientRect(), dx=r.left-pr.left, dy=r.top-pr.top; hero.style.left=(dx+ox+(q.x-q.w/2)*k)+'px';hero.style.top=(dy+oy+(q.y-q.h/2)*k)+'px'; }hero.style.width=(q.w*k)+'px';hero.style.height=(q.h*k)+'px';}
   const la=src==='W'?ease(cl(.44,.48,p))*(1-ease(cl(.72,.75,p))):0; lbl.style.opacity=la; cnt.style.opacity=la;
   cnt.textContent='0'+(ci+1)+' / 05';
   requestAnimationFrame(frame);
 }
 const NAMES=['AI web apps','AI agents office','Animated websites','Web apps and games','AI node editor'];
 const cs=document.getElementById('pcase');
 function openCase(i){document.getElementById('pcnum').textContent='0'+(i+1)+' / 05';document.getElementById('pctit').textContent=NAMES[i];document.getElementById('pcimg').src=W[i].src;cs.scrollTop=0;cs.classList.add('on');}
 hero.addEventListener('click',()=>openCase(+heroImg.dataset.i||0));
 hero.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openCase(+heroImg.dataset.i||0);}});
 document.getElementById('pcclose').addEventListener('click',()=>cs.classList.remove('on'));
 addEventListener('keydown',e=>{if(e.key==='Escape')cs.classList.remove('on');});
 requestAnimationFrame(frame);
})();
