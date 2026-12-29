/* Céu da rota: estrelas em três profundidades e nebulosas calculadas (ruído), atrás do palco e do mapa.
   A câmera anda um pouco a cada etapa, com a rolagem e com o ponteiro. */
(function(){
'use strict';
var cv=document.getElementById('ceu'),cx=cv.getContext('2d'),L=0,A=0,DP=1,est=[],neb=[],raf=0,ult=0;
var cam={x:0,y:0,ax:0,ay:0,px:0,py:0},etapa=0,calmo=matchMedia('(prefers-reduced-motion:reduce)');
var sem=7;function al(){sem=(sem+0x6D2B79F5)|0;var t=Math.imul(sem^sem>>>15,1|sem);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
var G=[];for(var i=0;i<4096;i++)G.push(al());
function ruido(x,y){var xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,g=function(a,b){return G[((a&63)+((b&63)<<6))]};fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  return(g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy}
function nuvem(cor,dx,dy,corte){var w=240,h=150,c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),d=x.createImageData(w,h);
  for(var j=0;j<h;j++)for(var i=0;i<w;i++){var u=i/26+dx,v=j/26+dy,q=ruido(u*.7,v*.7)*1.8,s=0,p=.5;for(var o=0;o<5;o++){s+=ruido(u+q,v+q*.6)*p;u*=2.03;v*=2.03;p*=.5}
    var bx=Math.min(1,Math.min(i,w-i)/50),by=Math.min(1,Math.min(j,h-j)/36),a=Math.max(0,(s-corte)/(1-corte));a=Math.pow(a,1.5)*bx*by;var k=(j*w+i)*4;
    d.data[k]=cor[0]+a*50;d.data[k+1]=cor[1]+a*40;d.data[k+2]=cor[2]+a*30;d.data[k+3]=a*255}
  x.putImageData(d,0,0);return c}
neb=[{c:nuvem([72,44,190],3,9,.4),x:-.12,y:-.18,w:1.05,h:1.1,z:.35,a:.8},{c:nuvem([24,78,190],21,4,.42),x:.38,y:.18,w:.95,h:1.05,z:.5,a:.75}];
function mede(){DP=Math.min(devicePixelRatio||1,1.5);L=innerWidth;A=cv.clientHeight||innerHeight;cv.width=L*DP;cv.height=A*DP;est=[];
  var n=Math.min(300,Math.round(L*A/5200));for(var i=0;i<n;i++){var z=al();est.push({x:al(),y:al(),z:z<.72?.25:z<.94?.6:1,f:al()*6.3,c:al()<.8?'#dfe6ff':al()<.5?'#a9c8ff':'#d8bcff'})}pinta(0)}
function pinta(t){
  cx.setTransform(DP,0,0,DP,0,0);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.fillStyle='#07070d';cx.fillRect(0,0,L,A);
  cx.globalCompositeOperation='lighter';
  var M=Math.max(L,A*1.5),N=Math.max(A,L*.62);neb.forEach(function(n){cx.globalAlpha=n.a;cx.drawImage(n.c,n.x*M-cam.x*n.z-(M-L)*.3,n.y*N-cam.y*n.z,n.w*M,n.h*N)});
  est.forEach(function(e){var x=((e.x*L-cam.x*e.z)%L+L)%L,y=((e.y*A-cam.y*e.z)%A+A)%A,r=e.z<.5?.55:e.z<1?.9:1.4;
    cx.globalAlpha=(e.z<.5?.5:.8)*(.7+.3*Math.sin(t/900*e.z+e.f));cx.fillStyle=e.c;cx.beginPath();cx.arc(x,y,r,0,6.3);cx.fill()});
  cx.globalAlpha=1}
function anda(t){raf=requestAnimationFrame(anda);if(document.hidden||t-ult<32||document.documentElement.className.match(/sem-ceu|trava/))return;ult=t;
  var ax=etapa*70+cam.px*26,ay=scrollY*.12+cam.py*18;cam.x+=(ax-cam.x)*.045;cam.y+=(ay-cam.y)*.09;pinta(t)}
addEventListener('resize',mede);
addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;cam.px=e.clientX/innerWidth-.5;cam.py=e.clientY/innerHeight-.5},{passive:true});
/* na parte clara da página o céu não é visto: para de desenhar */
if(window.IntersectionObserver)new IntersectionObserver(function(es){es.forEach(function(e){document.documentElement.classList.toggle('sem-ceu',e.isIntersecting&&e.boundingClientRect.top<=0&&e.boundingClientRect.bottom>=innerHeight)})},{threshold:[0,.1,.2,.3,.4,.5,.6]}).observe(document.getElementById('plano'));
function liga(){cancelAnimationFrame(raf);if(!calmo.matches)raf=requestAnimationFrame(anda);else pinta(0)}
if(calmo.addEventListener)calmo.addEventListener('change',liga);
mede();liga();
window.CEU={etapa:function(n){etapa=n}};
})();
