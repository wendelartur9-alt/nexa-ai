# Nexa AI — Plano JARVIS

## Visão do produto

Nexa AI será um assistente pessoal com personalidade inspirada no estilo de JARVIS: formal, elegante, objetivo e prestativo. O projeto terá versões para Android e computador.

## Regra de ativação por voz

- O fluxo normal de interação será por voz, sem exigir digitação.
- O usuário deverá iniciar cada solicitação dizendo **“ok Artur”**.
- Exemplo: “Ok Artur, abra o navegador e pesquise sobre Python”.
- Sem a frase de ativação, o assistente deverá responder: “Aguardando ativação. Por favor, comece com: ok Artur.”
- A detecção deverá tolerar diferenças de maiúsculas/minúsculas e pequenas variações de pontuação.
- A ativação deverá ser implementada com indicação visual e sonora de quando o microfone está ouvindo.

## Plataformas

### Android
- Aplicativo instalável nativo, empacotado a partir da aplicação web quando apropriado.
- Serviço de voz em primeiro plano, com controles claros para iniciar e parar a escuta.
- Janela flutuante/overlay opcional, ativada somente após permissão explícita do sistema.
- Integração com intents e APIs Android para abrir aplicativos e links compatíveis.
- Acessibilidade somente para fluxos realmente necessários, com explicação e consentimento.
- Respeitar restrições do Android, permissões, políticas da Play Store e limites de automação de outros aplicativos.

### Computador
- Aplicativo desktop complementar para Windows/macOS/Linux, se a implementação multiplataforma for viável.
- Integração controlada com navegador e aplicativos locais.
- Pedir autorização antes de ações sensíveis.

### Web/PWA
- Manter uma versão web instalável para navegador.
- A PWA sozinha não consegue desenhar uma sobreposição global sobre outros aplicativos nem controlar todo o dispositivo.

## Ações e segurança

- Ações simples e reversíveis podem ser executadas após comando válido e dentro das permissões concedidas.
- Antes de enviar mensagens, apagar/alterar arquivos, fazer compras, publicar conteúdo ou executar ações com consequências externas, pedir confirmação explícita por voz.
- Nunca contornar telas de login, permissões, mecanismos de segurança ou controles de acesso.
- Não alegar que abriu ou controlou um aplicativo quando a plataforma não permitiu.
- Informar claramente quando uma ação não é suportada.

## Inteligência artificial

- Conectar um provedor de IA por backend seguro.
- Chaves de API somente em variáveis de ambiente no servidor; nunca no HTML, JavaScript público ou Git.
- Não ativar serviços pagos sem aprovação do responsável pela conta.
- Se não houver backend configurado, mostrar claramente que está em modo de demonstração.

## Etapas de desenvolvimento

1. Consolidar a interface PWA e a experiência de voz no navegador.
2. Implementar a ativação “ok Artur” e resposta falada, com consentimento do microfone.
3. Criar o app Android e avaliar overlay/serviço de voz dentro das APIs permitidas.
4. Implementar integrações seguras para abrir aplicativos e sites.
5. Desenvolver o cliente desktop.
6. Conectar IA real por backend, testar e documentar limites.

## Estado atual

A versão existente no repositório é uma demonstração web/PWA com interação por texto e respostas locais baseadas em regras. Ela ainda **não** possui IA generativa conectada, controle global do dispositivo, overlay Android, aplicativo APK ou cliente desktop. Este documento descreve o destino do projeto; não afirma que essas funções já foram implementadas.
