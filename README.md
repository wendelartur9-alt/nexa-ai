# Nexa AI

Assistente web demonstrativo focado em chat, desenvolvido em HTML, CSS e JavaScript puro, preparado como PWA para publicação gratuita no GitHub Pages.

## O que funciona nesta versão

- Interface de chat responsiva, sem recursos de voz nesta fase.

- Conversas locais com histórico persistente em `localStorage`.
- Criar, selecionar, renomear e excluir conversas.
- Busca no histórico.
- Respostas demonstrativas locais com contexto da conversa.
- Copiar respostas e blocos de código.
- Exportar conversas em Markdown.
- Biblioteca de respostas e área Explorar ideias.
- Tema escuro/claro, layout responsivo e menu mobile.
- Leitura falada das respostas enquanto a escuta estiver ativa.

> **Importante:** o modo padrão é uma demonstração local baseada em regras. Não é um modelo generativo de IA e não envia mensagens a um serviço externo. Para obter respostas de IA reais, conecte um backend seguro.

## Estrutura

```text
nexa-ai/
├── index.html
├── style.css
├── script.js
├── manifest.json
├── service-worker.js
├── README.md
└── icons/
    └── icon.svg
```

O ícone vetorial SVG está incluído na pasta `icons/`.

## Testar localmente

Service Workers precisam de HTTPS ou localhost. Na pasta do projeto, execute por exemplo:

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`.

## Publicar no GitHub Pages

1. Crie um repositório público chamado `nexa-ai`.
2. Envie todos os arquivos e pastas desta pasta para a raiz do repositório.
3. No GitHub, abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione `main` e `/ (root)` e salve.
6. Aguarde o GitHub Pages concluir a publicação. A URL aparecerá na própria página de configurações.

Os caminhos relativos (`./`) foram usados para compatibilidade com URLs de projeto do GitHub Pages.

## Instalar no Android

1. Abra a URL HTTPS publicada no Chrome.
2. Aguarde o carregamento inicial com internet.
3. Abra o menu do Chrome e selecione **Instalar app** ou **Adicionar à tela inicial**.
4. Confirme a instalação.

A disponibilidade da opção depende da versão do navegador e dos critérios PWA. O Service Worker guarda a interface essencial para abrir sem conexão depois da primeira visita. **Respostas reais de IA não funcionam offline**; nesta versão, o modo demonstração pode continuar gerando respostas locais.

## Backend gratuito em preparação

O repositório agora inclui um backend opcional em `worker/` para Cloudflare Workers AI e o arquivo `ai-config.js` para configurar a URL do Worker. O endpoint permanece vazio por padrão, então a aplicação continua em modo demonstração até que um responsável publique o backend no plano gratuito e configure a URL pública. Consulte [worker/README.md](./worker/README.md) para os passos e limites.

## Integração futura com IA real

O objeto `AI_PROVIDER` em `script.js` isola a comunicação. O modo atual é `demo`. Para produção:

- Crie um backend (por exemplo, uma função serverless).
- Armazene a chave do provedor em variável de ambiente no backend.
- Faça o backend validar tamanho, origem, autenticação e limites de uso.
- Implemente o endpoint `/api/chat` e altere o provedor no frontend para chamar esse endpoint.
- Nunca coloque segredo de API em `script.js`, no HTML ou no repositório público.

O GitHub Pages hospeda arquivos estáticos e não executa o endpoint `/api/chat` sozinho.

## Atalhos

- `Enter`: enviar mensagem.
- `Shift + Enter`: nova linha.
- `Ctrl/Cmd + K`: nova conversa.
- `Ctrl/Cmd + E`: exportar conversa atual.

## Limitações conhecidas

- As respostas são regras demonstrativas, não IA real.
- Histórico fica no armazenamento local do navegador/dispositivo; não sincroniza entre aparelhos.
- Não foi conectado a backend nem publicado automaticamente.

## Próximas etapas

A prioridade atual é consolidar uma experiência de chat estável, responsiva e agradável. Recursos de voz ficam fora desta fase e só serão reconsiderados depois que o chat estiver funcionando de forma consistente.
