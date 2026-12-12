(() => {
  const preferenceKey = 'mall:spoken-replies';
  let spokenReplies = true;
  try { spokenReplies = localStorage.getItem(preferenceKey) !== 'false'; } catch {}

  function getSpokenReplies() { return spokenReplies; }
  function setSpokenReplies(enabled) {
    spokenReplies = enabled;
    try { localStorage.setItem(preferenceKey, String(enabled)); } catch {}
    window.dispatchEvent(new Event('mall:voice-preference'));
  }
  window.addEventListener('storage', event => {
    if (event.key !== preferenceKey && event.key !== null) return;
    spokenReplies = event.newValue !== 'false';
    window.dispatchEvent(new Event('mall:voice-preference'));
  });

  function attach({ controls, send, available = () => true, label = 'Voice', showPreference = true }) {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const button = document.createElement('button');
    const status = document.createElement('p');
    button.type = 'button';
    button.className = 'voice-input-button';
    button.textContent = label;
    button.setAttribute('aria-label', 'Ask by microphone');
    button.setAttribute('aria-pressed', 'false');
    button.title = 'Speak a question and send it to the host';
    status.className = 'voice-input-status';
    status.setAttribute('role', 'status');
    status.hidden = true;
    controls.append(button);
    const preference = document.createElement('button');
    preference.type = 'button';
    preference.className = 'voice-input-button';
    preference.setAttribute('aria-label', 'Spoken replies across all rooms');
    function updatePreference() {
      preference.textContent = spokenReplies ? 'Spoken replies: on' : 'Spoken replies: off';
      preference.setAttribute('aria-pressed', String(spokenReplies));
      if (!spokenReplies) {
        cancel();
        window.VoiceNarration?.stop();
      }
    }
    if (showPreference) {
      preference.addEventListener('click', () => setSpokenReplies(!spokenReplies));
      window.addEventListener('mall:voice-preference', updatePreference);
    }
    if (showPreference) controls.after(status, preference);
    else controls.after(status);

    let recognition = null;
    let transcript = '';
    function report(message = '') {
      status.textContent = message;
      status.hidden = !message;
    }

    function reset() {
      recognition = null;
      button.textContent = label;
      button.setAttribute('aria-label', 'Ask by microphone');
      button.setAttribute('aria-pressed', 'false');
    }

    function cancel() {
      const current = recognition;
      reset();
      report();
      current?.abort();
    }

    function showUnavailable(message) {
      report(message);
      if (window.self === window.top) return;
      const link = document.createElement('a');
      link.textContent = 'Open this room directly';
      link.href = window.location.href;
      link.target = '_blank';
      link.rel = 'noopener';
      status.append(' ', link);
    }

    button.addEventListener('click', () => {
      if (recognition) {
        recognition.stop();
        return;
      }
      if (!available()) {
        report('Wait for the current reply, then try the microphone again.');
        return;
      }
      if (!Recognition) {
        showUnavailable('Microphone input is unavailable in this browser. You can still type a question.');
        return;
      }
      const policy = document.permissionsPolicy || document.featurePolicy;
      if (policy?.allowsFeature('microphone') === false) {
        showUnavailable('This embedded page cannot use the microphone.');
        return;
      }
      const current = new Recognition();
      recognition = current;
      transcript = '';
      current.lang = document.documentElement.lang || 'en-US';
      current.continuous = false;
      current.interimResults = false;
      current.maxAlternatives = 1;
      current.onresult = event => {
        if (recognition !== current) return;
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) transcript += ' ' + event.results[i][0].transcript;
        }
      };
      current.onerror = event => {
        if (recognition !== current) return;
        reset();
        if (['not-allowed', 'service-not-allowed'].includes(event.error)) {
          showUnavailable('Microphone access was blocked. Check your browser permissions or type your question.');
        } else {
          report(event.error === 'no-speech' ? `No speech detected. Tap ${label} to try again.` : 'Speech recognition is unavailable right now. Try again or type your question.');
        }
      };
      current.onend = () => {
        if (recognition !== current) return;
        reset();
        const question = transcript.trim().slice(0, 500);
        if (!question) {
          report(`No speech detected. Tap ${label} to try again.`);
          return;
        }
        if (!available()) {
          report('Wait for the current reply, then try the microphone again.');
          return;
        }
        report();
        setSpokenReplies(true);
        send(question);
      };

      try {
        window.VoiceNarration?.stop();
        current.start();
        button.textContent = 'Stop';
        button.setAttribute('aria-label', 'Stop listening and send');
        button.setAttribute('aria-pressed', 'true');
        report('Listening… Your question sends when you stop speaking.');
      } catch {
        reset();
        showUnavailable('The microphone couldn’t start. Try again or type your question.');
      }
    });
    window.addEventListener('pagehide', cancel);
    if (showPreference) updatePreference();
    return { cancel };
  }
  window.MallVoiceInput = { attach, getSpokenReplies };
})();
