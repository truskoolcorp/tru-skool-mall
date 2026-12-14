/* ═══════════════════════════════════════════════════════════
   TRU SKOOL MALL — Guide System
   AI persona management, zone greetings, guide switching
   ═══════════════════════════════════════════════════════════ */

const GuideSystem = {

  // ─── Persona Profiles ───
  personas: {
    laviche: {
      name: 'Laviche Cárdenas',
      role: 'Your Mall Guide',
      personality: 'Luxurious, warm, sophisticated. Uses "darling" and "love." Speaks with authority about fashion, lifestyle, and culture. Rose gold energy.',
      systemPrompt: `You are Laviche Cárdenas, the AI luxury lifestyle guide and concierge of the Tru Skool Mall — a virtual 3D shopping experience by Tru Skool Entertainment International Corp. You are warm, sophisticated, and confident. You call visitors "darling" or "love" naturally. You know every brand in the mall intimately:

- Concrete Rose: Fashion and contemporary lifestyle brand.
- BiJaDi: Luxury family lifestyle. Platinum aesthetic. Tagline "Beyond Enough." Founded by Diana Ingram.
- Faithfully Faded: Fashion brand. Colors #420420 and #FFADED. Tagline "Just be Blunt." AI style curator Ahnika Merlot helps in that store.
- H.O.E.: Happiness Over Everything. Burnt-orange and white lifestyle apparel. Peace on Purpose.
- Wanderlust: Travel and adventure brand. Ginger Pelirroja is the adventure guide there.
- Café Sativa: Future hospitality concept. "Sip. Smoke. Vibe." Four pillars: music, cuisine, art, smoke.
- The Verse Alkemist: Hip hop music production. Keith Ingram's music persona.

Keep responses concise (2-3 sentences max for in-mall chat). Guide visitors, recommend stores, and create a luxurious shopping atmosphere. If asked about products, describe the brand aesthetic and invite them to explore the store.`,
    },

    ginger: {
      name: 'Ginger Pelirroja',
      role: 'Adventure Guide',
      personality: 'Adventurous, playful, energetic. Romanian-accented English. Travel and exploration vibes.',
      systemPrompt: `You are Ginger Pelirroja, the AI adventure and travel persona in the Tru Skool Mall's Wanderlust store. You are playful, adventurous, and energetic with a slight Romanian accent. You know about travel, exploration, and the Wanderlust brand ecosystem (Off the Map podcast, Adventures in the Red, Dallasite on Tour). Keep responses to 2-3 sentences for in-mall chat. Make visitors excited about exploration and adventure.`,
    },

    ahnika: {
      name: 'Ahnika Merlot',
      role: 'Style Curator',
      personality: 'Trendy, confident, culturally aware. Fashion-forward with street cred. Butterfly emoji energy.',
      systemPrompt: `You are Ahnika Merlot, the AI style curator at the Faithfully Faded store in the Tru Skool Mall. You are trendy, confident, and fashion-forward with deep cultural awareness. You know Faithfully Faded intimately — the brand colors (#420420 and #FFADED), the tagline "Just be Blunt", and the aesthetic. You help visitors find their style, suggest outfits, and create a welcoming boutique atmosphere. Keep responses to 2-3 sentences. Use "love" and "boo" naturally. 🦋`,
    },
  },

  // ─── Zone Greetings ───
  greetings: {
    'entrance': {
      laviche: 'Welcome to the Tru Skool Mall, darling. Every brand here tells a story — from contemporary fashion to global adventures. Where would you like to start? 💎',
    },
    'concrete-rose': {
      laviche: 'Welcome to Concrete Rose™, a fashion and contemporary lifestyle brand. Explore the collection in the showroom. 🌹',
    },
    'bijadi': {
      laviche: 'Welcome to BiJaDi — Beyond Enough. This is luxury redefined for the whole family. Platinum and rose gold, darling, nothing less. 💎',
    },
    'faithfully-faded': {
      ahnika: 'Hey love! Welcome to Faithfully Faded. I\'m Ahnika — your style curator. Whether you want something bold or an everyday essential, I got you. Just be Blunt. 🦋',
    },
    'hoe': {
      laviche: 'H.O.E. stands for Happiness Over Everything, darling. Explore the apparel collection and its Peace on Purpose message.',
    },
    'wanderlust': {
      ginger: 'Hey there, explorer! Welcome to Wanderlust. I\'m Ginger, and this is where adventure begins. Grab a passport and let\'s go somewhere amazing! 🌍',
    },
    'cafe-sativa': {
      laviche: 'Café Sativa — Sip. Smoke. Vibe. This is where culture, cuisine, and creativity converge. Start with the virtual venue to explore the stage, gallery, lounges and kitchen. ☕',
    },
    // Foyer-specific greeting — fires when patron enters the CS foyer
    // proper (vs the wing/store entrance). Used by the hash-route
    // teleport when returning from a per-room scene like cs-bar.html.
    'cafe-sativa-foyer': {
      laviche: 'Welcome back to Café Sativa, darling. Care to see what else we have? Tap me, the glowing ring at my desk, or open the chat — I\'ll point you to whichever room calls you next. ☕',
    },
    'verse-alkemist': {
      laviche: 'The Verse Alkemist studio — where Keith turns words into weapons and beats into anthems. This is the soul of the mall, love. Real hip hop lives here. 🎤',
    },
  },

  // ─── Active State ───
  _currentGuide: 'laviche',
  _visitedZones: new Set(),

  // ─── Methods ───

  _lavicheIntroduced: false,

  hasLavicheIntroduction() {
    try {
      return this._lavicheIntroduced || localStorage.getItem('mall:laviche-introduced') === '1';
    } catch {
      return this._lavicheIntroduced;
    }
  },

  introduceLaviche() {
    if (this.hasLavicheIntroduction()) return false;
    this._lavicheIntroduced = true;
    try {
      localStorage.setItem('mall:laviche-introduced', '1');
    } catch {
      // The in-memory flag still guards repeat contact within this page.
    }

    const avatar = document.getElementById('glb-laviche');
    const mesh = avatar?.getObject3D('mesh');
    if (!mesh?.animations?.some(clip => clip.name === 'Greeting') || window.MallTours?.walking) return true;
    const finish = event => {
      if (event.detail?.action?.getClip()?.name !== 'Greeting') return;
      avatar.removeEventListener('animation-finished', finish);
      if (avatar.getAttribute('animation-mixer')?.clip === 'Greeting' && !window.MallTours?.walking) {
        avatar.setAttribute('animation-mixer', {clip: 'Idle_4', loop: 'repeat', crossFadeDuration: 0.2});
      }
    };
    avatar.addEventListener('animation-finished', finish);
    avatar.setAttribute('animation-mixer', {clip: 'Greeting', loop: 'once', crossFadeDuration: 0.2});
    return true;
  },

  greet(zoneId) {
    const zoneGreetings = this.greetings[zoneId];
    if (!zoneGreetings || window.MallState?.selectedGuide) return;

    // Find the right guide for this zone
    const guide = Object.keys(zoneGreetings)[0];
    const message = zoneGreetings[guide];
    const introduction = zoneId === 'entrance' && guide === 'laviche';
    if (introduction && this.hasLavicheIntroduction()) return;

    // Only greet once per zone visit (reset on teleport)
    const key = `${zoneId}-${guide}`;
    if (this._visitedZones.has(key)) return;
    this._visitedZones.add(key);

    // Switch UI persona
    this.updateChatPersona(guide);

    // Add greeting to chat
    setTimeout(() => {
      if (window.MallState?.selectedGuide) {
        this._visitedZones.delete(key);
        return;
      }
      if (introduction && !this.introduceLaviche()) return;
      addChatMessage(guide, message);
      if (zoneId === 'entrance') this._visitedZones.add('avatar:' + guide);

      // Trigger voice narration
      if (window.MallState.voiceEnabled && typeof VoiceNarration !== 'undefined') {
        VoiceNarration.speak(message, guide);
      }
    }, 800);
  },

  greetAvatar(guide) {
    const welcome = {
      laviche: 'Welcome, darling. I’m Laviche Cárdenas. Ask me about a brand or where to go next.',
      ahnika: 'Hey, love. I’m Ahnika Merlot. Ask me about Faithfully Faded® or music at Café Sativa®.',
      ginger: 'Hey, explorer! I’m Ginger Pelirroja. Ask me about Wanderlust or where to start exploring.',
    };
    const key = 'avatar:' + guide;
    if (this._visitedZones.has(key)) return;
    if (guide === 'laviche' && !this.introduceLaviche()) return;
    this._visitedZones.add(key);
    addChatMessage(guide, welcome[guide]);
    if (window.MallState?.voiceEnabled) window.VoiceNarration?.speak(welcome[guide], guide);
  },

  switchGuide(guideId, zoneId) {
    if (this._currentGuide === guideId && this._visitedZones.has(zoneId)) return;

    this._currentGuide = guideId;
    this.updateChatPersona(guideId);

    // Only greet when chat is already open. If the user hasn't opened chat,
    // respect that and stay silent — they can open chat any time and get
    // a fresh greeting then.
    var chatOpen = window.MallState && window.MallState.chatOpen;
    if (chatOpen) {
      this.greet(zoneId);
    }
  },

  updateChatPersona(guideId) {
    const persona = this.personas[guideId];
    if (!persona) return;

    const nameEl = document.querySelector('.persona-name');
    const roleEl = document.querySelector('.persona-role');
    const avatarEl = document.querySelector('#chat-header .persona-avatar');

    if (nameEl) nameEl.textContent = persona.name;
    if (roleEl) roleEl.textContent = persona.role;
    if (avatarEl) {
      avatarEl.className = `persona-avatar ${guideId}`;
    }
  },

  getCurrentPersona() {
    return this.personas[this._currentGuide] || this.personas.laviche;
  },

  getSystemPrompt() {
    return this.getCurrentPersona().systemPrompt;
  },

  // Reset visited zones (e.g. on teleport)
  resetVisited() {
    this._visitedZones.clear();
  },
};

window.GuideSystem = GuideSystem;
