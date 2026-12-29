/* Mapa: desenha a pista pelos centros dos pontos (serve para o trajeto em S e para o vertical) e leva a moto. */
(function(){
'use strict';
var campo=document.getElementById('campo'),svg=document.getElementById('trilho'),lista=document.getElementById('pontos'),pil=document.getElementById('piloto');
var ps=svg.querySelectorAll('path[class]'),fio=ps[1],marcos=[],tot=0,pos=null,alvo=0,raf=0;
var NOMES=['Sites do Projeto Honda','WhatsApp centralizado','IA + cliente','Lead criado','Central de atendimentos','Vendedor assume','Simulação e proposta','Venda e acompanhamento'];
var botoes=NOMES.map(function(n,i){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.className='ponto';li.style.setProperty('--i',i);
  b.innerHTML='<span class="n" aria-hidden="true">'+(i+1)+'</span><span class="r"><b>'+n+'</b><small></small></span>';li.appendChild(b);lista.appendChild(li);return b});
function centros(){var c=campo.getBoundingClientRect();return botoes.map(function(b){var r=b.firstChild.getBoundingClientRect();return[r.left-c.left+r.width/2,r.top-c.top+r.height/2]})}
var f=function(n){return Math.round(n*10)/10};
function desenha(){
  var w=campo.clientWidth,h=campo.clientHeight;if(!w||!h)return;svg.setAttribute('viewBox','0 0 '+w+' '+h);
  var p=centros(),vert=Math.abs(p[0][0]-p[1][0])<120,P=[vert?[p[0][0],p[0][1]-96]:[p[0][0]-260,p[0][1]+30]].concat(p,[vert?[p[7][0],p[7][1]+70]:[Math.max(p[7][0]+300,w+80),p[7][1]-20]]);
  var d='M'+f(P[0][0])+' '+f(P[0][1]),k=vert?.22:.235;marcos=[];
  for(var i=0;i<P.length-1;i++){var a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c;
    d+=' C'+[b[0]+(c[0]-a[0])*k,b[1]+(c[1]-a[1])*k,c[0]-(e[0]-b[0])*k,c[1]-(e[1]-b[1])*k,c[0],c[1]].map(f).join(' ');
    if(i<8){fio.setAttribute('d',d);marcos.push(fio.getTotalLength())}}
  ps.forEach(function(x){x.setAttribute('d',d)});tot=fio.getTotalLength();
  ps[2].style.strokeDasharray=ps[3].style.strokeDasharray=tot+' '+tot;
  cancelAnimationFrame(raf);pos=pos===null?0:parada(alvo);coloca(pos)}
var parada=function(i){return Math.max(0,marcos[i]-62)};
function coloca(s){pos=s;var a=fio.getPointAtLength(Math.max(0,s-1)),b=fio.getPointAtLength(s+1),c=fio.getPointAtLength(s);
  pil.setAttribute('transform','translate('+f(c.x)+' '+f(c.y)+') rotate('+f(Math.atan2(b.y-a.y,b.x-a.x)*57.2958)+')');
  ps[2].style.strokeDashoffset=ps[3].style.strokeDashoffset=tot-s}
function vai(i,direto){alvo=i;if(!marcos.length)return;cancelAnimationFrame(raf);var de=pos||0,ate=parada(i),dist=Math.abs(ate-de);
  if(direto||MOTO.calmo()||dist<2)return coloca(ate);
  var dur=Math.min(2000,520+dist*1.15),t0=performance.now();
  (function g(t){var k=Math.min(1,Math.max(0,(t-t0)/dur)),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;coloca(de+(ate-de)*e);if(k<1)raf=requestAnimationFrame(g)})(t0)}
function marca(i,notas,estados){botoes.forEach(function(b,k){if(k===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  b.classList.toggle('foi',k<i);b.classList.toggle('verde',!!estados.verde[k]);b.classList.toggle('chama',estados.chama===k);
  var s=b.querySelector('small');if(s.textContent!==(notas[k]||'')){s.textContent=notas[k]||'';if(notas[k]&&s.animate&&!MOTO.calmo())s.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.16,.9,.22,1)'})}})}
new ResizeObserver(desenha).observe(campo);if(document.fonts)document.fonts.ready.then(desenha);
window.MAPA={nomes:NOMES,botoes:botoes,vai:vai,marca:marca};
})();
