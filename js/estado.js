/* Regras da jornada, sem tela: cada ação recebe o estado e devolve um novo. Testes em testes/estado.test.cjs.
   Tudo aqui é fictício: cliente, vendedores, lojas, valores e números do painel do gestor. */
(function(raiz){
'use strict';
var ORIGENS={
  vitrine:{nome:'Vitrine Honda',pagina:'Catálogo de motos',ref:'VT-FAN',msg:'Oi! Vim pela vitrine e quero saber da CG 160 Fan. (cód. VT-FAN)'},
  comercial:{nome:'Site comercial',pagina:'Página inicial',ref:'SC-01',msg:'Oi! Vim pelo site e quero falar sobre uma moto. (cód. SC-01)'},
  produto:{nome:'Página da CG 160 Fan',pagina:'Campanha de exemplo',ref:'PR-FAN',msg:'Oi! Vi a CG 160 Fan e quero conversar. (cód. PR-FAN)'},
  desconhecida:{nome:'Origem não identificada',pagina:'Sem referência',ref:null,msg:'Oi! Quero falar sobre uma moto.'}
};
var CONVERSA=[
  ['c','Tô querendo uma moto econômica pra trabalhar.'],
  ['ia','Oi! Sou a assistente virtual da loja 🏍️ Você roda mais na cidade ou pega estrada também?',{ev:'Uso identificado: trabalho'}],
  ['c','Só cidade. Tenho 3 mil pra dar de entrada.'],
  ['ia','Pra seu trajeto, eu começaria pela Pop 110i ES. Ela é leve e prática no dia a dia. Se você quer mais força, vale olhar a CG 160 Fan. Quer ver uma delas?',{ev:'Catálogo consultado: 2 modelos para uso na cidade'}],
  ['c','Manda a foto da Fan. Às vezes levo garupa também.'],
  ['ia','Essa é a Fan 🏍️ Você prefere ver o preço à vista ou simular com os R$ 3 mil de entrada?',{foto:1,ev:'Foto cadastrada encontrada: CG 160 Fan'}],
  ['c','Quero simular. O que dá pra fazer com essa entrada?'],
  ['ia','Posso encaminhar seu pedido com a entrada que você me passou. Quer que um vendedor continue com você por aqui?',{ev:'Simulação fica com o vendedor: a IA não calcula parcela'}],
  ['c','Pode sim.']
];
var EQUIPE=[{nome:'Marina',loja:'Loja Centro',hoje:2},{nome:'Caio',loja:'Loja Centro',hoje:4},{nome:'Bruna',loja:'Loja Centro',hoje:5}];
var EXEMPLO={entrada:3000,prazo:48,parcela:599};
var brl=function(v){return 'R$ '+v.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.')};
var RESULTADOS={venda:'Venda concluída',pendente:'Proposta pendente',perdida:'Venda perdida'};

function inicial(){return{origem:'vitrine',conhecido:false,mensagens:[],repetidas:0,lead:null,ia:'ativa',filaIA:0,
  disponivel:true,dono:null,recusado:null,sim:'pendente',texto:null,envios:[],retorno:null,resultado:null,conexao:'nenhuma',historico:[]}}
/* o que o cliente já contou depois de n mensagens da conversa */
function sabe(n){return{uso:n>=1?(n>=3?'Trabalho, só na cidade':'Trabalho'):null,entrada:n>=3?3000:null,modelo:n>=5?'CG 160 Fan':null,garupa:n>=5,pedido:n>=7?'Simular com a entrada informada':null}}
function junta(s,x){var n={};for(var k in s)n[k]=s[k];for(k in x)n[k]=x[k];return n}
function anota(s,tipo,autor,texto){
  var m=14*60+2+s.historico.length*2,h=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  return s.historico.concat([{tipo:tipo,autor:autor,texto:texto,hora:h}])}
function sugestao(s){
  if(s.conhecido)return s.disponivel?{nome:'Caio',motivo:'Já atendeu o Rafael antes, então continua com ele.'}:{nome:null,motivo:'Caio já atendeu o Rafael, mas está fora do horário. O gestor decide se espera ou direciona.'};
  if(!s.disponivel)return{nome:null,motivo:'Nenhum vendedor de motos disponível agora. O lead fica na fila da loja.'};
  return{nome:'Marina',motivo:'Atende motos, está disponível e tem a menor fila do dia.'}}
function aplica(s,a){
  switch(a.t){
    case'origem':return ORIGENS[a.v]?junta(s,{origem:a.v}):s;
    case'conhecido':return junta(s,{conhecido:!!a.v});
    case'mensagem':
      if(s.mensagens.indexOf(a.id)>=0)return junta(s,{repetidas:s.repetidas+1});
      return junta(s,{mensagens:s.mensagens.concat([a.id]),historico:anota(s,'entrada','Sistema','Conversa aberta no número oficial. Origem: '+ORIGENS[s.origem].nome+'.')});
    case'pedidoAceito':
      if(s.lead)return s;
      return junta(s,{lead:sabe(9),historico:anota(s,'lead','IA','Lead criado com o contexto da conversa.')});
    case'pedirHumano':
      if(s.lead)return s;
      return junta(s,{lead:sabe(a.lidas||0),ia:'pausada',filaIA:0,historico:anota(s,'lead','Rafael','Pediu para falar com uma pessoa. Lead criado com campos pendentes.')});
    case'disponivel':return junta(s,{disponivel:!!a.v});
    case'assumir':
      if(s.dono)return s.dono===a.quem?s:junta(s,{recusado:a.quem});
      if(!s.disponivel&&!a.gestor)return s;
      return junta(s,{dono:a.quem,recusado:null,ia:'pausada',filaIA:0,historico:anota(s,'dono',a.gestor?'Gestor':a.quem,a.gestor?'Direcionou o atendimento para '+a.quem+'. IA pausada.':'Assumiu o atendimento. IA pausada.')});
    case'simulacao':return s.sim===a.v?s:junta(s,{sim:a.v,texto:null});
    case'editar':return junta(s,{texto:a.texto});
    case'enviar':
      var t=(a.texto||'').trim(),u=s.envios[s.envios.length-1];
      if(!s.dono||!t||u===t)return s;
      return junta(s,{envios:s.envios.concat([t]),texto:a.texto,historico:anota(s,'envio',s.dono,'Enviou mensagem pelo '+canal(s).toLowerCase()+'.')});
    case'retorno':return s.retorno===a.v?s:junta(s,{retorno:a.v,historico:anota(s,'retorno',s.dono||'Marina','Agendou retorno para '+a.v+'.')});
    case'resultado':
      if(s.resultado===a.v||!RESULTADOS[a.v])return s;
      return junta(s,{resultado:a.v,historico:anota(s,'resultado',s.dono||'Marina',RESULTADOS[a.v]+'.')});
    case'conexao':return junta(s,{conexao:a.v});
  }
  return s}
function canal(s){return s.conexao==='conectado'?'Número comercial da vendedora':'Número oficial da loja'}
function pendencias(s){var l=s.lead||{},f=[];if(!l.modelo)f.push('Modelo de interesse');if(!l.entrada)f.push('Valor de entrada');if(!l.pedido)f.push('O que o cliente quer agora');return f}
function rascunho(s){
  if(s.texto!==null)return s.texto;
  var eu=s.dono||'Marina',art=eu==='Caio'?'o':'a',m=s.lead&&s.lead.modelo,oi='Oi, Rafael! Aqui é '+art+' '+eu+', da Loja Centro. ';
  if(!m)return oi+'Vi sua mensagem e continuo com você por aqui. Qual moto você quer conhecer?';
  if(s.sim==='disponivel')return oi+'Separei a simulação da CG 160 Fan com R$ 3.000 de entrada: 48 parcelas de '+brl(EXEMPLO.parcela)+' (valores de exemplo), com condições finais sujeitas a confirmação. Quer que eu te mande a proposta completa?';
  if(s.sim==='nenhuma')return oi+'Vi que você curtiu a CG 160 Fan. Vou confirmar o estoque e te retorno por aqui. Quer que eu simule com alguma entrada também?';
  return oi+'Vi que você curtiu a CG 160 Fan. Vou verificar o estoque e a simulação com os R$ 3 mil de entrada e te retorno por aqui.'}
/* números de exemplo por 30 dias: [vitrine, comercial, produto, sem origem, propostas, vendas, minutos até assumir] */
var BASE={centro:[64,22,31,9,58,21,6],norte:[38,15,17,6,33,11,9]};
function gestor(s,dias,loja){
  var k=dias/30,ls=loja==='todas'?['centro','norte']:[loja],z=[0,0,0,0,0,0],min=0,tot=0;
  ls.forEach(function(l){var b=BASE[l].map(function(v,i){return i<6?Math.round(v*k):v}),n=b[0]+b[1]+b[2]+b[3];z=z.map(function(v,i){return v+b[i]});min+=b[6]*n;tot+=n});
  if(ls.indexOf('centro')>=0&&s.resultado){z[['vitrine','comercial','produto','desconhecida'].indexOf(s.origem)]++;z[4]++;if(s.resultado==='venda')z[5]++}
  var leads=z[0]+z[1]+z[2]+z[3];
  return{leads:leads,propostas:z[4],vendas:z[5],minutos:Math.round(min/tot),conversao:Math.round(z[5]/leads*100),
    origens:[['Vitrine',z[0]],['Página de produto',z[2]],['Site comercial',z[1]],['Não identificada',z[3]]].map(function(x){return{n:x[0],v:x[1]}})}}
var R={inicial:inicial,aplica:aplica,sabe:sabe,sugestao:sugestao,canal:canal,pendencias:pendencias,rascunho:rascunho,gestor:gestor,brl:brl,
  ORIGENS:ORIGENS,CONVERSA:CONVERSA,EQUIPE:EQUIPE,EXEMPLO:EXEMPLO,RESULTADOS:RESULTADOS};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else raiz.ROTA=R;
})(typeof self!=='undefined'?self:this);
