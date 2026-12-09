/* Nexa AI — camada de voz experimental. Requer HTTPS, navegador compatível e permissão do microfone. */
(() => {
  'use strict';
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const startButton = document.querySelector('#voiceStart');
  const stopButton = document.querySelector('#voiceStop');
  const status = document.querySelector('#voiceStatus');
  const input = document.querySelector('#messageInput');
  const form = document.querySelector('#chatForm');
  if (!startButton || !stopButton || !status) return;

  let recognition = null;
  let listening = false;
  let restarting = false;
  let lastSpokenMessage = '';
  const activationPattern = /^ok\\s+artur(?:\\s*[,;:.-]\\s*|\\s+|$)/i;

  function setStatus(message, active = false) {
    status.textContent = message;
    status.dataset.state = active ? 'active' : 'idle';
    startButton.disabled = active;
    stopButton.disabled = !active;
  }

  function speak(message) {
    if (!('speechSynthesis' in window) || !message) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message.slice(0, 700));
    utterance.lang = 'pt-BR';
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }

  function stopListening() {
    listening = false;
    restarting = false;
    if (recognition) {
      recognition.onend = null;
      try { recognition.stop(); } catch (_) {}
      recognition = null;
    }
    setStatus('Escuta desligada. Toque em “Ativar escuta” para começar.');
  }

  function handleTranscript(transcript) {
    const phrase = transcript.trim();
    if (!phrase) return;
    const match = phrase.match(activationPattern);
    if (!match) {
      setStatus('Aguardando ativação. Comece com: ok Artur.');
      speak('Aguardando ativação. Por favor, comece com: ok Artur.');
      return;
    }
    const command = phrase.slice(match[0].length).trim();
    if (!command) {
      setStatus('Ativação reconhecida. Diga agora seu comando começando com ok Artur.');
      speak('Ativação reconhecida. Qual é o seu comando?');
      return;
    }
    if (/^(parar|encerrar|desligar escuta)$/i.test(command)) {
      stopListening();
      speak('Escuta encerrada.');
      return;
    }
    input.value = command;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    setStatus('Comando recebido. Processando no modo demonstração…', true);
    form.requestSubmit();
  }

  function startListening() {
    if (!SpeechRecognition) {
      setStatus('Este navegador não oferece reconhecimento de voz. Tente a versão mais recente do Chrome.');
      return;
    }
    if (!window.isSecureContext) {
      setStatus('O microfone exige uma conexão HTTPS ou localhost.');
      return;
    }
    if (listening) return;
    listening = true;
    recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setStatus('Escutando. Diga “ok Artur” antes do comando.', true);
    recognition.onresult = event => {
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) handleTranscript(event.results[i][0].transcript);
      }
    };
    recognition.onerror = event => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        stopListening();
        setStatus('Permissão do microfone negada. Autorize o microfone nas configurações do navegador.');
      } else if (event.error === 'audio-capture') {
        stopListening();
        setStatus('Nenhum microfone disponível neste dispositivo.');
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setStatus('Falha no reconhecimento de voz. Toque para tentar novamente.');
      }
    };
    recognition.onend = () => {
      if (!listening || restarting) return;
      restarting = true;
      window.setTimeout(() => {
        restarting = false;
        if (listening && recognition) {
          try { recognition.start(); }
          catch (_) { setStatus('Reconectando ao microfone…', true); }
        }
      }, 350);
    };
    try { recognition.start(); }
    catch (_) { stopListening(); setStatus('Não foi possível iniciar o microfone. Tente novamente.'); }
  }

  startButton.addEventListener('click', startListening);
  stopButton.addEventListener('click', stopListening);
  window.addEventListener('pagehide', stopListening);

  const observer = new MutationObserver(() => {
    const replies = document.querySelectorAll('.message.assistant .message-text');
    const latest = replies[replies.length - 1];
    if (!latest) return;
    const text = latest.innerText.trim();
    if (!text || text === lastSpokenMessage || latest.closest('.message')?.querySelector('.typing')) return;
    lastSpokenMessage = text;
    if (listening) {
      speak(text);
      setStatus('Resposta falada. Escutando o próximo comando “ok Artur”.', true);
    }
  });
  const messages = document.querySelector('#messages');
  if (messages) observer.observe(messages, { childList: true, subtree: true, characterData: true });
  setStatus('Escuta desligada. Toque em “Ativar escuta” para começar.');
})();