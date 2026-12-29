/* Palco: letras gigantes e a moto. A foto é real; o relevo vem do mapa de profundidade já usado na vitrine
   e serve para a luz correr pela moto. Sem WebGL, fica a foto. */
(function(){
'use strict';
var calmo=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches};
document.querySelectorAll('[data-letras]').forEach(function(l,k){l.dataset.letras.split('').forEach(function(ch,i){var e=document.createElement('i');e.style.setProperty('--n',i+k*4);e.textContent=ch===' '?'\u00a0':ch;l.appendChild(e)})});
/* nome gigante sempre inteiro: mede a 100px e ajusta à largura; data-cabe limita pela altura da tela */
function cabe(e){var l=0,p=e.parentNode,w;e.style.fontSize='100px';[].forEach.call(e.children,function(c){c.style.width='max-content';l=Math.max(l,c.offsetWidth)});
  w=e.dataset.cabe==='pai'?p.clientWidth-32:document.documentElement.clientWidth-2*parseFloat(getComputedStyle(document.querySelector('.topo')).paddingLeft);if(p.className==='w')w=Math.min(w,p.clientWidth-2*parseFloat(getComputedStyle(p).paddingLeft));
  if(l)e.style.fontSize=Math.floor(Math.min(w/l*100,e.dataset.cabe==='pai'?170:innerHeight*e.dataset.cabe)*10)/10+'px'}
var todas=function(){document.querySelectorAll('[data-cabe]').forEach(cabe)};
window.CABE=todas;addEventListener('resize',todas);todas();if(document.fonts)document.fonts.ready.then(todas);
var m=document.getElementById('moto'),cv=m.querySelector('canvas'),im=m.querySelector('img');
var gl,U,luz={x:.8,y:.4,ax:.8,ay:.4,f:0},raf=0,vis=true,t0=0;
var VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
var FS='precision mediump float;varying vec2 v;uniform sampler2D f,r;uniform vec2 l,g;uniform float a;'
 +'float d(vec2 u){return texture2D(r,vec2(clamp(u.x,0.,1.)*.499,u.y)).r;}'
 +'void main(){float z=d(v);vec2 u=v+(z-.55)*g*.016;vec4 c=texture2D(f,u);'
 +'vec2 e=vec2(.006,.009);vec3 n=normalize(vec3((d(u-vec2(e.x,0.))-d(u+vec2(e.x,0.)))*2.4,(d(u-vec2(0.,e.y))-d(u+vec2(0.,e.y)))*2.4,1.));'
 +'vec2 q=l-u;q.y*=.68;float s=exp(-dot(q,q)*5.);float k=max(dot(n,normalize(vec3(q,.42))),0.);'
 +'float b=.34+a*(.5+s*k*.75);gl_FragColor=vec4(c.rgb*min(b,1.35),c.a);}';
function inicia(){
  try{gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true});if(!gl)return;
    var s=function(t,c){var x=gl.createShader(t);gl.shaderSource(x,c);gl.compileShader(x);return x},p=gl.createProgram();
    gl.attachShader(p,s(gl.VERTEX_SHADER,VS));gl.attachShader(p,s(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);var q=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(q);gl.vertexAttribPointer(q,2,gl.FLOAT,false,0,0);
    U={};['f','r','l','g','a'].forEach(function(n){U[n]=gl.getUniformLocation(p,n)});
    var tex=function(i,img,pre){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,x[0],x[1])})};
    var rel=new Image();rel.onload=function(){try{tex(0,im,true);tex(1,rel,false);gl.uniform1i(U.f,0);gl.uniform1i(U.r,1);cv.width=im.naturalWidth;cv.height=im.naturalHeight;gl.viewport(0,0,cv.width,cv.height);quadro(performance.now());if(gl.getError())return;m.classList.add('viva');roda()}catch(e){/* aberto como arquivo local: fica a foto */}};rel.src='img/fan-relevo.webp'
  }catch(e){}}
function quadro(t){
  var alvo=m.classList.contains('acesa')?1:0;luz.f+=(alvo-luz.f)*.07;luz.x+=(luz.ax-luz.x)*.07;luz.y+=(luz.ay-luz.y)*.07;if(calmo()){luz.f=1}
  gl.uniform2f(U.l,luz.x,luz.y);gl.uniform2f(U.g,luz.x-.5,luz.y-.5);gl.uniform1f(U.a,luz.f);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function roda(){cancelAnimationFrame(raf);if(!vis||!m.classList.contains('viva'))return;(function f(t){quadro(t);if(vis&&!calmo())raf=requestAnimationFrame(f)})(0)}
addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!vis)return;var r=m.getBoundingClientRect();luz.ax=Math.max(-.3,Math.min(1.3,(e.clientX-r.left)/r.width));luz.ay=Math.max(-.3,Math.min(1.2,(e.clientY-r.top)/r.height))},{passive:true});
if(window.IntersectionObserver)new IntersectionObserver(function(es){vis=es[es.length-1].isIntersecting;if(vis){if(m.classList.contains('partiu'))chega();roda()}},{}).observe(document.getElementById('inicio'));
function chega(){m.classList.remove('partiu','acesa');void m.offsetWidth;m.classList.add('chega');clearTimeout(t0);t0=setTimeout(function(){m.classList.add('acesa')},calmo()?0:900)}
function parte(){if(calmo())return Promise.resolve();m.classList.remove('chega');m.classList.add('partiu');return new Promise(function(r){setTimeout(r,430)})}
if(im.complete)inicia();else im.addEventListener('load',inicia,{once:true});
(im.decode?im.decode():Promise.resolve()).then(chega,chega);
window.MOTO={parte:parte,calmo:calmo};
})();
