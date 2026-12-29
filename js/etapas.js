/* Conteúdo e navegação das oito etapas. As regras ficam em estado.js; aqui é só tela. */
(function(){
'use strict';
var R=ROTA,S=R.inicial(),D=document,$=function(s,p){return(p||D).querySelector(s)};
var el=$('#etapa'),painel=$('#painel'),ant=$('#ant'),prox=$('#prox'),dlg=$('#vinculo'),aviso=$('#aviso');
var atual=0,visto=[true],chama=-1,chat={n:0,timer:0,tocando:false,fim:false},gest={dias:30,loja:'todas'},voltaFoco=null,estoque=false;
var celular=matchMedia('(max-width:979.98px)');
var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var faz=function(a){S=R.aplica(S,a);marca()};
var diz=function(t){aviso.textContent='';setTimeout(function(){aviso.textContent=t},30)};

/* ---- peças ---- */
var bt=function(a,t,c,x){return'<button type="button" class="b '+(c||'')+'" data-a="'+a+'"'+(x||'')+'>'+t+'</button>'};
function escolha(nome,rotulo,ops,v){return'<fieldset class="esc e'+ops.length+'"><legend>'+rotulo+'</legend><div>'+ops.map(function(o){return'<label><input type="radio" name="'+nome+'" value="'+o[0]+'"'+(String(o[0])===String(v)?' checked':'')+'><span>'+o[1]+'</span></label>'}).join('')+'</div></fieldset>'}
var chave=function(nome,t,v){return'<label class="chave"><input type="checkbox" role="switch" data-c="'+nome+'"'+(v?' checked':'')+'><i></i><span>'+t+'</span></label>'};
function ficha(l){return'<dl class="ficha">'+l.filter(Boolean).map(function(x,i){return'<div style="--i:'+i+'"'+(x[2]?' class="'+x[2]+'"':'')+'><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>'}).join('')+'</dl>'}
var foto=function(c){return'<img class="fan '+(c||'')+'" src="img/fan-lado-p.webp" width="640" height="436" alt="CG 160 Fan vermelha">'};
var falta='<em class="falta-v">Pendente</em>';
function tempo(){return'<ol class="tempo">'+S.historico.map(function(h){return'<li><time>'+h.hora+'</time><p>'+esc(h.texto)+' <span>'+esc(h.autor)+'</span></p></li>'}).join('')+'</ol>'}
function compositor(){
  return'<div class="comp"><label for="txt">Mensagem sugerida para o Rafael</label><textarea id="txt" rows="5">'+esc(R.rascunho(S))+'</textarea>'
   +'<p class="canal">Sai pelo <b>'+R.canal(S).toLowerCase()+'</b>, em nome da loja.</p>'+bt('enviar','Enviar na demonstração','')+'<p class="ok" id="ok" role="status">'+(S.envios.length?'Mensagem registrada. Nada foi enviado de verdade.':'')+'</p></div>'}
var assumirPrimeiro=function(){return'<div class="nota"><p>Ninguém assumiu este atendimento ainda.</p>'+(S.disponivel?bt('assumir','Assumir como '+(R.sugestao(S).nome),''):bt('voltafila','Ver a fila da loja',''))+'</div>'};

/* ---- as oito etapas ---- */
var TELAS=[
function(){var o=R.ORIGENS[S.origem];return{t:'O cliente chega por um dos sites',p:'Rafael procura uma moto para trabalhar. Ele toca no botão e o WhatsApp da loja abre com a mensagem pronta.',
  h:'<div class="vit"><span class="vit-n" data-cabe="pai" aria-hidden="true"><span>CG 160</span><span>FAN</span></span>'+foto('vt')+'<div class="vit-b">'+bt('falar','Falar no WhatsApp','cl')+'</div></div>'
   +escolha('origem','De onde ele veio',[['vitrine','Vitrine'],['comercial','Site comercial'],['produto','Página da moto'],['desconhecida','Sem origem']],S.origem)
   +'<div id="origem">'+origemH()+'</div>'}},
function(){var sg=R.sugestao(S);return{t:'Tudo entra no mesmo número',p:'A conversa chega pelo número oficial da loja. A central guarda o histórico e confere se o Rafael já tem um vendedor.',
  h:'<div class="caixa"><div class="cx nova"><i class="av">R</i><div><b>Rafael</b><p>'+esc(R.ORIGENS[S.origem].msg)+'</p></div><time>agora</time></div><div class="cx"><i class="av">A</i><div><b>Cliente de exemplo</b><p>Obrigada, vou passar aí no sábado.</p></div><time>13:48</time></div><div class="cx"><i class="av">J</i><div><b>Cliente de exemplo</b><p>Vocês têm peça para motor de popa?</p></div><time>13:31</time></div></div>'
   +ficha([['Canal','Número oficial da loja'],['Origem',R.ORIGENS[S.origem].nome],['Responsável',S.conhecido?'Caio, que já atendeu o Rafael':'Nenhum ainda']])
   +chave('conhecido','Rafael já foi atendido antes',S.conhecido)
   +'<div class="acoes">'+bt('chat','Ver a IA atender','')+bt('repete','Repetir a mesma mensagem','vz')+'</div><p class="ok" id="ok" role="status">'+(S.repetidas?repetida():'')+'</p>'}},
function(){return{t:'A IA conversa e consulta o catálogo',p:'Mensagens curtas, uma pergunta por vez, e a indicação sempre explicada pelo que o cliente contou.',
  h:'<div class="chat" id="chat" role="log" aria-label="Conversa de demonstração" tabindex="0"></div><p class="digita" id="digita" aria-live="off"></p>'
   +'<div class="acoes ctl">'+bt('toca','Pausar','vz p')+bt('pula','Pular animação','vz p')+bt('reinicia','Reiniciar','vz p')+bt('humano','Pedir um atendente','vz p')+'</div>'
   +'<div id="fimchat"></div>'
   +'<div class="eventos"><h4>O que a IA fez por trás da conversa</h4><ul id="eventos"></ul></div>'}},
function(){if(!S.lead)faz({t:'pedidoAceito'});var l=S.lead,pd=R.pendencias(S);return{t:pd.length?'Lead criado, com pendências':'Lead criado com tudo o que ele contou',p:pd.length?'Rafael pediu uma pessoa antes de terminar. O lead segue mesmo assim, e o vendedor vê o que falta perguntar.':'Ninguém vai precisar perguntar de novo. O vendedor recebe o contexto inteiro.',
  h:(l.modelo?'<div class="lead-f">'+foto('vt')+'<p><b>'+l.modelo+'</b>Entrada de R$ 3.000</p></div>':'')
   +ficha([['Cliente','Rafael, (68) 9••••-••••'],['Origem',R.ORIGENS[S.origem].nome],['Uso',l.uso?l.uso+(l.garupa?', às vezes com garupa':''):falta],['Modelo',l.modelo||falta],['Entrada',l.entrada?'R$ 3.000':falta],['Pedido',l.pedido||falta],['Próximo passo',pd.length?'Perguntar: '+pd.join(', ').toLowerCase():'Conferir o estoque e simular antes de responder','forte']])
   +'<div class="acoes">'+bt('central','Ver na central','')+'</div>'}},
function(){if(!S.lead)faz({t:'pedidoAceito'});var sg=R.sugestao(S);return{t:S.dono?'Atendimento com '+S.dono:'A fila indica quem atende',p:S.dono?'O responsável aparece igual para toda a equipe.':'Quem já atendeu o cliente tem preferência. Para clientes novos, contam a loja, a categoria, a disponibilidade e a fila de cada um.',
  h:'<div class="suge'+(S.dono?' ok-s':sg.nome?'':' vazio')+'"><i class="av">'+((S.dono||sg.nome||'?')[0])+'</i><div><b>'+(S.dono?S.dono+' assumiu':sg.nome?sg.nome+' é a sugestão':'Na fila da loja')+'</b><p>'+(S.dono?'A IA parou de responder nesta conversa.':sg.motivo)+'</p></div></div>'
   +(S.recusado?'<p class="alerta" role="status">'+S.recusado+' clicou quase junto. '+S.dono+' já tinha assumido, e a tela de '+S.recusado+' foi atualizada.</p>':'')
   +'<table class="equipe"><caption>Equipe da Loja Centro</caption><thead><tr><th scope="col">Vendedor</th><th scope="col">Situação</th><th scope="col">Hoje</th></tr></thead><tbody>'+R.EQUIPE.map(function(v){return'<tr'+(v.nome===(S.dono||sg.nome)?' class="on"':'')+'><th scope="row">'+v.nome+'</th><td>'+(S.disponivel?'Disponível':'Fora do horário')+'</td><td>'+(v.hoje+(S.dono===v.nome?1:0))+' atendimentos</td></tr>'}).join('')+'</tbody></table>'
   +(S.dono?'':chave('ocupados','Ninguém disponível agora',!S.disponivel))
   +'<div class="acoes">'+(S.dono?bt('atender','Abrir o atendimento',''):S.disponivel?bt('assumir','Assumir como '+sg.nome,'')+bt('disputa','Dois clicam ao mesmo tempo','vz'):bt('gestor','Direcionar para Bruna, como gestor',''))+bt('vincular','Vincular WhatsApp','vz')+'</div>'}},
function(){if(!S.lead)faz({t:'pedidoAceito'});var l=S.lead;return{t:S.dono?S.dono+' continua de onde a IA parou':'O vendedor continua de onde a IA parou',p:'O cliente segue na mesma conversa. O que muda é quem responde.',
  h:(S.dono?'':assumirPrimeiro())
   +'<div class="resumo"><p>'+(l.modelo?'Usa a moto para trabalhar na cidade e às vezes leva garupa. Escolheu a <b>CG 160 Fan</b> e quer simular com <b>R$ 3.000</b> de entrada.':'Pediu para falar com uma pessoa. '+(l.uso?'Contou que a moto é para trabalhar. ':'')+'Falta saber: <b>'+R.pendencias(S).join(', ').toLowerCase()+'</b>.')+'</p></div>'
   +ficha([['Contato','Rafael, (68) 9••••-••••'],['IA neste atendimento',S.ia==='pausada'?'<span class="verde-t">Pausada</span>':'Ativa até alguém assumir'],['Estoque',estoque?'Disponível na Loja Centro (exemplo)':'A conferir'],['Próximo passo',l.modelo?'Conferir o estoque e abrir a simulação':'Completar as informações com o cliente','forte']])
   +'<div class="acoes">'+(estoque?'':bt('estoque','Conferir estoque','vz'))+(S.dono?bt('simular','Abrir a simulação',''):'')+'</div>'
   +(S.dono?compositor():'')
   +(S.historico.length?'<details class="hist"><summary>Histórico do atendimento</summary>'+tempo()+'</details>':'')}},
function(){if(!S.lead)faz({t:'pedidoAceito'});var E=R.EXEMPLO,v=S.sim;return{t:'A proposta sai com o vendedor no comando',p:'O resultado vem do simulador. A IA não calcula parcela, e o vendedor revisa antes de enviar.',
  h:escolha('sim','Situação da simulação',[['disponivel','Disponível'],['pendente','Aguardando dados'],['falhou','Fora do ar'],['nenhuma','Não pedida']],v)
   +(v==='disponivel'?'<div class="prop"><div class="prop-f">'+foto('vt')+'</div><p class="exemplo">Exemplo fictício, não é uma oferta</p><p class="prop-v"><b>48x</b> de R$ <span id="parc">599,00</span></p>'+ficha([['Entrada',R.brl(E.entrada)],['Total com entrada',R.brl(E.entrada+E.prazo*E.parcela)],['CET e validade','Vêm do simulador oficial']])+'</div>'
     :'<div class="nota n-'+v+'"><b>'+{pendente:'Pendente',falhou:'O simulador não respondeu',nenhuma:'O cliente ainda não pediu simulação'}[v]+'</b><p>'+{pendente:'Faltam dados para simular. Eles são pedidos pela ficha segura do projeto, nunca pelo chat.',falhou:'O pedido fica guardado e pode ser tentado de novo. O atendimento não para, e o vendedor responde sem citar valores.',nenhuma:'O vendedor pode responder sobre a moto e oferecer a simulação quando fizer sentido.'}[v]+'</p>'+(v==='falhou'?bt('tentar','Tentar de novo','vz'):'')+'</div>')
   +(S.dono?compositor()+'<div class="acoes">'+bt('retorno',S.retorno?'Retorno marcado para '+S.retorno:'Agendar retorno para amanhã, 9h','vz',S.retorno?' disabled':'')+bt('desfecho','Registrar o desfecho','vz')+'</div>':assumirPrimeiro())}},
function(){if(!S.lead)faz({t:'pedidoAceito'});var r=S.resultado;return{t:r==='venda'?'Vendida':r==='perdida'?'Desta vez não deu':'Como terminou a negociação',p:r==='venda'?'Do primeiro toque na vitrine até a venda, com tudo registrado.':r==='perdida'?'O motivo e o histórico ficam guardados. Se o Rafael voltar, ninguém começa do zero.':'O vendedor registra o desfecho e o gestor acompanha de onde vieram as vendas.',
  h:(r==='venda'?'<div class="vit fim" id="fim"><span class="vit-n" data-cabe="pai" aria-hidden="true"><span>VENDIDA</span></span>'+foto('vt')+'</div>':'')
   +(S.dono?escolha('resultado','Desfecho',[['venda','Vendeu'],['pendente','Está pendente'],['perdida','Não vendeu']],r):assumirPrimeiro())
   +(S.historico.length?'<h3>Histórico</h3>'+tempo():'')
   +'<div class="gestor"><h3>O que o gestor vê</h3><p class="exemplo">Números de exemplo</p>'
   +'<div class="filtros">'+escolha('dias','Período',[[7,'7 dias'],[30,'30 dias'],[90,'90 dias']],gest.dias)+escolha('loja','Loja',[['todas','Todas'],['centro','Centro'],['norte','Norte']],gest.loja)+'</div><div id="gestor">'+gestorH()+'</div></div>'
   +'<div class="acoes"><a class="b" href="#plano" data-a="plano">Ver o plano para virar realidade</a>'+bt('zera','Começar com outro cliente','vz')+'</div>'}}
];
function origemH(){var o=R.ORIGENS[S.origem];return'<p class="pronta"><span>Mensagem pronta</span>'+esc(o.msg)+'</p>'+ficha([['Página',o.pagina],['Loja','Loja Centro'],['Código',o.ref||'Não chegou. O atendimento segue normalmente']])}
var repetida=function(){return'Mensagem repetida ignorada ('+S.repetidas+'x). Continua sendo uma conversa só.'};
function gestorH(){var g=R.gestor(S,gest.dias,gest.loja),mx=Math.max.apply(0,g.origens.map(function(o){return o.v}));
  return'<dl class="nums"><div><dt>Leads</dt><dd>'+g.leads+'</dd></div><div><dt>Até assumir</dt><dd>'+g.minutos+' min</dd></div><div><dt>Propostas</dt><dd>'+g.propostas+'</dd></div><div><dt>Viraram venda</dt><dd>'+g.conversao+'%</dd></div></dl>'
   +'<table class="barras"><caption>Leads por origem</caption><tbody>'+g.origens.map(function(o){return'<tr title="'+o.n+': '+o.v+' leads, '+Math.round(o.v/g.leads*100)+'% do total"><th scope="row">'+o.n+'</th><td><i style="--v:'+(o.v/mx)+'"></i><span>'+o.v+'</span></td></tr>'}).join('')+'</tbody></table>'}

/* ---- mapa: cada parada guarda o que se aprendeu nela ---- */
function marca(){
  var pd=R.pendencias(S),n=[R.ORIGENS[S.origem].nome,S.mensagens.length?'Número oficial':'',S.lead?(S.lead.modelo?'Quer a CG 160 Fan':'Pediu uma pessoa'):'',S.lead?(pd.length?pd.length+' campos pendentes':'Contexto completo'):'',S.dono?'Com '+S.dono:S.lead&&visto[4]?'Na fila':'',S.dono?'IA pausada':'',S.envios.length?'Mensagem enviada':S.dono&&visto[6]?{disponivel:'Exemplo: 48x',pendente:'Pendente',falhou:'Tentar de novo',nenhuma:'Não pedida'}[S.sim]:'',S.resultado?R.RESULTADOS[S.resultado]:''];
  MAPA.marca(atual,n,{verde:{4:!!S.dono,5:!!S.dono,7:S.resultado==='venda'},chama:chama})}

/* ---- troca de etapa ---- */
function pinta(){
  var x=TELAS[atual]();el.innerHTML='<h2 id="t-etapa" tabindex="-1">'+x.t+'</h2><p class="intro">'+x.p+'</p>'+x.h.replace(/R\$ (?=\d)/g,'R$\u00a0');CABE();
  $('#progresso').textContent='Etapa '+(atual+1)+' de 8';$('#conta').textContent=(atual+1)+' de 8';ant.disabled=atual===0;prox.disabled=atual===7;marca()}
function vai(i,o){
  o=o||{};if(i<0||i>7)return;para();var frente=i>=atual;atual=i;visto[i]=true;chama=-1;CEU.etapa(i);D.documentElement.dataset.dir=frente?'vai':'volta';
  if(i>=1&&!S.mensagens.length)faz({t:'mensagem',id:'m1'});
  var troca=function(){pinta();if(celular.matches)painel.scrollTop=0};
  var depois=function(){if(o.foco!==false)$('#t-etapa').focus({preventScroll:true});if(i===2)comeca()};
  if(D.startViewTransition&&!MOTO.calmo()&&!o.seco){var t=D.startViewTransition(troca);t.ready.catch(function(){});t.updateCallbackDone.then(depois,depois)}else{troca();depois()}
  MAPA.vai(i,o.seco);
  if(o.hash!==false)try{history.replaceState(null,'','#etapa-'+(i+1))}catch(e){}
  if(o.abre!==false)abre();
  if(!celular.matches&&o.abre!==false&&!o.seco){var r=$('#rota').getBoundingClientRect();if(r.top<-60||r.top>60)$('#rota').scrollIntoView({behavior:MOTO.calmo()?'auto':'smooth'})}}
/* redesenha a mesma etapa sem perder o foco de quem está no teclado */
function refaz(sel){var y=painel.scrollTop,a=el.classList;a.add('parado');pinta();painel.scrollTop=y;requestAnimationFrame(function(){requestAnimationFrame(function(){a.remove('parado')})});var f=sel&&$(sel,el);(f||$('#t-etapa')).focus({preventScroll:true})}

/* ---- folha no celular ---- */
var fora=[].slice.call(D.querySelectorAll('.topo,.palco,#mapa,#plano,.pe,.pula'));
function abre(){if(!celular.matches||painel.classList.contains('aberta'))return;voltaFoco=MAPA.botoes[atual];painel.classList.add('aberta');painel.setAttribute('role','dialog');painel.setAttribute('aria-modal','true');painel.setAttribute('aria-labelledby','t-etapa');D.documentElement.classList.add('trava');fora.forEach(function(x){x.inert=true})}
function fecha(){if(!painel.classList.contains('aberta'))return;para();painel.classList.remove('aberta');solta();MAPA.botoes[atual].focus({preventScroll:true});MAPA.botoes[atual].scrollIntoView({block:'center',behavior:MOTO.calmo()?'auto':'smooth'})}
function solta(){['role','aria-modal','aria-labelledby'].forEach(function(a){painel.removeAttribute(a)});D.documentElement.classList.remove('trava');fora.forEach(function(x){x.inert=false})}
celular.addEventListener('change',function(){painel.classList.remove('aberta');solta()});
$('#fecha').onclick=fecha;
D.addEventListener('keydown',function(e){if(e.key==='Escape'&&!dlg.open)fecha()});

/* ---- conversa ---- */
function para(){clearTimeout(chat.timer);chat.timer=0;chat.tocando=false}
function bolha(i){var m=R.CONVERSA[i],b=D.createElement('div'),x=m[2]||{};b.className='bo '+m[0];
  b.innerHTML='<b>'+(m[0]==='ia'?'IA da loja':'Rafael')+'</b>'+(x.foto?foto('vt'):'')+'<p>'+m[1]+'</p>';$('#chat').appendChild(b);
  if(x.ev){var l=D.createElement('li');l.textContent=x.ev;$('#eventos').appendChild(l)}
  $('#chat').scrollTop=1e5}
function fimChat(){para();chat.fim=true;var h=!!(S.lead&&!S.lead.modelo);if(!h)faz({t:'pedidoAceito'});chama=3;marca();
  $('#digita').innerHTML='';$('#fimchat').innerHTML='<div class="aceito"><b>'+(h?'Rafael pediu uma pessoa':'Pedido aceito')+'</b><p>'+(h?'A IA parou e o lead foi para a fila.':'O lead foi criado e já está na fila.')+'</p>'+bt('lead','Ver lead criado','')+'</div>';
  ['toca','pula','humano'].forEach(function(a){var b=$('[data-a='+a+']',el);b.disabled=true});diz(h?'Rafael pediu um atendente. Lead criado.':'Pedido aceito. Lead criado.')}
function passo(){
  var m=R.CONVERSA[chat.n];if(!m)return fimChat();chat.tocando=true;
  $('#digita').innerHTML='<i></i><i></i><i></i>'+(m[0]==='ia'?(chat.n===3?'IA consultando o catálogo':'IA digitando'):'Rafael digitando');$('#digita').className='digita '+m[0];
  chat.timer=setTimeout(function(){bolha(chat.n++);if(chat.n>=R.CONVERSA.length)return fimChat();$('#digita').innerHTML='';chat.timer=setTimeout(passo,420+m[1].length*9)},Math.min(1900,620+m[1].length*9+(chat.n===3?500:0)))}
function comeca(){para();chat.n=0;chat.fim=false;$('#chat').innerHTML='';$('#eventos').innerHTML='';$('#fimchat').innerHTML='';['toca','pula','humano'].forEach(function(a){$('[data-a='+a+']',el).disabled=false});$('[data-a=toca]',el).textContent='Pausar';
  if(MOTO.calmo())tudo();else passo()}
function tudo(){para();while(chat.n<R.CONVERSA.length)bolha(chat.n++);fimChat()}

/* ---- vincular número ---- */
function vinculoH(){var c=S.conexao,on=c==='conectado';
  dlg.innerHTML='<form method="dialog"><h2 id="t-vinculo">Por onde a loja responde</h2><p>O caminho padrão é o número oficial. Um número comercial elegível pode ser autorizado depois, pela própria Meta.</p>'
   +'<div class="vias"><div class="via'+(on?'':' on')+'"><b>Número oficial da loja</b><p>Toda a equipe responde pela central, na mesma conversa.</p><span class="verde-t">Em uso'+(on?' como reserva':'')+'</span></div>'
   +'<div class="via'+(on?' on':'')+'"><b>Número comercial da vendedora</b>'+ficha([['Loja','Loja Centro'],['Vendedora','Marina'],['Número','(68) 9••••-••••'],['Permissão','Ler e responder os próprios atendimentos'],['Situação',{nenhuma:'Não vinculado',pendente:'Pendente: esperando a autorização',conectado:'<span class="verde-t">Conectado</span>',desconectado:'<span class="falta-v">Desconectado</span>. Os atendimentos continuam na central'}[c]]])
   +'<div class="acoes">'+{nenhuma:bt('cx:pendente','Pedir vinculação',''),pendente:bt('cx:conectado','Simular autorização','')+bt('cx:nenhuma','Cancelar','vz'),conectado:bt('cx:desconectado','Simular desconexão','vz'),desconectado:bt('cx:conectado','Reconectar','')}[c]+'</div></div></div>'
   +'<p class="peq">Demonstração: nenhuma conta é conectada. Este painel nunca pede senha nem código de login.</p><button class="b vz" value="ok">Fechar</button></form>'}
dlg.addEventListener('click',function(e){var b=e.target.closest('[data-a^="cx:"]');if(e.target===dlg)return dlg.close();if(!b)return;faz({t:'conexao',v:b.dataset.a.slice(3)});vinculoH();(dlg.querySelector('[data-a^="cx:"]')||dlg.querySelector('button')).focus();diz('Situação do número: '+S.conexao+'.')});

/* ---- festa da venda ---- */
function festa(){var c=$('#fim');if(!c||MOTO.calmo())return;var cor=['#d4101f','#fff','#ffc93c','#5fdcf2'];for(var k=0;k<34;k++)(function(){var p=D.createElement('i');p.className='cf';p.style.background=cor[k%4];c.appendChild(p);var a=-Math.PI*(.1+Math.random()*.8),v=90+Math.random()*170,x=Math.cos(a)*v,y=Math.sin(a)*v;
  p.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+x*.8+'px,'+y+'px) rotate('+(200+Math.random()*300)+'deg)',opacity:1,offset:.4},{transform:'translate('+x*1.15+'px,'+(y+230)+'px) rotate('+(500+Math.random()*400)+'deg)',opacity:0}],{duration:1500+Math.random()*700,delay:650,easing:'cubic-bezier(.2,.7,.5,1)',fill:'both'}).onfinish=function(){p.remove()}})()}

/* ---- ações ---- */
var A={
  falar:function(){vai(1)},chat:function(){vai(2)},lead:function(){vai(3)},central:function(){vai(4)},atender:function(){vai(5)},simular:function(){vai(6)},desfecho:function(){vai(7)},voltafila:function(){vai(4)},
  repete:function(){faz({t:'mensagem',id:'m1'});$('#ok').textContent=repetida()},
  toca:function(b){if(chat.fim)return;if(chat.timer){para();$('#digita').textContent='Pausado';b.textContent='Reproduzir'}else{b.textContent='Pausar';passo()}},
  pula:function(){tudo();$('[data-a=lead]',el).focus({preventScroll:true})},
  reinicia:function(){comeca()},
  humano:function(){para();var n=chat.n,p=D.createElement('div');p.className='bo c';p.innerHTML='<b>Rafael</b><p>Prefiro falar com uma pessoa.</p>';$('#chat').appendChild(p);$('#chat').scrollTop=1e5;if(S.lead){S=Object.assign({},S,{lead:null,dono:null,envios:[],resultado:null,retorno:null,texto:null})}faz({t:'pedirHumano',lidas:n});fimChat();$('[data-a=lead]',el).focus({preventScroll:true})},
  assumir:function(){faz({t:'assumir',quem:R.sugestao(S).nome});diz(S.dono+' assumiu. IA pausada.');if(atual===4)vai(5);else refaz()},
  disputa:function(){var s=R.sugestao(S).nome;faz({t:'assumir',quem:s});faz({t:'assumir',quem:s==='Caio'?'Marina':'Caio'});refaz()},
  gestor:function(){faz({t:'assumir',quem:'Bruna',gestor:true});refaz()},
  vincular:function(){vinculoH();dlg.showModal()},
  estoque:function(){estoque=true;refaz()},
  tentar:function(){faz({t:'simulacao',v:'disponivel'});refaz()},
  enviar:function(){var t=$('#txt');if(!t.value.trim()){$('#ok').textContent='Escreva a mensagem para enviar.';t.focus();return}faz({t:'enviar',texto:t.value});$('#ok').textContent='Mensagem registrada. Nada foi enviado de verdade.'},
  retorno:function(b){faz({t:'retorno',v:'amanhã, 9h'});b.disabled=true;b.textContent='Retorno marcado para amanhã, 9h'},
  zera:function(){S=R.inicial();visto=[true];estoque=false;gest={dias:30,loja:'todas'};vai(0)},
  plano:function(){para()}
};
el.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b)});
el.addEventListener('input',function(e){if(e.target.id==='txt')faz({t:'editar',texto:e.target.value})});
el.addEventListener('change',function(e){var t=e.target,v=t.value,k=t.name;
  if(t.dataset.c==='conhecido'){faz({t:'conhecido',v:t.checked});refaz('[data-c=conhecido]')}
  else if(t.dataset.c==='ocupados'){faz({t:'disponivel',v:!t.checked});refaz('[data-c=ocupados]')}
  else if(k==='origem'){faz({t:'origem',v:v});$('#origem').innerHTML=origemH()}
  else if(k==='sim'){faz({t:'simulacao',v:v});refaz('[name=sim]:checked');if(v==='disponivel')corre()}
  else if(k==='resultado'){faz({t:'resultado',v:v});refaz('[name=resultado]:checked');el.classList.remove('parado');if(v==='venda'){painel.scrollTop=0;if(!celular.matches)$('#rota').scrollIntoView({behavior:MOTO.calmo()?'auto':'smooth'});festa();diz('Venda concluída.')}}
  else if(k==='dias'||k==='loja'){gest[k]=k==='dias'?+v:v;$('#gestor').innerHTML=gestorH()}});
/* o valor corre até a parcela, como no card de oferta da vitrine */
function corre(){var x=$('#parc');if(!x||MOTO.calmo())return;var t0=performance.now();(function f(t){if(!x.isConnected)return;var k=Math.min(1,Math.max(0,(t-t0)/620));x.textContent=(599*(1-Math.pow(1-k,3))).toFixed(2).replace('.',',');if(k<1)requestAnimationFrame(f)})(t0)}
ant.onclick=function(){vai(atual-1)};prox.onclick=function(){vai(atual+1)};
MAPA.botoes.forEach(function(b,i){b.onclick=function(){vai(i)}});
function inicio(){MOTO.parte().then(function(){$('#rota').scrollIntoView({behavior:MOTO.calmo()?'auto':'smooth'});setTimeout(function(){vai(0)},MOTO.calmo()?0:celular.matches?750:520)})}
$('#comecar').onclick=inicio;
$('#denovo').onclick=function(){S=R.inicial();visto=[true];estoque=false;vai(0)};
var h=/^#etapa-([1-8])$/.exec(location.hash);
vai(h?h[1]-1:0,{seco:true,foco:false,hash:false,abre:!!h});
/* link direto para uma etapa: o navegador não pode devolver a rolagem antiga */
if(h){try{history.scrollRestoration='manual'}catch(e){}var pousa=function(){$('#rota').scrollIntoView()};requestAnimationFrame(pousa);if(D.readyState!=='complete')addEventListener('load',function(){setTimeout(pousa,0)},{once:true})}
})();
