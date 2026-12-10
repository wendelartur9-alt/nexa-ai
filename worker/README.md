# Backend gratuito da Nexa AI (Cloudflare Workers AI)

Este backend mantém a inferência e a integração com o modelo fora do GitHub Pages. O frontend nunca recebe token secreto.

## Modelo e limite gratuito

- Modelo: `@cf/zai-org/glm-4.7-flash`.
- Workers AI oferece uma alocação gratuita publicada de 10.000 Neurons por dia no plano Workers Free. O consumo depende do modelo e dos pedidos; ao atingir o limite, as chamadas podem falhar até a renovação diária.
- Não selecione um plano pago nem habilite cobrança. Alguns modelos exigem plano pago; este projeto usa o modelo listado como disponível no plano Free.
- Confira os termos e a elegibilidade da conta antes de ativar. O titular da conta deve ser um responsável adulto, se exigido pelas condições do serviço.

## Publicação

1. Um responsável adulto deve criar/administrar a conta Cloudflare e confirmar que o plano continua como **Workers Free**.
2. Instale Node.js e Wrangler em um computador, conforme a documentação oficial da Cloudflare.
3. Na pasta `worker`, execute `npx wrangler login` e depois `npx wrangler deploy`.
4. O arquivo `wrangler.toml` já declara a ligação `AI`; confirme no painel que o binding Workers AI está ativo.
5. A URL publicada terá formato semelhante a `https://nexa-ai-api.<sua-conta>.workers.dev/api/chat`.
6. Copie somente essa URL pública para `endpoint` em `ai-config.js`. Nunca copie tokens, chaves ou credenciais para esse arquivo ou para o GitHub.

## Proteções incluídas

- CORS restrito ao site GitHub Pages deste projeto.
- Apenas POST JSON na rota `/api/chat`.
- Limites de tamanho e quantidade de mensagens.
- Limite básico por IP por instância; isso não substitui uma regra de rate limiting no painel Cloudflare.
- Respostas sem cache e mensagens de sistema definidas no servidor.

Antes de disponibilizar o endpoint publicamente, o responsável deve configurar uma regra adicional de rate limiting no painel Cloudflare e monitorar o consumo diário. CORS não impede chamadas feitas por scripts externos.

## Privacidade

As mensagens enviadas ao Worker são processadas pelo serviço de IA da Cloudflare. Não envie senhas, dados pessoais sensíveis ou informações privadas. O plano gratuito e as condições do provedor podem mudar; confira a documentação oficial antes de usar.
