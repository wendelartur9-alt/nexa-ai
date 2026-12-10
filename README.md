# Nexa AI

Assistente web demonstrativo em HTML, CSS e JavaScript puro, preparado como PWA para publicação gratuita no GitHub Pages.

## O que funciona nesta versão

- Conversas locais com histórico persistente em `localStorage`.
- Criar, selecionar, renomear e excluir conversas.
- Busca no histórico.
- Respostas demonstrativas locais com contexto da conversa.
- Copiar respostas e blocos de código.
- Exportar conversas em Markdown.
- Biblioteca de respostas e área Explorar ideias.
- Tema escuro/claro, layout responsivo e menu mobile.
- Manifest e Service Worker para cache da interface.\n- Painel experimental de voz com reconhecimento em português (quando suportado pelo navegador).\n- Frase de ativação obrigatória “ok Artur” antes de cada comando.\n- Leitura falada das respostas enquanto a escuta estiver ativa.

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

## Comandos por voz (experimental)\n\n1. Abra a aplicação em uma URL HTTPS usando um navegador compatível, como uma versão recente do Chrome.\n2. Toque em **Ativar escuta** e permita o acesso ao microfone.\n3. Comece cada comando com **“ok Artur”** (por exemplo: “ok Artur, explique o que é HTML”).\n4. Toque em **Desligar** para encerrar a escuta. Também é possível dizer “ok Artur, parar”.\n\nO reconhecimento de voz pode depender de serviços do navegador e de conexão com a internet. A escuta só começa após uma ação explícita do usuário e pode ser interrompida pelo sistema. Nesta etapa, a voz apenas envia texto para o chat demonstrativo: não abre aplicativos, não controla o aparelho e não executa ações no sistema.\n\n## Backend gratuito em preparação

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

## Projeto Nexa AI — evolução para assistente de voz

O plano de evolução para a experiência JARVIS está documentado em [JARVIS-ROADMAP.md](./JARVIS-ROADMAP.md).

**Estado atual:** esta versão é uma demonstração web/PWA com entrada por texto e um primeiro recurso experimental de voz. O reconhecimento depende do suporte do navegador, HTTPS e permissão do microfone. As respostas continuam locais e baseadas em regras; não há IA generativa conectada. Ainda não é um APK e não possui sobreposição global nem controle de outros aplicativos ou cliente desktop.

A versão web/PWA pode ser instalada em dispositivos compatíveis, mas uma sobreposição sobre outros aplicativos e o controle do sistema exigem aplicativos nativos e permissões específicas. Essas capacidades serão implementadas por etapas, sem prometer acesso irrestrito ao dispositivo.
