(function () {
  'use strict';

  /* ========================================================================
     1. BILINGUAL MINIMALIST COPY (APPLE-PROLIJO & POETIC)
     ======================================================================== */
  const I18N = {
    es: {
      sound_off: 'Sonido',
      sound_on: 'Balearic Live',
      scroll_cue: 'SCROLL TO EXPLORE',
      cap1_k: '01 · DESPERTAR',
      cap1_t: 'Abre los ojos al azul.',
      cap1_s: 'Un refugio privado en el corazón del Mediterráneo.',
      cap2_k: '02 · ADRENALINA & MAR',
      cap2_t: 'El ritmo lo marcas tú.',
      cap2_s: 'De la calma absoluta a la energía sobre aguas turquesas.',
      cap3_k: '03 · NUESTROS CATAMARANES',
      cap3_t: 'Tu isla privada navega contigo.',
      cap3_s: 'Kyra · Paula · Libertad VII · Our Moment.',
      cap4_k: '04 · SIN HORARIOS',
      cap4_t: 'Solo el murmullo del casco.',
      cap4_s: 'Espuma blanca, brisa cálida y pies sobre el mar.',
      cap5_k: '05 · VIDA A BORDO',
      cap5_t: 'Sol de mediodía en la red de proa.',
      cap5_s: 'Ibiza y Formentera vividas desde el agua.',
      cap6_k: '06 · LA INMERSIÓN',
      cap6_t: 'Cruza la superficie.',
      cap6_s: 'Cuando el ancla toca arena blanca, empieza otro mundo.',
      cap7_k: '07 · NATURALEZA VIVA',
      cap7_t: 'Encuentros que se quedan contigo.',
      cap7_s: 'Delfines, posidonia y aguas transparentes.',
      cap8_k: '08 · GOLDEN HOUR',
      cap8_t: 'Frente a la silueta de Es Vedrà.',
      cap8_s: 'El atardecer más magnético de las Baleares.',
      cap9_k: '09 · INGRAVIDEZ',
      cap9_t: 'Libertad absoluta.',
      cap9_s: 'Sumérgete en calas secretas inaccesibles por tierra.',
      fin_k: 'G&G CORSAIRS CHARTER · IBIZA & FORMENTERA',
      fin_t: 'Esto es solo el comienzo.',
      fin_s: 'Intro interactiva lista · Siguiente paso: Flota, Rutas & Reserva.',
      fin_replay: 'Volver a vivir la intro',
      fin_wa: 'Hablar por WhatsApp'
    },
    en: {
      sound_off: 'Sound',
      sound_on: 'Balearic Live',
      scroll_cue: 'SCROLL TO EXPLORE',
      cap1_k: '01 · AWAKENING',
      cap1_t: 'Open your eyes to the blue.',
      cap1_s: 'A private sanctuary in the heart of the Mediterranean.',
      cap2_k: '02 · MOTION & SEA',
      cap2_t: 'Set your own tempo.',
      cap2_s: 'From pure stillness to turquoise adrenaline.',
      cap3_k: '03 · THE CATAMARANS',
      cap3_t: 'Your private island sails with you.',
      cap3_s: 'Kyra · Paula · Libertad VII · Our Moment.',
      cap4_k: '04 · UNHURRIED',
      cap4_t: 'Only the whisper of the hull.',
      cap4_s: 'Seafoam, warm breeze, and the horizon ahead.',
      cap5_k: '05 · LIFE ABOARD',
      cap5_t: 'Midday warmth on the bow net.',
      cap5_s: 'Ibiza and Formentera experienced from the water.',
      cap6_k: '06 · THE DESCENT',
      cap6_t: 'Cross the waterline.',
      cap6_s: 'Once the anchor rests on white sand, another world begins.',
      cap7_k: '07 · WILD MEDITERRANEAN',
      cap7_t: 'Encounters that stay with you.',
      cap7_s: 'Dolphins, sunlit rays, and crystalline depth.',
      cap8_k: '08 · GOLDEN HOUR',
      cap8_t: 'Facing the monolith of Es Vedrà.',
      cap8_s: 'The most magnetic sunset in the Balearics.',
      cap9_k: '09 · WEIGHTLESS',
      cap9_t: 'Pure freedom.',
      cap9_s: 'Dive into secret coves unreachable by land.',
      fin_k: 'G&G CORSAIRS CHARTER · IBIZA & FORMENTERA',
      fin_t: 'This is only the beginning.',
      fin_s: 'Interactive intro ready · Next up: Fleet, Routes & Booking.',
      fin_replay: 'Replay Intro',
      fin_wa: 'WhatsApp Concierge'
    }
  };

  /* ========================================================================
     2. CHAPTER MARKERS FOR RIGHT SCRUBBER RAIL
     ======================================================================== */
  const CHAPTERS = [
    { p: 0.00, es: 'Inicio', en: 'Start' },
    { p: 0.13, es: 'El Ojo', en: 'The Eye' },
    { p: 0.22, es: 'Vórtice', en: 'Vortex' },
    { p: 0.31, es: 'Catamarán', en: 'Catamaran' },
    { p: 0.43, es: 'Proa & Mar', en: 'Bow & Wake' },
    { p: 0.53, es: 'A Bordo', en: 'Aboard' },
    { p: 0.63, es: 'Burbujas', en: 'Submerge' },
    { p: 0.73, es: 'Delfines', en: 'Dolphins' },
    { p: 0.83, es: 'Es Vedrà', en: 'Es Vedrà' },
    { p: 0.90, es: 'Snorkel', en: 'Snorkel' },
    { p: 0.98, es: 'Horizonte', en: 'Horizon' }
  ];

  /* ========================================================================
     3. CORE REFERENCES & MATH HELPERS
     ======================================================================== */
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (t) => t * t * (3 - 2 * t);
  const range = (v, min, max) => clamp01((v - min) / (max - min));

  let currentLang = 'en';
  const soundEngine = new window.BalearicSoundEngine();

  const introTrack = document.getElementById('introTrack');
  const cinemaStage = document.getElementById('cinemaStage');
  const landingCenter = document.getElementById('landingCenter');
  const cornerBrand = document.getElementById('cornerBrand');
  const chapterRail = document.getElementById('chapterRail');
  const finaleOverlay = document.getElementById('finaleOverlay');
  const waterlineFlash = document.getElementById('waterlineFlash');
  const cursorAura = document.getElementById('cursorAura');

  const layerLanding = document.getElementById('layerLanding');
  const layerEye = document.getElementById('layerEye');
  const layerJetski = document.getElementById('layerJetski');
  const layerCatAnchor = document.getElementById('layerCatAnchor');
  const layerCatSail = document.getElementById('layerCatSail');
  const layerFeet = document.getElementById('layerFeet');
  const layerSunbath = document.getElementById('layerSunbath');
  const layerBubbles = document.getElementById('layerBubbles');
  const layerDolphins = document.getElementById('layerDolphins');
  const layerEsVedra = document.getElementById('layerEsVedra');
  const layerSnorkel = document.getElementById('layerSnorkel');
  const layerFinale = document.getElementById('layerFinale');

  const capKicker = document.getElementById('capKicker');
  const capTitle = document.getElementById('capTitle');
  const capSub = document.getElementById('capSub');
  const storyCaption = document.getElementById('storyCaption');

  /* ========================================================================
     4. 36-FRAME EYE OPENING + LIVE IRIS JET-SKI VORTEX COMPOSITE CANVAS
     ======================================================================== */
  const eyeCanvas = document.getElementById('eyeCanvas');
  const eyeCtx = eyeCanvas.getContext('2d');
  const jetskiVideo = document.getElementById('jetskiSourceVideo');
  const EYE_FRAME_COUNT = 36;
  const eyeFrames = new Array(EYE_FRAME_COUNT);
  let lastEyeState = { cx: 0.532, cy: 0.43, r: 0.21 };

  for (let i = 0; i < EYE_FRAME_COUNT; i++) {
    const img = new Image();
    img.src = `assets/eye_seq/frame_${String(i).padStart(2, '0')}.jpg`;
    eyeFrames[i] = img;
  }

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    eyeCanvas.width = Math.floor(w * dpr);
    eyeCanvas.height = Math.floor(h * dpr);
    eyeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    causticsCanvas.width = Math.floor(w * dpr);
    causticsCanvas.height = Math.floor(h * dpr);
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawEyeComposite(openT, irisMix, zoomT) {
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    eyeCtx.clearRect(0, 0, cw, ch);

    const frameIdx = Math.min(EYE_FRAME_COUNT - 1, Math.max(0, Math.round(openT * (EYE_FRAME_COUNT - 1))));
    const img = eyeFrames[frameIdx] && eyeFrames[frameIdx].complete ? eyeFrames[frameIdx] : eyeFrames.find((f) => f && f.complete);
    if (!img) return;

    // Cover math so eye fills viewport cleanly
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const viewRatio = cw / ch;
    let dw, dh, dx, dy;
    if (viewRatio > imgRatio) {
      dw = cw;
      dh = cw / imgRatio;
      dx = 0;
      dy = (ch - dh) * 0.5;
    } else {
      dh = ch;
      dw = ch * imgRatio;
      dx = (cw - dw) * 0.5;
      dy = 0;
    }

    // Exact iris center in screen space (measured from frame_35.jpg)
    const cx = dx + dw * 0.532;
    const cy = dy + dh * 0.432;
    const irisR = dh * 0.195;
    lastEyeState = { cx: cx / cw, cy: cy / ch, r: irisR };

    // 1. Draw the eye opening frame
    eyeCtx.drawImage(img, dx, dy, dw, dh);

    // 2. Composite the circular turquoise jet-ski spiral INSIDE the iris!
    if (irisMix > 0.01 && jetskiVideo.readyState >= 2) {
      eyeCtx.save();

      // Eyelid aperture clip grows naturally as the eye opens
      const lidOpenHeight = Math.max(2, irisR * 1.95 * smoothstep(clamp01((openT - 0.15) / 0.72)));
      eyeCtx.beginPath();
      eyeCtx.ellipse(cx, cy, irisR * 0.96, Math.min(irisR * 0.96, lidOpenHeight * 0.56), 0, 0, Math.PI * 2);
      eyeCtx.clip();

      // Draw jet-ski video centered on the iris
      const vW = jetskiVideo.videoWidth || 1280;
      const vH = jetskiVideo.videoHeight || 720;
      const side = irisR * 2.35;
      const drawW = side * (vW / vH);
      const drawH = side;

      eyeCtx.globalAlpha = irisMix * 0.92;
      eyeCtx.globalCompositeOperation = 'screen';
      eyeCtx.drawImage(jetskiVideo, cx - drawW * 0.5, cy - drawH * 0.5, drawW, drawH);

      // Blend rich turquoise ring inside iris so spiral pops photorealistically
      eyeCtx.globalCompositeOperation = 'source-over';
      const ringGrad = eyeCtx.createRadialGradient(cx, cy, irisR * 0.18, cx, cy, irisR * 0.95);
      ringGrad.addColorStop(0, `rgba(10, 38, 48, ${0.18 * (1 - zoomT)})`);
      ringGrad.addColorStop(0.55, `rgba(28, 170, 178, ${0.14 * irisMix})`);
      ringGrad.addColorStop(1, 'rgba(4, 16, 23, 0.72)');
      eyeCtx.fillStyle = ringGrad;
      eyeCtx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR * 2);

      // Preserve crisp natural corneal window highlight upper-left
      const shine = eyeCtx.createRadialGradient(cx - irisR * 0.42, cy - irisR * 0.25, 2, cx - irisR * 0.38, cy - irisR * 0.22, irisR * 0.55);
      shine.addColorStop(0, 'rgba(255, 255, 255, 0.46)');
      shine.addColorStop(0.45, 'rgba(255, 255, 255, 0.10)');
      shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
      eyeCtx.fillStyle = shine;
      eyeCtx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR * 2);

      eyeCtx.restore();
    }

    // Transform origin pinned to iris center for the Brutal Z-Tunnel Plunge!
    layerEye.style.transformOrigin = `${(lastEyeState.cx * 100).toFixed(2)}% ${(lastEyeState.cy * 100).toFixed(2)}%`;
  }

  /* ========================================================================
     5. AMBIENT UNDERWATER PARTICLES & SUNLIGHT CAUSTICS CANVAS
     ======================================================================== */
  const causticsCanvas = document.getElementById('causticsCanvas');
  const cCtx = causticsCanvas.getContext('2d');
  const motes = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1 + Math.random() * 2.6,
    vy: 0.00025 + Math.random() * 0.0006,
    vx: (Math.random() - 0.5) * 0.0003,
    a: 0.15 + Math.random() * 0.45
  }));

  function renderUnderwaterMotes(alpha, scrollVel) {
    causticsCanvas.style.opacity = alpha.toFixed(3);
    if (alpha <= 0.02) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    cCtx.clearRect(0, 0, w, h);

    motes.forEach((m) => {
      m.y -= m.vy + scrollVel * 0.00004;
      m.x += m.vx;
      if (m.y < -0.05) m.y = 1.05;
      if (m.y > 1.05) m.y = -0.05;
      if (m.x < 0) m.x = 1;
      if (m.x > 1) m.x = 0;

      cCtx.beginPath();
      cCtx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      cCtx.fillStyle = `rgba(176, 240, 248, ${m.a * alpha})`;
      cCtx.fill();
    });
  }

  /* ========================================================================
     6. INTERACTIVE SCROLL + MOUSE CAMERA + VIDEO LIFECYCLE
     ======================================================================== */
  let smoothP = 0;
  let lastP = 0;
  let mouseX = 0, mouseY = 0;
  let smoothMX = 0, smoothMY = 0;
  const activeVideoSet = new WeakMap();

  function setLayerState(el, opacity, scale, extraTransform = '') {
    if (!el) return;
    el.style.opacity = opacity.toFixed(3);
    el.style.transform = `scale(${scale.toFixed(4)}) ${extraTransform}`.trim();

    const vid = el.querySelector('video');
    if (vid) {
      const shouldPlay = opacity > 0.03;
      const wasPlaying = activeVideoSet.get(vid);
      if (shouldPlay && !wasPlaying) {
        activeVideoSet.set(vid, true);
        vid.play().catch(() => {});
      } else if (!shouldPlay && wasPlaying) {
        activeVideoSet.set(vid, false);
        vid.pause();
      }
    }
  }

  function updateCaption(p) {
    const dict = I18N[currentLang];
    const beats = [
      { s: 0.085, e: 0.175, k: dict.cap1_k, t: dict.cap1_t, sub: dict.cap1_s },
      { s: 0.19,  e: 0.27,  k: dict.cap2_k, t: dict.cap2_t, sub: dict.cap2_s },
      { s: 0.285, e: 0.38,  k: dict.cap3_k, t: dict.cap3_t, sub: dict.cap3_s },
      { s: 0.395, e: 0.475, k: dict.cap4_k, t: dict.cap4_t, sub: dict.cap4_s },
      { s: 0.49,  e: 0.575, k: dict.cap5_k, t: dict.cap5_t, sub: dict.cap5_s },
      { s: 0.59,  e: 0.675, k: dict.cap6_k, t: dict.cap6_t, sub: dict.cap6_s },
      { s: 0.69,  e: 0.775, k: dict.cap7_k, t: dict.cap7_t, sub: dict.cap7_s },
      { s: 0.79,  e: 0.865, k: dict.cap8_k, t: dict.cap8_t, sub: dict.cap8_s },
      { s: 0.875, e: 0.935, k: dict.cap9_k, t: dict.cap9_t, sub: dict.cap9_s }
    ];

    let found = null;
    for (const b of beats) {
      if (p >= b.s && p <= b.e) {
        found = b;
        break;
      }
    }

    if (!found) {
      storyCaption.style.opacity = '0';
      return;
    }

    if (capKicker.textContent !== found.k) {
      capKicker.textContent = found.k;
      capTitle.textContent = found.t;
      capSub.textContent = found.sub;
    }

    const local = range(p, found.s, found.e);
    const fadeIn = smoothstep(range(local, 0.0, 0.22));
    const fadeOut = 1 - smoothstep(range(local, 0.76, 1.0));
    const alpha = Math.min(fadeIn, fadeOut);
    const y = lerp(18, -8, local);
    storyCaption.style.opacity = alpha.toFixed(3);
    storyCaption.style.transform = `translateX(-50%) translateY(${y.toFixed(1)}px)`;
  }

  function updateRail(p) {
    chapterRail.classList.toggle('visible', p > 0.04);
    cornerBrand.classList.toggle('visible', p > 0.06);

    const btns = chapterRail.querySelectorAll('.chapter-dot-btn');
    let activeIdx = 0;
    CHAPTERS.forEach((c, idx) => {
      if (p >= c.p - 0.03) activeIdx = idx;
    });
    btns.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIdx));
  }

  function tick() {
    const maxScroll = Math.max(1, introTrack.offsetHeight - window.innerHeight);
    const rawP = clamp01(window.scrollY / maxScroll);
    smoothP += (rawP - smoothP) * 0.11;
    const velocity = (smoothP - lastP) * 1000;
    lastP = smoothP;

    smoothMX += (mouseX - smoothMX) * 0.08;
    smoothMY += (mouseY - smoothMY) * 0.08;

    // Interactive 3D camera drift from cursor + slight velocity push
    const camRotY = smoothMX * 2.2;
    const camRotX = -smoothMY * 1.8;
    const camShiftX = -smoothMX * 14;
    const camShiftY = -smoothMY * 10;
    cinemaStage.style.transform = `translate3d(${camShiftX.toFixed(1)}px, ${camShiftY.toFixed(1)}px, 0) rotateX(${camRotX.toFixed(2)}deg) rotateY(${camRotY.toFixed(2)}deg)`;

    const p = smoothP;

    // --- BEAT 0: Blurred Catamaran Sailing + Centered Logo + Scroll to Explore ---
    const landFade = 1 - smoothstep(range(p, 0.02, 0.095));
    const landScale = lerp(1.0, 1.38, range(p, 0.0, 0.10));
    landingCenter.style.opacity = (1 - smoothstep(range(p, 0.01, 0.075))).toFixed(3);
    landingCenter.style.transform = `scale(${lerp(1, 0.86, range(p, 0, 0.08)).toFixed(3)})`;
    setLayerState(layerLanding, landFade, landScale);

    // --- BEAT 1 -> 2: Eye Opening + Live Jet-Ski Vortex inside Iris -> Brutal Z-Plunge ---
    const eyeFadeIn = smoothstep(range(p, 0.055, 0.10));
    const eyeOpenT = range(p, 0.08, 0.165);
    const irisMix = smoothstep(range(p, 0.115, 0.17));
    const eyePlunge = smoothstep(range(p, 0.17, 0.255));
    const eyeFadeOut = 1 - smoothstep(range(p, 0.225, 0.265));
    const eyeAlpha = eyeFadeIn * eyeFadeOut;
    const eyeScale = lerp(1.0, 9.5, Math.pow(eyePlunge, 1.35));

    layerEye.style.opacity = eyeAlpha.toFixed(3);
    layerEye.style.transform = `scale(${eyeScale.toFixed(3)})`;
    if (eyeAlpha > 0.01) {
      if (jetskiVideo.paused) jetskiVideo.play().catch(() => {});
      drawEyeComposite(eyeOpenT, irisMix, eyePlunge);
    }

    // --- BEAT 2B: Fullscreen Spinning Jet-Ski Turquoise Spiral ---
    const jetIn = smoothstep(range(p, 0.20, 0.245));
    const jetOut = 1 - smoothstep(range(p, 0.26, 0.295));
    const jetScale = lerp(1.35, 1.0, range(p, 0.20, 0.28)) * lerp(1.0, 1.4, range(p, 0.26, 0.295));
    setLayerState(layerJetski, jetIn * jetOut, jetScale);

    // --- BEAT 3: Catamaran Anchored Top-Down Zoom-In -> Catamaran Sailing ---
    const anchorIn = smoothstep(range(p, 0.265, 0.30));
    const anchorOut = 1 - smoothstep(range(p, 0.33, 0.365));
    const anchorScale = lerp(0.95, 1.65, range(p, 0.265, 0.365));
    setLayerState(layerCatAnchor, anchorIn * anchorOut, anchorScale);

    const sailIn = smoothstep(range(p, 0.33, 0.36));
    const sailOut = 1 - smoothstep(range(p, 0.38, 0.415));
    const sailScale = lerp(1.12, 1.0, range(p, 0.33, 0.41));
    setLayerState(layerCatSail, sailIn * sailOut, sailScale);

    // --- BEAT 4: Passenger Feet Over Hull Wake ---
    const feetIn = smoothstep(range(p, 0.385, 0.415));
    const feetOut = 1 - smoothstep(range(p, 0.47, 0.505));
    const feetScale = lerp(1.1, 1.0, range(p, 0.385, 0.50));
    setLayerState(layerFeet, feetIn * feetOut, feetScale);

    // --- BEAT 5: Bow Sunbathing ---
    const sunIn = smoothstep(range(p, 0.475, 0.505));
    const sunOut = 1 - smoothstep(range(p, 0.565, 0.60));
    const sunScale = lerp(1.08, 1.0, range(p, 0.475, 0.60));
    setLayerState(layerSunbath, sunIn * sunOut, sunScale);

    // --- BEAT 6: Submerging into Underwater Bubbles + Waterline Flash ---
    const flashP = range(p, 0.565, 0.61);
    waterlineFlash.style.opacity = (Math.sin(flashP * Math.PI) * 0.72).toFixed(3);

    const bubIn = smoothstep(range(p, 0.575, 0.61));
    const bubOut = 1 - smoothstep(range(p, 0.665, 0.70));
    const bubScale = lerp(1.18, 1.0, range(p, 0.575, 0.70));
    setLayerState(layerBubbles, bubIn * bubOut, bubScale);

    // --- BEAT 7: Graceful Dolphins Alongside ---
    const dolIn = smoothstep(range(p, 0.67, 0.705));
    const dolOut = 1 - smoothstep(range(p, 0.77, 0.805));
    const dolScale = lerp(1.1, 1.0, range(p, 0.67, 0.80));
    setLayerState(layerDolphins, dolIn * dolOut, dolScale);

    // --- BEAT 8: Es Vedrà Aerial Golden Hour ---
    const vedraIn = smoothstep(range(p, 0.775, 0.81));
    const vedraOut = 1 - smoothstep(range(p, 0.86, 0.895));
    const vedraScale = lerp(1.12, 1.0, range(p, 0.775, 0.89));
    setLayerState(layerEsVedra, vedraIn * vedraOut, vedraScale);

    // --- BEAT 9: Woman Snorkeling in Sunlit Turquoise ---
    const snkIn = smoothstep(range(p, 0.865, 0.895));
    const snkOut = 1 - smoothstep(range(p, 0.925, 0.955));
    const snkScale = lerp(1.08, 1.0, range(p, 0.865, 0.955));
    setLayerState(layerSnorkel, snkIn * snkOut, snkScale);

    // --- BEAT 10: High Aerial Finale + Threshold Overlay ---
    const finIn = smoothstep(range(p, 0.928, 0.965));
    setLayerState(layerFinale, finIn, lerp(1.14, 1.0, range(p, 0.928, 1.0)));

    const finOverlayAlpha = smoothstep(range(p, 0.955, 0.992));
    finaleOverlay.style.opacity = finOverlayAlpha.toFixed(3);
    finaleOverlay.classList.toggle('active', finOverlayAlpha > 0.5);

    // Underwater particles & audio depth low-pass filter
    const underwaterDepth = Math.max(bubIn * bubOut, dolIn * dolOut * 0.95, snkIn * snkOut * 0.85);
    renderUnderwaterMotes(underwaterDepth, Math.abs(velocity));
    soundEngine.setSubmerged(underwaterDepth);

    updateCaption(p);
    updateRail(p);

    requestAnimationFrame(tick);
  }

  /* ========================================================================
     7. LANGUAGE, SOUND, CURSOR & CHAPTER DOTS INIT
     ======================================================================== */
  function applyLang(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    const dict = I18N[lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k] !== undefined) el.textContent = dict[k];
    });
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const active = btn.getAttribute('data-lang-btn') === lang;
      btn.style.fontWeight = active ? '700' : '400';
      btn.style.opacity = active ? '1' : '0.55';
    });
    updateSoundLabel();
    buildChapterRail();
  }

  function updateSoundLabel() {
    const lbl = soundEngine.isPlaying ? I18N[currentLang].sound_on : I18N[currentLang].sound_off;
    document.querySelectorAll('.sound-label').forEach((el) => { el.textContent = lbl; });
    document.querySelectorAll('.sound-toggle-btn').forEach((btn) => {
      btn.classList.toggle('sound-active', soundEngine.isPlaying);
    });
  }

  function buildChapterRail() {
    chapterRail.innerHTML = CHAPTERS.map((c, idx) => `
      <button class="chapter-dot-btn" type="button" data-jump-p="${c.p}" aria-label="${c[currentLang]}">
        <span class="chapter-dot-label">${c[currentLang]}</span>
        <span class="chapter-dot"></span>
      </button>
    `).join('');

    chapterRail.querySelectorAll('.chapter-dot-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetP = parseFloat(btn.getAttribute('data-jump-p'));
        const maxScroll = Math.max(1, introTrack.offsetHeight - window.innerHeight);
        window.scrollTo({ top: targetP * maxScroll, behavior: 'smooth' });
      });
    });
  }

  function init() {
    resizeCanvases();
    window.addEventListener('resize', resizeCanvases);

    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = (e.clientY / window.innerHeight) * 2 - 1;
      if (cursorAura) {
        cursorAura.style.left = `${e.clientX}px`;
        cursorAura.style.top = `${e.clientY}px`;
      }
    }, { passive: true });

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => applyLang(btn.getAttribute('data-lang-btn')));
    });

    document.querySelectorAll('.sound-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await soundEngine.toggle();
        updateSoundLabel();
      });
    });

    document.getElementById('replayBtn')?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    applyLang('en');
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
