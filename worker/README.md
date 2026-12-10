# Backend da Nexa AI — Cloudflare Workers AI

Este backend conecta o chat do GitHub Pages a um modelo generativo real. A inferência acontece no servidor; o navegador não recebe tokens secretos.

## Modelo

- Modelo: `@cf/zai-org/glm-4.7-flash`.
- O catálogo oficial descreve o modelo como multilíngue, voltado a diálogo e instruções, com janela de contexto de 131.072 tokens.
- A documentação de preços informa uma alocação Workers AI Free de 10.000 Neurons por dia. O consumo varia conforme os pedidos e os modelos; ao atingir limites, novas chamadas podem falhar. Confira sempre o painel e os termos atuais.
- Não habilite plano pago, créditos pré-pagos ou cobrança para esta configuração.

## Antes de publicar

Como o desenvolvedor do projeto é menor de idade, um responsável adulto deve criar e administrar a conta Cloudflare, revisar os termos e supervisionar a configuração. Não tente contornar verificações ou requisitos de idade.

O repositório não contém credenciais. O Worker usa o binding `AI` configurado em `wrangler.toml`.

## Publicação (com supervisão do responsável)

1. O responsável confirma no painel que a conta está no plano Workers Free e que Workers AI está disponível.
2. Instala Node.js e Wrangler seguindo a documentação oficial.
3. Abre um terminal na pasta `worker`.
4. Executa `npx wrangler login` e autoriza a conta do responsável.
5. Executa `npx wrangler deploy`.
6. Copia a URL `workers.dev` publicada e acrescenta `/api/chat`.
7. Coloca essa URL em `endpoint` no arquivo `ai-config.js`, sem adicionar tokens ou chaves.

O endpoint esperado tem formato semelhante a `https://nexa-ai-api.<subdominio>.workers.dev/api/chat`. O endereço real será fornecido pela Cloudflare após o deploy.

## Proteções e limites

- CORS permite somente a origem do GitHub Pages deste projeto.
- Apenas POST JSON na rota `/api/chat`.
- Limites de tamanho, quantidade e conteúdo das mensagens.
- Limite de melhor esforço por IP em cada instância do Worker. Ele não é global nem substitui proteção no painel.
- **Antes de deixar o endpoint público, o responsável precisa configurar uma regra de rate limiting no painel Cloudflare**, monitorar consumo e confirmar que não existe cobrança habilitada.
- Respostas sem cache; o servidor não registra o conteúdo das conversas por código próprio.

CORS não impede chamadas feitas por scripts externos. Não publique o endpoint sem a regra adicional de rate limiting.

## Privacidade

As mensagens enviadas ao Worker são processadas pela infraestrutura Workers AI. Não envie senhas, documentos, endereço, dados escolares privados ou outras informações sensíveis. Consulte a política de privacidade e os termos atuais do provedor antes de ativar.

## Testes locais

A inferência Workers AI é executada na infraestrutura Cloudflare, mesmo durante testes locais autenticados. Isso pode consumir a cota da conta. O responsável deve revisar limites e custos antes de executar testes.
