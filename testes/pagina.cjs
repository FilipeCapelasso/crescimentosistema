/* Percorre a página num navegador de verdade. Precisa do pacote playwright disponível.
   Uso: node testes/pagina.cjs            (todos os grupos, em paralelo)
        node testes/pagina.cjs celular    (um grupo)
        SITE=https://endereco/ node testes/pagina.cjs    (confere o site publicado) */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const RAIZ=path.join(__dirname,'..'),TIPO={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2'};
const csp=JSON.parse(fs.readFileSync(path.join(RAIZ,'vercel.json'))).headers[0].headers.find(h=>/Content-Sec/.test(h.key)).value;
/* só serve os arquivos do site, por lista fechada */
const ARQ=new Map([['/',path.join(RAIZ,'index.html')],['/favicon.svg',path.join(RAIZ,'favicon.svg')]]);for(const p of ['css','js','img','fontes'])for(const n of fs.readdirSync(path.join(RAIZ,p)))ARQ.set('/'+p+'/'+n,path.join(RAIZ,p,n));
const srv=http.createServer((q,r)=>{const f=ARQ.get(q.url.split(/[?#]/)[0]);if(!f){r.writeHead(404);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TIPO[f.split('.').pop()]||'application/octet-stream','Content-Security-Policy':csp});r.end(d)})});
let ok=0,ruins=[];const eh=(c,t)=>{c?ok++:ruins.push(t)};
(async()=>{
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));const SITE=process.env.SITE,U=SITE||'http://localhost:'+srv.address().port+'/',b=await chromium.launch(SITE&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{});
  const abre=async(o,hash='')=>{const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>ruins.push('erro na página: '+e.message));p.on('console',m=>{if(m.type()==='error')ruins.push('console: '+m.text())});
    p.on('request',q=>{if(!q.url().startsWith(U)&&!q.url().startsWith('data:'))ruins.push('pedido externo: '+q.url())});await p.goto(U+hash);p.setDefaultTimeout(9000);return p};
  const PC={viewport:{width:1366,height:768}},CEL={viewport:{width:390,height:844},isMobile:true,hasTouch:true},CALMO={reducedMotion:'reduce'};
  const titulo=(p,t)=>p.waitForFunction(x=>document.querySelector('#t-etapa').textContent.includes(x),t).then(()=>eh(true),()=>eh(false,'não chegou em: '+t));
  const G={
    async jornada(){const p=await abre(PC);
      await p.click('#comecar');await p.waitForFunction(()=>Math.abs(document.querySelector('#rota').getBoundingClientRect().top)<40);eh(true);
      await p.click('label:has([name=origem][value=desconhecida])');eh(/segue normalmente/.test(await p.textContent('#origem')),'origem desconhecida');
      await p.click('[data-a=falar]');await titulo(p,'mesmo número');
      await p.click('[data-a=repete]');await p.click('[data-a=repete]');eh(/2x/.test(await p.textContent('#ok')),'webhook repetido');
      await p.click('[data-a=chat]');await titulo(p,'consulta o catálogo');await p.click('[data-a=pula]');eh(await p.locator('.bo').count()===9,'nove mensagens');
      eh(await p.locator('.ponto.chama').count()===1,'próximo ponto aceso');
      await p.click('[data-a=lead]');await titulo(p,'Lead criado');eh(/9••••/.test(await p.textContent('.ficha')),'contato mascarado');
      await p.click('[data-a=central]');await titulo(p,'fila indica');await p.click('[data-a=disputa]');eh(/Caio clicou quase junto/.test(await p.textContent('.alerta')),'disputa');
      await p.click('[data-a=atender]');await titulo(p,'Marina continua');eh(/Pausada/.test(await p.textContent('.ficha')),'IA pausada');
      await p.click('[data-a=estoque]');await p.fill('#txt','');await p.click('[data-a=enviar]');eh(/Escreva/.test(await p.textContent('#ok')),'mensagem vazia não sai');
      await p.click('[data-a=simular]');await titulo(p,'proposta');await p.click('label:has([name=sim][value=falhou])');eh(!/599/.test(await p.inputValue('#txt')),'falha sem valores');
      await p.click('label:has([name=sim][value=disponivel])');eh(/599,00/.test(await p.inputValue('#txt'))&&/não é uma oferta/.test(await p.textContent('.prop')),'exemplo identificado');
      await p.click('[data-a=enviar]');await p.click('[data-a=retorno]');await p.click('[data-a=desfecho]');await titulo(p,'terminou');
      await p.click('label:has([name=resultado][value=venda])');await titulo(p,'Vendida');eh(await p.locator('.tempo li').count()===6,'histórico completo');
      await p.click('[data-a=zera]');await titulo(p,'cliente chega');eh(!(await p.textContent('#pontos')).includes('Marina'),'recomeça limpo')},
    async conversa(){const p=await abre(PC,'#etapa-3'),n=()=>p.locator('.bo').count();
      await p.waitForFunction(()=>document.querySelectorAll('.bo').length===1);await p.click('[data-a=toca]');const a=await n();await p.waitForTimeout(2300);eh(await n()===a,'pausa segura');eh((await p.textContent('[data-a=toca]'))==='Reproduzir','botão reproduzir');
      await p.click('[data-a=toca]');await p.waitForFunction(x=>document.querySelectorAll('.bo').length>x,a);eh(true);
      await p.click('[data-a=humano]');eh(/pediu uma pessoa/i.test(await p.textContent('.aceito')),'pede atendente');await p.click('[data-a=lead]');await titulo(p,'com pendências');eh(await p.locator('.falta-v').count()>=2,'campos pendentes');
      await p.click('.ponto >> nth=2');await titulo(p,'consulta o catálogo');await p.click('[data-a=reinicia]');eh(await n()<=1,'reinicia');
      await p.click('.ponto >> nth=0');await p.waitForTimeout(2600);eh(await n()===0,'trocar de etapa cancela a conversa')},
    async teclado(){const p=await abre(PC);await p.keyboard.press('Tab');await p.keyboard.press('Tab');
      await p.focus('.ponto >> nth=4');await p.keyboard.press('Enter');await titulo(p,'fila indica');eh(await p.evaluate(()=>document.activeElement.id)==='t-etapa','foco no título');
      await p.focus('[data-a=vincular]');await p.keyboard.press('Enter');for(const a of ['pendente','conectado','desconectado','conectado']){await p.focus('[data-a="cx:'+a+'"]');await p.keyboard.press('Enter')}
      eh(/Conectado/.test(await p.textContent('#vinculo')),'reconecta');await p.keyboard.press('Escape');eh(!(await p.evaluate(()=>document.querySelector('#vinculo').open)),'Esc fecha');
      eh(await p.evaluate(()=>document.activeElement.dataset.a)==='vincular','foco volta ao botão');
      await p.focus('[data-c=ocupados]');await p.keyboard.press('Space');eh(await p.locator('[data-a=gestor]').count()===1,'sem vendedor: gestor direciona');eh(await p.evaluate(()=>document.activeElement.dataset.c)==='ocupados','foco preservado');
      await p.click('[data-a=gestor]');await titulo(p,'Bruna')},
    async celular(){const p=await abre(CEL);await p.tap('.ponto >> nth=3');await p.waitForFunction(()=>document.querySelector('#painel').getAnimations().length===0&&document.querySelector('#painel').getBoundingClientRect().top<80);
      eh(await p.evaluate(()=>document.querySelector('#plano').inert&&document.querySelector('#painel').getAttribute('role')==='dialog'),'folha modal');
      const r=await p.evaluate(()=>{const a=document.querySelector('.passos').getBoundingClientRect();return a.bottom<=innerHeight+1});eh(r,'passos visíveis');
      await p.keyboard.press('Escape');await p.waitForFunction(()=>getComputedStyle(document.querySelector('#painel')).visibility==='hidden');eh(await p.evaluate(()=>document.activeElement===document.querySelectorAll('.ponto')[3]&&!document.querySelector('#plano').inert),'foco volta ao ponto')},
    async link(){const p=await abre(PC,'#etapa-5');await p.reload();await titulo(p,'fila indica');await p.waitForTimeout(500);eh(await p.evaluate(()=>Math.abs(document.querySelector('#rota').getBoundingClientRect().top)<3),'link direto abre na rota, também ao recarregar')},
    async calmo(){const p=await abre({...PC,...CALMO},'#etapa-3');eh(await p.locator('.bo').count()===9&&await p.locator('[data-a=lead]').isVisible(),'conversa inteira de uma vez');
      eh(await p.evaluate(()=>getComputedStyle(document.querySelector('#moto')).visibility)==='visible','moto visível');await p.click('#prox');await titulo(p,'Lead criado')},
    async telas(){await Promise.all([[320,568],[360,740],[430,932],[768,1024],[980,700],[1280,640],[1920,1080]].map(async([w,h])=>{const p=await abre({viewport:{width:w,height:h},...CALMO});
        for(let i=0;i<8;i++){await p.evaluate(i=>document.querySelectorAll('.ponto')[i].click(),i);if(i===7)await p.click('[data-a=assumir]').then(()=>p.click('label:has([value=venda])'));
          const x=await p.evaluate(()=>{const P=document.querySelector('#painel'),L=P.getBoundingClientRect();return{pag:document.documentElement.scrollWidth-innerWidth,fora:[...P.querySelectorAll('button,.ficha,table,fieldset>div,textarea,.nums')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>L.right+1||r.left<L.left-1)}).map(e=>e.className||e.tagName)}});
          eh(x.pag<=0&&!x.fora.length,w+'px etapa '+(i+1)+': '+JSON.stringify(x))}
        const g=await p.evaluate(()=>{const v=document.querySelector('.gigante').lastElementChild.getBoundingClientRect(),f=document.querySelector('.pe-t span').getBoundingClientRect();return v.right<=innerWidth&&f.right<=innerWidth});eh(g,w+'px: nome gigante inteiro');
        if(w>=980){const t=await p.evaluate(()=>{const a=[...document.querySelectorAll('.ponto')].map(e=>e.getBoundingClientRect()),c=document.querySelector('.mapa').getBoundingClientRect();return a.every((r,i)=>r.bottom<=c.bottom&&r.right<=c.right&&a.every((s,j)=>i>=j||r.right<=s.left||s.right<=r.left||r.bottom<=s.top||s.bottom<=r.top))});eh(t,w+'px: pontos sem sobreposição')}
        await p.context().close()}))}
  };
  const pede=process.argv[2];await Promise.all(Object.keys(G).filter(k=>!pede||k===pede).map(k=>G[k]().catch(e=>ruins.push(k+': '+e.message.split('\n')[0]))));
  await b.close();srv.close();ruins.forEach(r=>console.log('FALHOU  '+r));console.log(ok+' conferências certas, '+ruins.length+' falhas');process.exit(ruins.length?1:0)
})();
