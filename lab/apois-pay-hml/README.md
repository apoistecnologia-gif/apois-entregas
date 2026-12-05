# APOIS PAY — laboratório backend delivery
Base app: 28ecc75a00cd7ecc4500dd170b2693de075795c7. Cliente APOIS PAY copiado dos três módulos em 7e53b34ea436af44dbbb99ceca3856de7d2fffb5. Código somente Node/Deno local, sem deploy. O módulo recebe snapshot de um loader de fixtures explicitamente autorizado e IDs hml-; não lê banco real, não modifica pedido nem inicia PSP. Pix fictício pós-conclusão, tarifa zero apenas no laboratório, mensalidade fora deste fluxo. Não reativar endpoints aposentados nem alterar liquidação manual. O backend de produção não importa este módulo. Teste: node --test lab/apois-pay-hml/backend.test.mjs. A integração com dados autorizados em um banco isolado e ambiente PSP depende de nova homologação e credenciais sandbox. Vercel auto-deploy desabilitado para esta branch apenas. Não mesclar.

## Compatibilidade RC1
Cliente reforçado para IDs sintéticos, resposta vinculada à operação e replay explícito. `submit.inspect(input)` revalida o snapshot e titularidade antes de consultar; realiza submit idempotente e pode criar uma nova operação simulada se ainda não existir. Não é consulta pura nem aceita ID arbitrário do PAY. Perfil aprovado obrigatório no PAY estrito. Suspensão bloqueia novos cálculos, preservando replay histórico. Nenhuma rota ativa importa o laboratório. Base PAY 6e3428a8fd14a72008859670e03488aa4f2569cd.

Correção RC1: inspect agora usa GET por referência derivada, revalida o snapshot e não cria operações. Retorna 404 quando inexistente; rejeita divergência com valores originais. Sem mudança de rotas ativas.

## Gateway HTTP local
`startHmlGateway` liga exclusivamente em 127.0.0.1, porta efêmera. GET e POST `/hml/pay/<id-hml>` recebem somente identificador sintético, sem corpo, query, identidade ou valor fornecidos pelo solicitante. Identidade é derivada de credenciais fictícias distintas do token de serviço PAY. Loader autorizado e isolado permanece obrigatório. GET não cria operação; POST usa idempotência do PAY. Sem conexão a banco ativo, Edge Function, deploy ou PSP. Credenciais exclusivamente de teste geradas localmente.

## JWT HML
O gateway aceita alternativamente configuração `jwt` (chave pública RSA PEM, issuer `urn:apois:hml:...`, audience exclusiva da modalidade). JWT RS256 de até 5 minutos, sujeito hml-, role authenticated e modo simulation_only. Não aceita simultaneamente tokens estáticos e JWT. Chaves geradas apenas para laboratório, sem descoberta JWKS, sem Supabase real. Não é autorização para produção.
