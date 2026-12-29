const t=require('node:test'),a=require('node:assert/strict'),R=require('../js/estado.js');
const roda=(...as)=>as.reduce((s,x)=>R.aplica(s,x),R.inicial());
const LEAD={t:'pedidoAceito'},MARINA={t:'assumir',quem:'Marina'};

t('mensagem repetida pelo webhook não duplica conversa nem lead',()=>{
  const s=roda({t:'mensagem',id:'m1'},{t:'mensagem',id:'m1'},{t:'mensagem',id:'m1'});
  a.equal(s.mensagens.length,1);a.equal(s.repetidas,2);
  const l=roda(LEAD,LEAD);a.equal(l.historico.filter(h=>h.tipo==='lead').length,1)});
t('só um vendedor vence a disputa',()=>{
  const s=roda(LEAD,MARINA,{t:'assumir',quem:'Caio'});
  a.equal(s.dono,'Marina');a.equal(s.recusado,'Caio')});
t('assumir pausa a IA e cancela a resposta que estava na fila',()=>{
  const s=R.aplica({...roda(LEAD),filaIA:1},MARINA);a.equal(s.ia,'pausada');a.equal(s.filaIA,0)});
t('pedido de atendente gera lead com pendências',()=>{
  const s=roda({t:'pedirHumano',lidas:1});
  a.equal(s.lead.modelo,null);a.equal(s.lead.entrada,null);a.ok(R.pendencias(s).length>=3);a.equal(s.ia,'pausada')});
t('pedido aceito leva todo o contexto',()=>{
  const s=roda(LEAD);a.equal(s.lead.modelo,'CG 160 Fan');a.equal(s.lead.entrada,3000);a.deepEqual(R.pendencias(s),[])});
t('o que foi dito até ali define o que o lead sabe',()=>{
  a.equal(R.sabe(3).entrada,3000);a.equal(R.sabe(3).modelo,null);a.equal(R.sabe(5).modelo,'CG 160 Fan')});
t('cliente com responsável mantém o mesmo vendedor',()=>{
  a.equal(R.sugestao(roda({t:'conhecido',v:true})).nome,'Caio');
  a.equal(R.sugestao(roda()).nome,'Marina')});
t('sem vendedor elegível fica na fila e ninguém é sugerido',()=>{
  const s=roda({t:'disponivel',v:false});a.equal(R.sugestao(s).nome,null);
  a.equal(R.aplica(s,MARINA).dono,null)});
t('gestor pode direcionar mesmo sem vendedor livre',()=>{
  const s=roda(LEAD,{t:'disponivel',v:false},{t:'assumir',quem:'Bruna',gestor:true});a.equal(s.dono,'Bruna')});
t('origem desconhecida é aceita',()=>{const s=roda({t:'origem',v:'desconhecida'},LEAD);a.match(R.ORIGENS[s.origem].nome,/não identificada/i);a.ok(s.lead)});
t('envio exige responsável e texto',()=>{
  a.equal(roda({t:'enviar',texto:'oi'}).envios.length,0);
  a.equal(roda(LEAD,MARINA,{t:'enviar',texto:'  '}).envios.length,0);
  a.equal(roda(LEAD,MARINA,{t:'enviar',texto:'oi'}).envios.length,1)});
t('mesmo texto clicado duas vezes sai uma vez',()=>{a.equal(roda(LEAD,MARINA,{t:'enviar',texto:'oi'},{t:'enviar',texto:'oi'}).envios.length,1)});
t('rascunho só cita parcela quando há simulação, e avisa que é exemplo',()=>{
  const p=roda(LEAD,MARINA),d=R.aplica(p,{t:'simulacao',v:'disponivel'});
  a.doesNotMatch(R.rascunho(p),/parcela/i);a.match(R.rascunho(d),/48 parcelas de R\$ 599,00/);a.match(R.rascunho(d),/exemplo/);
  a.doesNotMatch(R.rascunho(R.aplica(p,{t:'simulacao',v:'falhou'})),/599/);
  for(const v of ['pendente','falhou','nenhuma','disponivel'])a.doesNotMatch(R.rascunho(R.aplica(p,{t:'simulacao',v})),/aprovad/i)});
t('texto editado pelo vendedor é preservado até mudar a simulação',()=>{
  const s=roda(LEAD,MARINA,{t:'editar',texto:'meu texto'});a.equal(R.rascunho(s),'meu texto');
  a.notEqual(R.rascunho(R.aplica(s,{t:'simulacao',v:'disponivel'})),'meu texto')});
t('estados são independentes: lead atribuído com simulação pendente',()=>{const s=roda(LEAD,MARINA);a.equal(s.dono,'Marina');a.equal(s.sim,'pendente')});
t('desfecho entra no histórico com autor e hora, sem repetir',()=>{
  const s=roda(LEAD,MARINA,{t:'resultado',v:'venda'},{t:'resultado',v:'venda'}),h=s.historico.filter(x=>x.tipo==='resultado');
  a.equal(h.length,1);a.match(h[0].hora,/^\d\d:\d\d$/);a.equal(h[0].autor,'Marina')});
t('conexão desconectada devolve o canal ao número oficial',()=>{
  const s=roda({t:'conexao',v:'conectado'});a.equal(R.canal(s),'Número comercial da vendedora');
  a.equal(R.canal(R.aplica(s,{t:'conexao',v:'desconectado'})),'Número oficial da loja')});
t('painel do gestor soma por loja e inclui a venda da demonstração',()=>{
  const g=R.gestor(roda(),30,'todas'),c=R.gestor(roda(),30,'centro'),n=R.gestor(roda(),30,'norte');
  a.equal(g.leads,c.leads+n.leads);a.equal(g.leads,g.origens.reduce((x,o)=>x+o.v,0));
  a.equal(R.gestor(roda(LEAD,MARINA,{t:'resultado',v:'venda'}),30,'centro').vendas,c.vendas+1);
  for(const p of [7,30,90])for(const l of ['todas','centro','norte']){const x=R.gestor(roda(),p,l);a.ok(x.vendas<=x.propostas&&x.propostas<=x.leads)}});
t('aplica não altera o estado recebido',()=>{const s=Object.freeze(R.inicial());R.aplica(s,LEAD);a.equal(s.lead,null)});
