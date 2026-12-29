# Plano: da demonstração à operação

O site mostra o destino. Este documento diz de onde o Projeto Honda parte, o que construir, em que ordem e como saber que cada fase está pronta. Situação do projeto conferida no código em 29/12/2026.

## De onde partimos

| Parte da rota | Hoje | O que muda |
|---|---|---|
| Sites | Cada vendedor tem sua vitrine, com catálogo e botão de WhatsApp | O botão passa a levar a origem e o produto por um código curto |
| WhatsApp | O cliente fala direto com o número do vendedor | Número oficial da loja, com fila compartilhada |
| IA | Não está ativa no projeto | Decisão do dono antes da fase 3: provedor, custo e limites |
| Lead | Contatos, pedidos do chat e fichas, sempre ligados a um vendedor | O lead nasce ligado à loja e só depois a um vendedor |
| Central | Painel do vendedor e painel geral. Não há fila por loja | Fila, sugestão de vendedor e ação de assumir |
| Simulação | Consórcio com valores do banco. O CDC é uma **ficha cadastral**, não um simulador | Fonte oficial da simulação de financiamento, com resultado ligado ao lead |
| Mensalidade do vendedor | Já existe no projeto | Continua onde está, fora desta rota |

Dois pontos do pedido original dependem de decisão, porque o código mostra outra realidade: a IA não está ativa hoje, e o "simulador CDC" ainda não existe como simulador.

## Dono de cada dado

- **Catálogo e estoque:** os que já alimentam as vitrines. A IA só lê.
- **Conversa, mensagem e distribuição:** registros novos, no banco atual do projeto.
- **Lead:** aproveitar o cadastro atual, com loja, canal, conversa e origem.
- **Simulação:** resultado do simulador oficial, com validade. Nunca digitado pela IA.
- **Autenticação e permissões:** as atuais, mais os papéis de vendedor e gestor por loja.

## Quatro estados separados

Um lead pode estar atribuído com a simulação ainda pendente. Por isso cada coisa tem o seu estado.

| Estado | Valores |
|---|---|
| Conversa | aberta, aguardando cliente, encerrada |
| Distribuição | na fila, sugerida, assumida, direcionada pelo gestor |
| Oportunidade | em negociação, proposta pendente, venda concluída, venda perdida |
| Simulação | não pedida, aguardando dados, disponível, vencida, falhou |

## Fases

### 1. Demonstração navegável (esta entrega)

Oito etapas com dados fictícios, no computador e no celular, por toque e teclado.

### 2. Central em ambiente de teste

Tabelas, fila, distribuição e ação de assumir, com números de teste.

- Regra de distribuição: responsável anterior elegível; depois loja, categoria, disponibilidade e menor fila.
- Assumir é uma única operação no banco: só grava se o atendimento ainda não tem dono.
- Identificador da mensagem com restrição de unicidade, para o reenvio do webhook não duplicar nada.
- Sem vendedor elegível, o lead fica na fila e o gestor recebe a ação.

**Pronta quando** os cenários de teste abaixo que não dependem da Meta passam.

### 3. Número oficial, IA e simulador

- WhatsApp Business Platform com assinatura do webhook conferida no servidor.
- Janela de atendimento, modelos aprovados, preferência de contato e pedido de não receber mensagens.
- IA com acesso de leitura ao catálogo, uma pergunta por vez, e saída para atendente em qualquer momento.
- Assumir pausa a IA e cancela a resposta que estava na fila.

**Depende de** habilitação na Meta, decisão sobre a IA e acesso ao simulador.

### 4. Números dos vendedores e gestão

- Embedded Signup e Coexistence para números elegíveis: pendente, conectado, desconectado e reconectar.
- Mudar de número abre outra conversa. As duas ficam ligadas ao mesmo lead, e o cliente é avisado antes.
- Painel do gestor por período e loja: origem, tempo até assumir, propostas e vendas.

**Depende de** elegibilidade de cada número na Meta.

## Limites que valem sempre

- A IA não calcula parcela nem indica aprovação de crédito.
- Senha, código de login, cartão, conta e documento não são pedidos pelo chat nem pelo painel de vinculação.
- Cobrança de dívida fica fora do WhatsApp da loja.
- Sessão pessoal do WhatsApp Web não é automatizada.
- Credenciais só no servidor. Uma loja não lê dados da outra.

## Cenários de teste da operação

| Cenário | Resultado esperado | Na demonstração |
|---|---|---|
| Webhook repetido | Uma conversa, um lead | Etapa 2, "Repetir a mesma mensagem" |
| Origem desconhecida | Atendimento segue sem a referência | Etapa 1, "Sem origem" |
| Cliente com vendedor anterior | Mantém o responsável | Etapa 2, "Rafael já foi atendido antes" |
| Pedido de atendente no meio da conversa | Lead com campos pendentes | Etapa 3, "Pedir um atendente" |
| Ninguém disponível | Fila da loja e ação do gestor | Etapa 5, "Ninguém disponível agora" |
| Dois vendedores assumem juntos | Um vence, o outro vê quem assumiu | Etapa 5, "Dois clicam ao mesmo tempo" |
| Número desconectado | Atendimento continua na central | Etapa 5, "Vincular WhatsApp" |
| Simulador fora do ar | Vendedor responde sem citar valores | Etapa 7, "Fora do ar" |
| Cliente desiste | Perda registrada com histórico | Etapa 8, "Não vendeu" |
| Moto sem estoque | IA oferece alternativa e registra a pendência | Só na operação |
| Cliente sem cadastro | Ficha segura, fora do chat | Só na operação |
| Acesso entre lojas | Negado pelo banco | Só na operação |

## Decisões que faltam

1. A IA entra na rota? Com qual provedor e teto de custo mensal.
2. Qual será a fonte oficial da simulação de financiamento.
3. Qual loja e qual número entram primeiro no teste.
4. Quem é o gestor de cada loja e quais regras de distribuição valem nela.

## Referências

- [Plataforma do WhatsApp Business](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview)
- [Embedded Signup para o app Business](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users)
- [Política de Mensagens do WhatsApp Business](https://whatsappbusiness.com/policy/)
