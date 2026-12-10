/* Nexa AI — chat com provedor generativo via backend seguro; demonstração local como fallback. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = 'nexa-ai-state-v1';
  const state = { conversations: [], activeId: null, view: 'chat', theme: 'dark', busy: false };
  const els = {
    sidebar: $('#sidebar'), scrim: $('#sidebarScrim'), history: $('#historyList'), search: $('#historySearch'),
    welcome: $('#welcome'), chat: $('#chatView'), messages: $('#messages'), utility: $('#utilityView'),
    composer: $('#composerWrap'), form: $('#chatForm'), input: $('#messageInput'), send: $('#sendButton'),
    title: $('#topTitle'), toast: $('#toastRegion'), dialog: $('#settingsDialog')
  };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
  const now = () => new Date().toISOString();
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  const startChatButton = $('#startChatButton');
  if (startChatButton) startChatButton.addEventListener('click', () => { createConversation(); });
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (Array.isArray(saved.conversations)) state.conversations = saved.conversations;
      state.activeId = saved.activeId || null;
      state.theme = saved.theme === 'light' ? 'light' : 'dark';
    } catch (error) { console.warn('Não foi possível carregar o histórico local.', error); }
    document.body.classList.toggle('light', state.theme === 'light');
    $('#themeSelect').value = state.theme;
  }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ conversations: state.conversations, activeId: state.activeId, theme: state.theme })); }
    catch (error) { toast('O armazenamento do navegador está cheio. Exporte conversas antigas.'); }
  }
  function toast(message) {
    const node = document.createElement('div'); node.className = 'toast'; node.textContent = message;
    els.toast.append(node); setTimeout(() => node.remove(), 3000);
  }
  function activeConversation() { return state.conversations.find(item => item.id === state.activeId); }
  function createConversation() {
    const conversation = { id: uid(), title: 'Nova conversa', updatedAt: now(), messages: [] };
    state.conversations.unshift(conversation); state.activeId = conversation.id; persist(); render(); closeSidebar(); els.input.focus();
    return conversation;
  }
  function selectConversation(id) { state.activeId = id; state.view = 'chat'; persist(); render(); closeSidebar(); }
  function deleteConversation(id) {
    const conversation = state.conversations.find(item => item.id === id);
    if (!conversation || !confirm(`Excluir a conversa “${conversation.title}”?`)) return;
    state.conversations = state.conversations.filter(item => item.id !== id);
    if (state.activeId === id) state.activeId = state.conversations[0]?.id || null;
    persist(); render(); toast('Conversa excluída.');
  }
  function renderHistory() {
    const query = els.search.value.trim().toLocaleLowerCase('pt-BR');
    const filtered = state.conversations.filter(item => item.title.toLocaleLowerCase('pt-BR').includes(query) || item.messages.some(message => message.content.toLocaleLowerCase('pt-BR').includes(query)));
    els.history.innerHTML = '';
    if (!filtered.length) { els.history.innerHTML = `<div class="history-empty">${query ? 'Nenhuma conversa encontrada.' : 'Suas conversas aparecerão aqui.'}</div>`; return; }
    filtered.forEach(item => {
      const row = document.createElement('div'); row.className = `history-item ${item.id === state.activeId ? 'active' : ''}`;
      row.innerHTML = `<span class="history-glyph">◌</span><span class="history-name">${escapeHTML(item.title)}</span><button class="tiny-icon" title="Opções da conversa" aria-label="Opções" style="width:23px;height:23px;font-size:12px">···</button>`;
      row.addEventListener('click', event => { if (event.target.closest('button')) { const action = prompt('Digite: renomear ou excluir'); if (action?.toLowerCase() === 'renomear') renameConversation(item.id); else if (action?.toLowerCase() === 'excluir') deleteConversation(item.id); return; } selectConversation(item.id); });
      els.history.append(row);
    });
  }
  function renameConversation(id) {
    const item = state.conversations.find(conversation => conversation.id === id); if (!item) return;
    const name = prompt('Novo nome para a conversa:', item.title);
    if (name && name.trim()) { item.title = name.trim().slice(0, 70); item.updatedAt = now(); persist(); renderHistory(); renderMessages(); toast('Conversa renomeada.'); }
  }
  function render() {
    renderHistory();
    const conversation = activeConversation();
    const isChat = state.view === 'chat';
    els.welcome.classList.toggle('hidden', !isChat);
    els.chat.classList.toggle('hidden', !isChat || !conversation?.messages.length);
    els.utility.classList.toggle('hidden', isChat);
    els.composer.classList.toggle('hidden', !isChat);
    els.title.textContent = isChat ? (conversation?.title || 'Assistente') : state.view === 'library' ? 'Biblioteca' : 'Explorar ideias';
    $('#exportButton').classList.toggle('hidden', !isChat || !conversation?.messages.length);
    $('#clearConversationButton').classList.toggle('hidden', !isChat || !conversation?.messages.length);
    if (isChat && conversation?.messages.length) renderMessages();
    if (!isChat) renderUtility();
  }
  function formatText(text) {
    // Renderizador pequeno e seguro para parágrafos, listas, negrito, código inline e blocos cercados.
    const blocks = String(text).split(/```([\w-]*)\n([\s\S]*?)```/g); let html = '';
    for (let i = 0; i < blocks.length; i++) {
      if (i % 3 === 1) { const code = blocks[i + 1] || ''; html += `<div class="code-block"><div class="code-head"><span>${escapeHTML(blocks[i] || 'código')}</span><button type="button" class="copy-code">Copiar código</button></div><pre><code>${escapeHTML(code.trimEnd())}</code></pre></div>`; i += 2; continue; }
      const safe = escapeHTML(blocks[i]);
      const lines = safe.split('\n'); let paragraph = []; let list = []; let listType = '';
      const flushParagraph = () => { if (paragraph.length) { html += `<p>${paragraph.join('<br>')}</p>`; paragraph = []; } };
      const flushList = () => { if (list.length) { html += `<${listType}>${list.map(line => `<li>${line}</li>`).join('')}</${listType}>`; list = []; listType = ''; } };
      lines.forEach(line => { const match = line.match(/^\s*([-*]|\d+\.)\s+(.+)/); if (match) { flushParagraph(); const type = /^\d/.test(match[1]) ? 'ol' : 'ul'; if (listType && listType !== type) flushList(); listType = type; list.push(match[2]); } else { flushList(); if (line.trim()) paragraph.push(line); else flushParagraph(); } }); flushList(); flushParagraph();
    }
    return html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
  }
  function renderMessages() {
    const conversation = activeConversation(); if (!conversation) return;
    els.messages.innerHTML = '';
    conversation.messages.forEach((message, index) => {
      const article = document.createElement('article'); article.className = `message ${message.role === 'user' ? 'user' : 'assistant'}`;
      const avatar = message.role === 'user' ? 'W' : '✧';
      article.innerHTML = `<div class="message-avatar">${avatar}</div><div class="message-body"><div class="message-meta"><strong>${message.role === 'user' ? 'Você' : 'Nexa AI'}</strong><span>${new Date(message.createdAt).toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'})}</span></div><div class="message-text">${message.role === 'user' ? `<p>${escapeHTML(message.content).replace(/\n/g,'<br>')}</p>` : formatText(message.content)}</div>${message.role === 'assistant' ? '<div class="message-actions"><button class="copy-answer">▢ Copiar resposta</button><button class="export-answer">↓ Exportar</button></div>' : ''}</div>`;
      article.querySelector('.copy-answer')?.addEventListener('click', () => copyText(message.content));
      article.querySelector('.export-answer')?.addEventListener('click', () => downloadText(`nexa-resposta-${index + 1}.txt`, message.content));
      article.querySelectorAll('.copy-code').forEach(button => button.addEventListener('click', () => copyText(button.closest('.code-block').querySelector('code').textContent)));
      els.messages.append(article);
    });
    requestAnimationFrame(() => { els.messages.scrollTop = els.messages.scrollHeight; });
  }
  function renderUtility() {
    if (state.view === 'library') {
      const all = state.conversations.flatMap(conversation => conversation.messages.filter(message => message.role === 'assistant').map(message => ({...message, title: conversation.title})));
      els.utility.innerHTML = `<div class="welcome-kicker">SEU CONHECIMENTO, ORGANIZADO</div><h2 class="utility-title">Biblioteca</h2><p class="utility-sub">Respostas e ideias guardadas nas suas conversas.</p>${all.length ? all.slice().reverse().map((item, index) => `<div class="library-card"><div class="utility-icon">✧</div><div><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.content.slice(0,100))}${item.content.length > 100 ? '…' : ''}</small></div><button data-library-index="${index}">Abrir conversa</button></div>`).join('') : '<div class="empty-state">Ainda não há respostas salvas. Converse com o Nexa para criar sua biblioteca.</div>'}`;
      $$('[data-library-index]', els.utility).forEach(button => button.addEventListener('click', () => { const assistantMessages = state.conversations.flatMap(conversation => conversation.messages.filter(message => message.role === 'assistant')); const selected = assistantMessages.slice().reverse()[Number(button.dataset.libraryIndex)]; const found = state.conversations.find(conversation => conversation.messages.includes(selected)); if (found) selectConversation(found.id); }));
    } else {
      const ideas = [{icon:'⌘',title:'Criar um site',desc:'Planeje páginas, estrutura e experiência digital.',prompt:'Me ajude a planejar um site profissional do zero.'},{icon:'✳',title:'Aprender programação',desc:'Estude conceitos com exemplos e exercícios.',prompt:'Monte uma trilha para aprender JavaScript do zero.'},{icon:'◇',title:'Organizar um projeto',desc:'Transforme uma ideia em etapas práticas.',prompt:'Ajude-me a transformar uma ideia em um projeto com etapas.'},{icon:'⌁',title:'Escrever melhor',desc:'Estruture textos, apresentações e documentos.',prompt:'Me ajude a escrever uma apresentação clara e profissional.'}];
      els.utility.innerHTML = `<div class="welcome-kicker">UM PONTO DE PARTIDA</div><h2 class="utility-title">O que você quer explorar?</h2><p class="utility-sub">Escolha uma direção e comece uma nova conversa.</p>${ideas.map(idea => `<button class="explore-card" data-prompt="${escapeHTML(idea.prompt)}" style="width:100%;text-align:left;color:inherit"><span class="utility-icon">${idea.icon}</span><span><strong>${idea.title}</strong><small>${idea.desc}</small></span><span style="margin-left:auto;color:#9b8aff">↗</span></button>`).join('')}`;
      $$('[data-prompt]', els.utility).forEach(button => button.addEventListener('click', () => { state.view = 'chat'; if (!activeConversation()) createConversation(); els.input.value = button.dataset.prompt; autoResize(); sendMessage(); }));
    }
  }
  function makeTitle(text) { return text.trim().replace(/\s+/g,' ').slice(0,42) || 'Nova conversa'; }
  function addMessage(role, content) { const conversation = activeConversation(); if (!conversation) return; conversation.messages.push({ id: uid(), role, content, createdAt: now() }); conversation.updatedAt = now(); if (role === 'user' && conversation.messages.filter(message => message.role === 'user').length === 1) conversation.title = makeTitle(content); persist(); }

  // Fallback demonstrativo local: usado somente enquanto não há endpoint de IA configurado.
  const demoRules = [
    {test:/\b(olá|ola|oi|bom dia|boa tarde|boa noite)\b/i, answer: name => `Olá! ✨ Sou o Nexa AI, seu assistente demonstrativo. Posso ajudar com programação, estudos, planejamento e ideias.\n\nO que você gostaria de explorar hoje?`},
    {test:/\b(html|css|javascript|js|site|website|programa|código|codigo|python)\b/i, answer: text => `Vamos trabalhar nisso com método. 💡\n\n**Uma boa abordagem é dividir o desafio em etapas:**\n1. Definir o objetivo e quem vai utilizar o projeto.\n2. Organizar a estrutura dos arquivos e componentes.\n3. Implementar uma parte por vez e testar no navegador.\n4. Revisar acessibilidade, responsividade e segurança.\n\n**Sobre sua mensagem:** ${text.slice(0,240)}\n\nSe você compartilhar o trecho de código ou explicar o resultado esperado, posso ajudar a analisar.\n\n*Modo demonstração: esta resposta é gerada por regras locais, não por um modelo de IA.*`},
    {test:/\b(estudar|estudo|prova|aprender|matemática|matematica)\b/i, answer: text => `Vamos transformar isso em um plano simples. 📚\n\n**Método sugerido:**\n- Comece identificando o que você já sabe.\n- Divida o assunto em pequenos tópicos.\n- Estude um conceito e faça um exercício.\n- Revise os pontos difíceis no dia seguinte.\n\n**Próximo passo:** ${text.slice(0,220)}\n\nPosso explicar um conceito passo a passo ou criar exercícios de prática.\n\n*Resposta demonstrativa, sem conexão com um modelo de IA.*`},
    {test:/\b(plano|planejar|organizar|rotina|projeto|ideia)\b/i, answer: text => `Boa ideia. Vamos tirar isso do campo das possibilidades e transformar em ação. 🚀\n\n**Estrutura inicial:**\n1. **Objetivo:** defina o resultado que deseja alcançar.\n2. **Prioridades:** escolha as três tarefas mais importantes.\n3. **Execução:** divida cada tarefa em passos pequenos.\n4. **Revisão:** acompanhe o que funcionou e ajuste o plano.\n\n**Ponto de partida:** ${text.slice(0,220)}\n\n*Este é um exemplo de resposta local do modo demonstração.*`}
  ];
  async function getDemoResponse(text, history) {
    const rule = demoRules.find(item => item.test.test(text));
    if (rule) return rule.answer(text);
    if (/\?\s*$/.test(text)) return `Ótima pergunta. Para responder com clareza, vale separar o problema em partes.\n\n**Minha sugestão:** primeiro identifique o objetivo, depois reúna as informações necessárias e compare as alternativas com critérios claros.\n\nSe você me disser um pouco mais sobre o contexto, posso ajudar a estruturar os próximos passos.\n\n*Aviso: estou no modo demonstração. Esta resposta é produzida localmente por regras, não por inteligência artificial generativa.*`;
    return `Entendi sua mensagem: **“${text.slice(0,260)}${text.length > 260 ? '…' : ''}”**\n\nPosso ajudar a organizar essa ideia em etapas, explicar conceitos ou revisar um plano. Para avançarmos, tente incluir o objetivo, o contexto e o resultado que espera.\n\n*Você está usando o modo demonstração do Nexa AI. Nenhum modelo de IA externo está conectado.*`;
  }
  const AI_ENDPOINT = String(window.NEXA_AI_CONFIG?.endpoint || '').trim();
  function syncProviderStatus() {
    const configured = Boolean(AI_ENDPOINT);
    const modeLabel = $('.mode-pill span');
    const modePill = $('.mode-pill');
    if (modeLabel) modeLabel.textContent = configured ? 'IA CONFIGURADA' : 'DEMO';
    if (modePill) {
      modePill.classList.toggle('ai-configured', configured);
      modePill.title = configured ? 'Endpoint de IA configurado; disponibilidade depende do servidor.' : 'Modo demonstração: respostas locais por regras.';
    }
    const connectionRow = $('.hud-system').find(row => row.textContent.includes('CONEXÃO IA'));
    if (connectionRow) {
      const detail = $('small', connectionRow);
      const indicator = $('.system-demo, .system-on', connectionRow);
      if (detail) detail.textContent = configured ? 'ENDPOINT CONFIGURADO' : 'MODO DEMONSTRAÇÃO';
      if (indicator) {
        indicator.classList.toggle('system-on', configured);
        indicator.classList.toggle('system-demo', !configured);
      }
    }
    const modelRow = $('.telemetry-reading').find(row => row.textContent.includes('MODELO'));
    if (modelRow) {
      const value = $('b', modelRow);
      if (value) value.textContent = configured ? 'GLM-4.7-FLASH' : 'DEMO';
    }
    const responseRow = $('.protocol-row').find(row => row.textContent.includes('RESPOSTAS'));
    if (responseRow) {
      const value = $('b', responseRow);
      if (value) value.textContent = configured ? 'MODELO IA' : 'DEMO';
    }
  }
  syncProviderStatus();
  function getLocalUtilityResponse(text) {
    const normalized = String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
    const asksDate = /\b(data|dia)\b/.test(normalized) && /\b(hoje|agora|atual|e hoje|de hoje)\b/.test(normalized);
    if (asksDate || /\b(que dia e hoje|qual a data|qual e a data|data de hoje)\b/.test(normalized)) {
      const today = new Date();
      const date = today.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
      return 'Hoje é ' + date + '.';
    }
    if (/\b(horas|que horas sao|horario atual|hora agora)\b/.test(normalized)) {
      return 'Agora são ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.';
    }
    return null;
  }
  const AI_PROVIDER = {
    mode: AI_ENDPOINT ? 'cloudflare-worker' : 'demo',
    async reply(messages) {
      const lastMessage = messages.at(-1).content;
      const localAnswer = getLocalUtilityResponse(lastMessage);
      if (localAnswer) return localAnswer;
      if (!AI_ENDPOINT) return getDemoResponse(lastMessage, messages);
      const response = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages.slice(-12) })
      });
      if (!response.ok) {
        if (response.status === 429) throw new Error('Limite gratuito temporário atingido. Tente novamente mais tarde.');
        if (response.status === 403) throw new Error('A origem deste site não está autorizada pelo servidor.');
        throw new Error('Não foi possível conectar à IA. Verifique se o servidor está publicado.');
      }
      const data = await response.json();
      if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('O servidor retornou uma resposta inválida.');
      return data.reply;
    }
  };
  async function sendMessage() {
    const text = els.input.value.trim(); if (!text || state.busy) return;
    if (!activeConversation()) createConversation();
    state.view = 'chat'; addMessage('user', text); els.input.value = ''; autoResize(); render();
    state.busy = true; els.send.disabled = true;
    const typing = document.createElement('article'); typing.className = 'message assistant'; typing.innerHTML = '<div class="message-avatar">✧</div><div class="message-body"><div class="message-meta"><strong>Nexa AI</strong><span>pensando</span></div><div class="typing"><i></i><i></i><i></i></div></div>'; els.messages.append(typing); els.messages.scrollTop = els.messages.scrollHeight;
    try {
      const reply = await Promise.race([
        AI_PROVIDER.reply(activeConversation().messages.map(({role,content}) => ({role,content}))),
        new Promise((_, reject) => window.setTimeout(() => reject(new Error('A resposta demorou mais que o esperado. Tente novamente.')), 12000))
      ]);
      typing.remove(); addMessage('assistant', reply); render();
    } catch (error) { typing.remove(); addMessage('assistant', `Não consegui concluir sua solicitação. ${error.message}\n\nVerifique sua conexão e tente novamente.`); render(); }
    finally { state.busy = false; els.send.disabled = false; els.input.focus(); }
  }
  function autoResize() { els.input.style.height = 'auto'; els.input.style.height = `${Math.min(els.input.scrollHeight,160)}px`; }
  async function copyText(text) { try { await navigator.clipboard.writeText(text); toast('Copiado para a área de transferência.'); } catch { toast('Não foi possível copiar automaticamente neste navegador.'); } }
  function downloadText(filename, text) { const blob = new Blob([text], {type:'text/plain;charset=utf-8'}); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url); }
  function exportConversation() { const conversation = activeConversation(); if (!conversation) return toast('Não há conversa para exportar.'); const text = `# ${conversation.title}\n\n` + conversation.messages.map(message => `## ${message.role === 'user' ? 'Você' : 'Nexa AI'}\n\n${message.content}`).join('\n\n---\n\n'); downloadText(`${conversation.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'conversa'}.md`, text); toast('Conversa exportada.'); }
  function openSidebar() { els.sidebar.classList.add('open'); els.scrim.classList.add('show'); }
  function closeSidebar() { els.sidebar.classList.remove('open'); els.scrim.classList.remove('show'); }
  function setTheme(theme) { state.theme = theme; document.body.classList.toggle('light', theme === 'light'); $('#themeSelect').value = theme; persist(); }

  $('#newChat').addEventListener('click', createConversation);
  $('#openSidebar').addEventListener('click', openSidebar); $('#closeSidebar').addEventListener('click', closeSidebar); els.scrim.addEventListener('click', closeSidebar);
  $('#searchToggle').addEventListener('click', () => { els.search.classList.toggle('hidden'); if (!els.search.classList.contains('hidden')) els.search.focus(); else { els.search.value = ''; renderHistory(); } });
  els.search.addEventListener('input', renderHistory);
  $$('.nav-item').forEach(button => button.addEventListener('click', () => { state.view = button.dataset.view; $$('.nav-item').forEach(item => item.classList.toggle('active', item === button)); render(); closeSidebar(); }));
  els.form.addEventListener('submit', event => { event.preventDefault(); sendMessage(); });
  els.input.addEventListener('input', autoResize);
  els.input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } });
  $('#clearButton').addEventListener('click', () => { els.input.value = ''; autoResize(); els.input.focus(); });
  $('#exportButton').addEventListener('click', exportConversation);
  $('#clearConversationButton').addEventListener('click', () => { const conversation = activeConversation(); if (!conversation || !confirm('Limpar todas as mensagens desta conversa?')) return; conversation.messages = []; conversation.title = 'Nova conversa'; conversation.updatedAt = now(); persist(); render(); toast('Conversa limpa.'); });
  $$('.prompt-card').forEach(button => button.addEventListener('click', () => { els.input.value = button.dataset.prompt; autoResize(); sendMessage(); }));
  $('#themeToggle').addEventListener('click', () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
  $('#settingsButton').addEventListener('click', () => els.dialog.showModal());
  $('#closeSettings').addEventListener('click', () => els.dialog.close());
  $('#themeSelect').addEventListener('change', event => setTheme(event.target.value));
  document.addEventListener('keydown', event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); createConversation(); } if (event.key === 'Escape') closeSidebar(); });
  // Exportação fica disponível no menu de biblioteca e também pelo atalho Ctrl/Cmd+E.
  document.addEventListener('keydown', event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'e') { event.preventDefault(); exportConversation(); } });

  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferredInstallPrompt = event; $('#installButton').classList.remove('hidden'); });
  $('#installButton').addEventListener('click', async () => { if (!deferredInstallPrompt) return toast('Use o menu do navegador para instalar o aplicativo.'); deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice; deferredInstallPrompt = null; $('#installButton').classList.add('hidden'); });
  window.addEventListener('appinstalled', () => toast('Nexa AI instalado com sucesso!'));
  window.addEventListener('offline', () => toast('Você está offline. O modo demonstração local continua disponível.'));
  window.addEventListener('online', () => toast('Conexão restaurada.'));
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').then(registration => { registration.addEventListener('updatefound', () => toast('Uma atualização do Nexa AI está disponível.')); }).catch(error => console.warn('Falha ao registrar Service Worker:', error)));
  }
  const localClock = $('#localClock');
  function updateLocalClock() {
    if (localClock) localClock.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  updateLocalClock();
  window.setInterval(updateLocalClock, 1000);
  loadState(); render();
  if (!state.conversations.length) { /* boas-vindas: nenhuma conversa é criada até a primeira mensagem */ }
})();