# Rota do Vendedor

Site de demonstração do plano de melhoria do Projeto Honda. Um cliente fictício, o Rafael, sai da vitrine, conversa com uma IA no WhatsApp, vira lead e chega ao vendedor com o próximo passo definido.

**É uma demonstração.** Clientes, vendedores, lojas, valores e indicadores são inventados. Nada é enviado, gravado ou consultado: a página não faz nenhum pedido para fora do próprio site.

No ar em https://crescimentosistema.vercel.app. Cada envio para a `main` publica uma nova versão.

## Abrir

```bash
npm start
```

Depois, `http://localhost:8123`. Link direto para uma etapa: `/#etapa-3` (de 1 a 8).

## Testar

```bash
npm test
```

Para conferir o site publicado:

```bash
SITE=https://crescimentosistema.vercel.app/ node testes/pagina.cjs
```

São dois conjuntos: `testes/estado.test.cjs` (regras da jornada) e `testes/pagina.cjs` (navegador real; precisa do pacote `playwright`).

## Arquivos

| Arquivo | O que faz |
|---|---|
| `index.html` | Estrutura da página e o texto do plano |
| `css/estilo.css` | Todo o visual, com as transições |
| `js/estado.js` | Regras da jornada, sem tela |
| `js/etapas.js` | Conteúdo e navegação das oito etapas |
| `js/mapa.js` | Pista, pontos e a moto que anda no mapa |
| `js/moto.js` | Moto do topo: luz com relevo e nomes gigantes |
| `js/ceu.js` | Estrelas e nebulosas |
| `docs/PLANO.md` | Plano para levar a rota à operação |

Sem etapa de build. A Vercel serve a pasta como está, com os cabeçalhos do `vercel.json`. A página pede para não ser indexada por buscadores.

## Origem do que foi reaproveitado

| Item | Origem | Licença |
|---|---|---|
| Fotos da CG 160 Fan e mapa de relevo | Vitrine do Projeto Honda (`3d/`) | Fotos de divulgação da Honda. **O uso ainda precisa ser confirmado com o marketing da concessionária ou da Honda**, como já registrado no projeto |
| Símbolo (`favicon.svg`) | Site comercial do Projeto Honda | Marca da Honda, mesma ressalva |
| Fonte Archivo | Google Fonts | OFL 1.1 |
| Código das animações | Feito para esta página, na linguagem do "palco" do projeto | Do projeto |
