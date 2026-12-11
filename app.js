(() => {
  'use strict';

  /* =========================================================
   * 1. Assets & Configuration (2x Retina WebP + Lossless M4A)
   * =======================================================*/
  const SPRITES = {
    yoga: 'assets/sprites/naiwa_yoga.webp',
    stand: 'assets/sprites/naiwa_stand.webp',
    taichi: 'assets/sprites/naiwa_taichi.webp',
    santaCos: 'assets/sprites/naiwa_santa_cos.webp',
    base: 'assets/sprites/naiwa_base.webp',
    stretch: 'assets/sprites/naiwa_stretch.webp',
    peace: 'assets/sprites/naiwa_peace.webp',
    niulai: [
      'assets/sprites/niulai_front.webp',
      'assets/sprites/niulai_side.webp',
      'assets/sprites/niulai_back.webp',
      'assets/sprites/niulai_side.webp', // flipped in JS
    ],
    daishu: [
      'assets/sprites/daishu_front.webp',
      'assets/sprites/daishu_side.webp',
      'assets/sprites/daishu_back.webp',
      'assets/sprites/daishu_side.webp', // flipped in JS
    ],
  };

  const MEDIA = {
    laugh: 'assets/media/laugh.m4a',
    niulai: 'assets/media/niulai.m4a',
    daishu: 'assets/media/daishu.m4a',
    bgm520: 'assets/media/bgm_520am.m4a',
    bgmYuai: 'assets/media/bgm_yuai.m4a',
    bgmThanos: 'assets/media/bgm_thanos.m4a',
    bgmYemen: 'assets/media/bgm_yemen.m4a',
  };

  // Priority-ordered audio prefetch: tiny hot SFX first (129KB), then BGMs smallest-to-largest (1.1MB)
  const HOT_SFX_KEYS = ['laugh', 'niulai', 'daishu'];
  const BGM_KEYS = ['bgmYemen', 'bgm520', 'bgmThanos', 'bgmYuai'];
  const ALL_AUDIO_KEYS = [...HOT_SFX_KEYS, ...BGM_KEYS];

  const FORTUNES = [
    '圣诞签：明年一定不熬夜（奶蛙听完已经捧腹大笑了）',
    '圣诞签：牛来保佑你，明年稳如老牛，遇事不慌！',
    '圣诞签：你的胆子真是肥嘟嘟的，年底大胆许愿！',
    '圣诞签：功德 +999，发量 +10086，钱包肥嘟嘟！',
    '圣诞签：圣诞老人卡烟囱里了，今天由奶蛙叠罗汉代班。',
    '圣诞签：收到这棵树的人，2027 精神状态遥遥领先！',
    '圣诞签：别卷了，像树底那只奶蛙一样偶尔趴平摆烂吧。',
    '圣诞签：灭霸的爸爸是灭建国，灭霸全家福祝你家和万事兴！',
  ];

  const DANMAKU_POOL = [
    '奶蛙：哈哈哈哈哈哈哈哈 😂',
    '妈————妈————牛来！！',
    '你的胆子真是肥嘟嘟的 🦘',
    '树顶瑜伽奶蛙：我当时害怕极了',
    '灭霸的爸爸是灭建国，灭霸的妈妈灭桂芬！',
    '灭霸的哥哥灭火器，灭霸的舅舅灭蚊拍！',
    '这棵树的精神状态很稳定（才怪）',
    '牛来：别笑了，圣诞节要严肃一点 🐮',
    '圣诞快乐！功德 +1 +1 +1',
  ];

  // Build a lush 360-degree 3D conical layout so swiping left/right rotates a full volumetric tree!
  const TREE_LAYOUT = (() => {
    const items = [];
    // Tier 0: Apex Yoga Star (central axis)
    items.push({ x: 50, y: 11.0, baseY: 11.0, w: 12.6, type: 'yoga', flip: false, rot: 0, z: 32, tier: 0, isApex: true, rX: 0, rY: 0, angle0: 0 });

    const ringSpecs = [
      { tier: 1, y: 21.5, rX: 9.5,  rY: 1.5, w: 14.5, count: 4, types: ['stand', 'peace', 'stretch', 'taichi'], offset: 0.35 },
      { tier: 2, y: 31.6, rX: 15.8, rY: 2.2, w: 15.8, count: 5, types: ['stretch', 'stand', 'peace', 'taichi', 'stand'], offset: 0.1 },
      { tier: 3, y: 42.4, rX: 22.0, rY: 2.8, w: 16.4, count: 6, types: ['taichi', 'peace', 'stand', 'stretch', 'peace', 'stand'], offset: 0.45 },
      { tier: 4, y: 53.8, rX: 28.2, rY: 3.4, w: 17.2, count: 7, types: ['stretch', 'stand', 'peace', 'taichi', 'stand', 'peace', 'stretch'], offset: 0.2 },
      { tier: 5, y: 66.0, rX: 34.0, rY: 4.0, w: 18.0, count: 8, types: ['taichi', 'stand', 'peace', 'stand', 'peace', 'taichi', 'stretch', 'stand'], offset: 0.0 },
    ];

    ringSpecs.forEach((ring) => {
      for (let i = 0; i < ring.count; i++) {
        const angle0 = (i / ring.count) * Math.PI * 2 + ring.offset;
        const type = ring.types[i % ring.types.length];
        items.push({
          x: 50 + Math.sin(angle0) * ring.rX,
          y: ring.y + Math.cos(angle0) * ring.rY,
          baseY: ring.y,
          w: ring.w,
          type,
          flip: i % 2 === 1,
          rot: (i % 2 === 0 ? -1 : 1) * (3 + (ring.tier % 3) * 1.5),
          z: 15,
          tier: ring.tier,
          rX: ring.rX,
          rY: ring.rY,
          angle0,
        });
      }
    });

    // Tier 6: Iconic V-Split Tree Trunk Base (central axis, holds up the entire rotating crown!)
    items.push({ x: 50, y: 80.5, baseY: 80.5, w: 25.5, type: 'base', flip: false, rot: 0, z: 22, tier: 6, isBase: true, rX: 0, rY: 0, angle0: 0 });
    return items;
  })();

  /* =========================================================
   * 2. State, Cached Layout Geometry & DOM References
   * =======================================================*/
  const state = {
    rate: 1.0,
    disco: false,
    collapsed: false,
    physicsSleeping: true,
    rebuildEpoch: 0,
    niulaiActive: false,
    allLaughActive: false,
    bgmPlaying: false,
    giftBgmHandle: null,
    runawayCount: 0,
    nodes: [],
    // Unified playback-rate targets (AudioBufferSourceNode or HTMLMediaElement)
    activeRateTargets: new Set(),
    danmakuTimer: null,
    thanosLyricTimer: null,
    treeYaw: 0,
    lastRenderedYaw: NaN,
    treeYawVel: 0,
    draggingTree: false,
    justDraggedTree: false,
    orbitDirty: true,
  };

  // Cached container bounds updated ONLY on resize (zero per-frame getBoundingClientRect)
  const layoutCache = {
    vw: window.innerWidth,
    vh: window.innerHeight,
    treeW: 500,
    treeH: 600,
    treeLeft: 0,
    treeTop: 0,
  };

  const dom = {
    bgCanvas: document.getElementById('bgCanvas'),
    ribbonCanvas: document.getElementById('ribbonCanvas'),
    treeContainer: document.getElementById('treeContainer'),
    treeNodes: document.getElementById('treeNodes'),
    danmakuLayer: document.getElementById('danmakuLayer'),
    flyLayer: document.getElementById('flyLayer'),
    niulaiOverlay: document.getElementById('niulaiOverlay'),
    niulaiSprite: document.getElementById('niulaiSprite'),
    niulaiText: document.getElementById('niulaiText'),
    daishuPopup: document.getElementById('daishuPopup'),
    daishuFortune: document.getElementById('daishuFortune'),
    thanosCard: document.getElementById('thanosCard'),
    closeThanosBtn: document.getElementById('closeThanosBtn'),
    danceCard: document.getElementById('danceCard'),
    closeDanceBtn: document.getElementById('closeDanceBtn'),
    danceVideo: document.getElementById('danceVideo'),
    bgmBtn: document.getElementById('bgmBtn'),
    giftBgmBtn: document.getElementById('giftBgmBtn'),
    runawayBtn: document.getElementById('runawayBtn'),
    rebuildPill: document.getElementById('rebuildPill'),
    djDisc: document.getElementById('djDisc'),
    discCenterBtn: document.getElementById('discCenterBtn'),
    discModeBadge: document.getElementById('discModeBadge'),
    djTonearm: document.getElementById('djTonearm'),
    ledArc: document.getElementById('ledArc'),
    speedVal: document.getElementById('speedVal'),
    discoStatus: document.getElementById('discoStatus'),
  };

  /* =========================================================
   * 3. Unified Web Audio Engine (Smooth Hardware Scratch + Zero-Latency)
   *    - All 7 clips (1.23MB total) decode into Web Audio AudioBuffers
   *    - DJ speed changes use playbackRate.setTargetAtTime() (120fps silky smooth on iOS!)
   *    - Background staged prefetch: sprites/hot-SFX first, then BGMs smallest->largest
   * =======================================================*/
  let sharedAudioCtx = null;
  const rawAudioBuffers = new Map();     // src -> ArrayBuffer
  const decodedAudioBuffers = new Map(); // src -> AudioBuffer
  const audioDecodePromises = new Map(); // src -> Promise<AudioBuffer | null>

  // iOS 17+ native AudioSession API: force Web Audio API onto media Playback channel (ignores hardware silent switch!)
  try {
    if ('audioSession' in navigator) {
      navigator.audioSession.type = 'playback';
    }
  } catch (_) {}

  // Tiny 44-byte silent WAV Data URI to switch iOS <=16 / WeChat WKWebView AVAudioSession to Playback on first gesture
  const SILENT_WAV_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
  let iosSessionUnlocked = false;
  function unlockIosPlaybackSession() {
    if (iosSessionUnlocked) return;
    iosSessionUnlocked = true;
    try {
      if ('audioSession' in navigator) {
        navigator.audioSession.type = 'playback';
      }
    } catch (_) {}
    try {
      const a = new Audio(SILENT_WAV_URI);
      a.setAttribute('playsinline', '');
      a.volume = 0.01;
      const p = a.play();
      if (p && p.catch) p.catch(() => { iosSessionUnlocked = false; });
    } catch (_) {
      iosSessionUnlocked = false;
    }
  }

  function getAudioCtx() {
    if (!sharedAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        sharedAudioCtx = new AC();
        sharedAudioCtx.addEventListener('statechange', () => {
          if (sharedAudioCtx.state === 'running' && state.bgmPlaying && !musicBoxLoopRunning) {
            startMusicBoxLoop();
          }
        });
      }
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  function decodeAudioSrc(src) {
    if (decodedAudioBuffers.has(src)) return Promise.resolve(decodedAudioBuffers.get(src));
    if (audioDecodePromises.has(src)) return audioDecodePromises.get(src);

    const ctx = getAudioCtx();
    if (!ctx) return Promise.resolve(null);

    const p = (rawAudioBuffers.has(src)
      ? Promise.resolve(rawAudioBuffers.get(src).slice(0))
      : fetch(src).then((r) => r.arrayBuffer()).then((ab) => {
          rawAudioBuffers.set(src, ab);
          return ab.slice(0);
        })
    )
      .then((copy) => ctx.decodeAudioData(copy))
      .then((audioBuf) => {
        decodedAudioBuffers.set(src, audioBuf);
        return audioBuf;
      })
      .catch(() => null);

    audioDecodePromises.set(src, p);
    return p;
  }

  // Stage 1: Prefetch hot SFX (129KB) + popup sprites (~250KB) right after first paint
  // Stage 2: Sequentially prefetch 4 BGMs (smallest -> largest) so gift box plays instantaneously
  function prefetchAllAssets() {
    const warmImages = () => {
      const popupImgs = [
        SPRITES.santaCos,
        SPRITES.niulai[0], SPRITES.niulai[1], SPRITES.niulai[2],
        SPRITES.daishu[0], SPRITES.daishu[1], SPRITES.daishu[2],
        'assets/sprites/daishu_closeup.webp',
        'assets/sprites/thanos_family.webp?v=2',
        'assets/sprites/dance_poster.webp',
      ];
      popupImgs.forEach((url) => {
        const im = new Image();
        im.decoding = 'async';
        im.src = url;
      });
    };

    const fetchRaw = (src) => {
      if (rawAudioBuffers.has(src)) return Promise.resolve();
      return fetch(src)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => {
          if (!ab) return;
          rawAudioBuffers.set(src, ab);
          if (sharedAudioCtx && sharedAudioCtx.state === 'running') {
            decodeAudioSrc(src);
          }
        })
        .catch(() => {});
    };

    const runStages = () => {
      warmImages();
      // Stage 1: Hot SFX in parallel (tiny: 18KB, 44KB, 67KB)
      Promise.all(HOT_SFX_KEYS.map((k) => fetchRaw(MEDIA[k]))).then(() => {
        // Stage 2: BGMs sequentially smallest->largest so we never saturate mobile bandwidth
        let chain = Promise.resolve();
        BGM_KEYS.forEach((k) => {
          chain = chain.then(() => fetchRaw(MEDIA[k]));
        });
        // Stage 3: Warm tiny 477KB dance video into HTTP cache so opening it never shows a black box
        chain.then(() => {
          fetch('assets/media/dance_shanshenbu.mp4?v=2').catch(() => {});
        });
      });
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(runStages, { timeout: 1200 });
    } else {
      setTimeout(runStages, 250);
    }
  }

  // Continuously listen on all valid user gestures until AudioContext is genuinely running
  let audioDecodeStarted = false;
  const UNLOCK_EVENTS = ['touchstart', 'pointerdown', 'click', 'touchend', 'keydown'];

  function detachUnlockListeners() {
    UNLOCK_EVENTS.forEach((ev) => {
      window.removeEventListener(ev, unlockAudioOnGesture, { capture: true });
    });
  }

  function unlockAudioOnGesture(e) {
    // 1. Force iOS / WeChat WKWebView into Playback AudioSession (bypasses hardware silent switch!)
    unlockIosPlaybackSession();

    const ctx = getAudioCtx();
    if (!ctx) return;

    if (!audioDecodeStarted) {
      audioDecodeStarted = true;
      HOT_SFX_KEYS.forEach((k) => decodeAudioSrc(MEDIA[k]));
      // Also decode any BGMs already fetched in background
      BGM_KEYS.forEach((k) => {
        if (rawAudioBuffers.has(MEDIA[k])) decodeAudioSrc(MEDIA[k]);
      });
    }

    const clickedBgmToggle = e && e.target && e.target.closest && e.target.closest('#bgmBtn');
    const tryStart = () => {
      if (ctx.state === 'running') {
        if (iosSessionUnlocked) detachUnlockListeners();
        if (!clickedBgmToggle && state.bgmPlaying && !musicBoxLoopRunning) {
          startMusicBoxLoop();
        }
      }
    };

    if (ctx.state === 'running') {
      tryStart();
    } else {
      ctx.resume().then(tryStart).catch(() => {});
    }
  }

  UNLOCK_EVENTS.forEach((ev) => {
    window.addEventListener(ev, unlockAudioOnGesture, { capture: true, passive: true });
  });

  // Zero-click autoplay support inside WeChat built-in browser
  document.addEventListener('WeixinJSBridgeReady', () => {
    const ctx = getAudioCtx();
    if (!ctx) return;
    ctx.resume().then(() => {
      if (state.bgmPlaying && !musicBoxLoopRunning) {
        startMusicBoxLoop();
      }
    }).catch(() => {});
  }, false);

  // Reusable singleton <audio> ONLY as instant fallback before AudioBuffer finishes decoding
  const bgmAudioEl = new Audio();
  bgmAudioEl.preload = 'none';
  let bgmElCleanup = null;

  function makeThrottledMediaRateTarget(mediaEl) {
    let lastApplied = mediaEl.playbackRate || 1.0;
    let lastTs = 0;
    let pendingTimer = null;
    const apply = (r) => {
      lastApplied = r;
      lastTs = performance.now();
      try { mediaEl.playbackRate = r; } catch (_) {}
    };
    return {
      setRate(r) {
        const now = performance.now();
        if (now - lastTs >= 55 && Math.abs(r - lastApplied) >= 0.025) {
          clearTimeout(pendingTimer);
          apply(r);
        } else {
          clearTimeout(pendingTimer);
          pendingTimer = setTimeout(() => apply(state.rate), 60);
        }
      },
      dispose() {
        clearTimeout(pendingTimer);
      },
    };
  }

  function playWebAudioClip(src, { start = 0, end = null, rate = state.rate, volume = 1.0, onEnded = null } = {}) {
    const ctx = getAudioCtx();
    const buf = decodedAudioBuffers.get(src);

    // Fast & silky-smooth path: Web Audio BufferSource with hardware playbackRate smoothing
    if (ctx && buf) {
      const source = ctx.createBufferSource();
      source.buffer = buf;
      source.playbackRate.setValueAtTime(rate, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(Math.min(1, Math.max(0, volume)), ctx.currentTime);

      source.connect(gain);
      gain.connect(ctx.destination);

      const rateTarget = {
        setRate(r) {
          try {
            // 15ms hardware exponential smoothing -> 120fps silky vinyl scratch on iOS & desktop!
            source.playbackRate.setTargetAtTime(r, ctx.currentTime, 0.015);
          } catch (_) {
            try { source.playbackRate.value = r; } catch (__) {}
          }
        },
        dispose() {},
      };
      state.activeRateTargets.add(rateTarget);

      let stopped = false;
      const cleanup = () => {
        if (stopped) return;
        stopped = true;
        state.activeRateTargets.delete(rateTarget);
        try { source.stop(); } catch (_) {}
        try { source.disconnect(); gain.disconnect(); } catch (_) {}
        if (onEnded) onEnded();
      };

      source.onended = cleanup;
      const offset = Math.max(0, Math.min(start, buf.duration));
      if (end !== null && end > offset) {
        source.start(0, offset, Math.min(end - offset, buf.duration - offset));
      } else {
        source.start(0, offset);
      }
      return { stop: cleanup };
    }

    // Trigger background decode so next play (and DJ scratch) is 100% Web Audio
    if (ctx) decodeAudioSrc(src);
    return null;
  }

  function playHtmlAudio(audio, { src = null, start = 0, end = null, rate = state.rate, volume = 1.0, onEnded = null, isSingleton = false } = {}) {
    if (isSingleton && bgmElCleanup) {
      bgmElCleanup();
      bgmElCleanup = null;
    }

    if (src && audio.src !== new URL(src, window.location.href).href) {
      audio.src = src;
    }
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.playbackRate = rate;
    audio.preservesPitch = false;

    const rateTarget = makeThrottledMediaRateTarget(audio);
    state.activeRateTargets.add(rateTarget);

    let stopped = false;
    const onTimeUpdate = () => {
      if (end !== null && audio.currentTime >= end) cleanup();
    };
    const onEndedEv = () => cleanup();

    const onSeekReady = () => {
      if (stopped) return;
      if (start > 0) {
        try { audio.currentTime = start; } catch (_) {}
      }
      audio.playbackRate = state.rate;
      audio.preservesPitch = false;
    };

    const cleanup = () => {
      if (stopped) return;
      stopped = true;
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEndedEv);
      audio.removeEventListener('loadedmetadata', onSeekReady);
      rateTarget.dispose();
      state.activeRateTargets.delete(rateTarget);
      if (isSingleton && bgmElCleanup === cleanup) bgmElCleanup = null;
      if (onEnded) onEnded();
    };

    if (isSingleton) bgmElCleanup = cleanup;

    if (end !== null) {
      audio.addEventListener('timeupdate', onTimeUpdate);
    }
    audio.addEventListener('ended', onEndedEv, { once: true });

    // CRITICAL for iOS Safari / WeChat WKWebView:
    // Call audio.play() SYNCHRONOUSLY inside the user gesture; never defer first play() to loadedmetadata!
    if (audio.readyState >= 1) {
      try { audio.currentTime = start > 0 ? start : 0; } catch (_) {}
    } else if (start > 0) {
      audio.addEventListener('loadedmetadata', onSeekReady, { once: true });
    }
    audio.playbackRate = state.rate;
    audio.preservesPitch = false;
    const p = audio.play();
    if (p && p.catch) p.catch(() => {});

    return { audio, stop: cleanup };
  }

  function playClip(src, opts = {}) {
    // Prefer Web Audio BufferSource for ALL clips (SFX + BGMs) for <1ms start & silky smooth DJ scratch!
    const waHandle = playWebAudioClip(src, opts);
    if (waHandle) return waHandle;

    const isHotSfx = (src === MEDIA.laugh || src === MEDIA.niulai || src === MEDIA.daishu);
    if (isHotSfx) {
      return playHtmlAudio(new Audio(src), { ...opts, isSingleton: false });
    }
    return playHtmlAudio(bgmAudioEl, { ...opts, src, isSingleton: true });
  }

  // Gentle Web Audio API Music Box 《Jingle Bells》
  let bgmInterval = null;
  let musicBoxLoopRunning = false;
  let musicBoxNoteIdx = 0;
  const JINGLE_NOTES = [
    [659.25, 1], [659.25, 1], [659.25, 2],
    [659.25, 1], [659.25, 1], [659.25, 2],
    [659.25, 1], [783.99, 1], [523.25, 1.5], [587.33, 0.5], [659.25, 4],
    [698.46, 1], [698.46, 1], [698.46, 1.5], [698.46, 0.5],
    [698.46, 1], [659.25, 1], [659.25, 1], [659.25, 0.5], [659.25, 0.5],
    [659.25, 1], [587.33, 1], [587.33, 1], [659.25, 1], [587.33, 2], [783.99, 2],
  ];

  function startMusicBoxLoop() {
    if (!state.bgmPlaying || musicBoxLoopRunning) return;
    const ctx = getAudioCtx();
    if (!ctx || ctx.state !== 'running') return;
    musicBoxLoopRunning = true;

    const step = () => {
      if (!state.bgmPlaying) {
        musicBoxLoopRunning = false;
        return;
      }
      const [freq, beats] = JINGLE_NOTES[musicBoxNoteIdx % JINGLE_NOTES.length];
      musicBoxNoteIdx++;
      playMusicBoxTone(freq, (beats * 0.28) / state.rate);
      bgmInterval = setTimeout(step, (beats * 310) / state.rate);
    };
    step();
  }

  function enableDefaultBgm() {
    state.bgmPlaying = true;
    dom.bgmBtn.textContent = '🎵 八音盒: 开';
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'running') {
      startMusicBoxLoop();
    } else {
      ctx.resume().then(() => {
        if (state.bgmPlaying && !musicBoxLoopRunning) {
          startMusicBoxLoop();
        }
      }).catch(() => {});
    }
  }

  function toggleBgm() {
    if (state.bgmPlaying) {
      state.bgmPlaying = false;
      musicBoxLoopRunning = false;
      clearTimeout(bgmInterval);
      dom.bgmBtn.textContent = '🎵 八音盒: 关';
      return;
    }
    const ctx = getAudioCtx();
    stopGiftBgm();
    state.bgmPlaying = true;
    dom.bgmBtn.textContent = '🎵 八音盒: 开';
    if (ctx && ctx.state === 'running') {
      startMusicBoxLoop();
    } else if (ctx) {
      ctx.resume().then(() => {
        if (state.bgmPlaying && !musicBoxLoopRunning) {
          startMusicBoxLoop();
        }
      }).catch(() => {});
    }
  }

  function playMusicBoxTone(freq, dur) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = state.disco ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(state.disco ? 0.05 : 0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.38);
  }

  /* =========================================================
   * 4. Build the Stacked Naiwa Tree (GPU-Composited Hierarchy)
   * =======================================================*/
  function buildTree() {
    const frag = document.createDocumentFragment();
    dom.treeNodes.innerHTML = '';
    state.nodes = [];

    TREE_LAYOUT.forEach((cfg, idx) => {
      const el = document.createElement('div');
      el.className = 'naiwa-node idle' + (cfg.flip ? ' flipped' : '') + (cfg.isApex ? ' apex-node' : '');
      el.style.width = `${cfg.w}%`;
      el.style.zIndex = cfg.z;
      el.style.setProperty('--base-rot', `${cfg.rot}deg`);
      el.style.setProperty('--idle-dur', `${(2.8 + (idx % 5) * 0.45).toFixed(2)}s`);
      el.style.setProperty('--idle-delay', `${(-idx * 0.27).toFixed(2)}s`);

      const body = document.createElement('div');
      body.className = 'naiwa-body';

      const img = document.createElement('img');
      img.src = SPRITES[cfg.type];
      img.alt = '奶蛙';
      img.draggable = false;
      img.decoding = 'async';
      body.appendChild(img);
      el.appendChild(body);

      const node = {
        idx,
        cfg,
        el,
        body,
        img,
        origSrc: SPRITES[cfg.type],
        laughTimer: null,
        resetTimer: null,
        popInterval: null,
        lastZ: cfg.z,
        lastBright: '',
        // Physics properties for Kick Collapse
        px: 0, py: 0, vx: 0, vy: 0, rot: 0, vrot: 0,
      };

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.justDraggedTree) return;
        if (state.collapsed) {
          node.vy = -12 - Math.random() * 6;
          node.vx = (Math.random() - 0.5) * 14;
          node.vrot = (Math.random() - 0.5) * 18;
          state.physicsSleeping = false;
          triggerSingleLaugh(node, true);
          return;
        }
        triggerSingleLaugh(node, true);
      });

      frag.appendChild(el);
      state.nodes.push(node);
    });

    dom.treeNodes.appendChild(frag);
  }

  /* =========================================================
   * 5. Signature Move: Belly Laugh -> Snap to Santa Cosplay!
   * =======================================================*/
  function spawnLaughPop(x, y, text) {
    const pop = document.createElement('div');
    pop.className = 'laugh-pop';
    pop.textContent = text || ['哈哈哈哈！', '鹅鹅鹅！', '😂', '捧腹！', '噗哈哈！'][Math.floor(Math.random() * 5)];
    pop.style.left = `${x}px`;
    pop.style.top = `${y}px`;
    pop.style.fontSize = `${18 + Math.random() * 14}px`;
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 980);
  }

  function clearNodeTimers(node) {
    clearTimeout(node.laughTimer);
    clearTimeout(node.resetTimer);
    clearInterval(node.popInterval);
    node.laughTimer = null;
    node.resetTimer = null;
    node.popInterval = null;
  }

  function triggerSingleLaugh(node, playSound = true, customRate = null) {
    const rate = customRate || Math.max(0.5, Math.min(2.0, state.rate + (Math.random() - 0.5) * 0.14));
    clearNodeTimers(node);

    // Phase 1: Belly Laugh!
    node.el.classList.remove('idle', 'taichi-pose', 'scared');
    node.el.classList.add('laughing');
    node.el.style.setProperty('--rate', rate);
    node.img.src = node.origSrc;

    const rect = node.el.getBoundingClientRect();
    spawnLaughPop(rect.left + rect.width / 2, rect.top + 10, '哈哈哈哈哈😂');

    // Laugh burst particles while laughing (tracked on node to prevent interval leak on rapid clicks)
    const laughDurMs = Math.round(5050 / rate);
    node.popInterval = setInterval(() => {
      if (!node.el.classList.contains('laughing')) {
        clearInterval(node.popInterval);
        node.popInterval = null;
        return;
      }
      const r = node.el.getBoundingClientRect();
      spawnLaughPop(
        r.left + r.width * (0.2 + Math.random() * 0.6),
        r.top + r.height * 0.2,
        ['哈哈！', '哈哈哈', '😂', '噗哈哈'][Math.floor(Math.random() * 4)]
      );
    }, Math.max(420, 780 / rate));

    if (playSound) {
      playClip(MEDIA.laugh, { start: 0, end: 8.8, rate, volume: 0.9 });
    }

    // Phase 2: SNAP into Santa Cosplay pose right when laugh ends!
    node.laughTimer = setTimeout(() => {
      clearInterval(node.popInterval);
      node.popInterval = null;
      node.el.classList.remove('laughing');
      node.el.classList.add('taichi-pose');
      node.img.src = SPRITES.santaCos;

      // Relax back to original pose after holding the freeze
      node.resetTimer = setTimeout(() => {
        node.el.classList.remove('taichi-pose');
        if (!state.collapsed) node.el.classList.add('idle');
        node.img.src = node.origSrc;
      }, Math.round(3600 / rate));
    }, laughDurMs);
  }

  /* =========================================================
   * 6. Full-Tree Contagious Laugh -> All Santa Cosplay!
   * =======================================================*/
  function triggerAllTreeLaugh() {
    if (state.collapsed) rebuildTree();
    if (state.allLaughActive) return;
    state.allLaughActive = true;

    const rate = state.rate;
    const laughPhaseMs = Math.round(5050 / rate);

    playClip(MEDIA.laugh, { start: 0, end: 9.2, rate, volume: 1.0 });
    setTimeout(() => {
      playClip(MEDIA.laugh, { start: 0.1, end: 4.9, rate: Math.min(2.0, rate * 1.12), volume: 0.5 });
    }, Math.round(320 / rate));
    setTimeout(() => {
      playClip(MEDIA.laugh, { start: 0.2, end: 4.8, rate: Math.max(0.5, rate * 0.88), volume: 0.5 });
    }, Math.round(680 / rate));

    spawnDanmaku('⚠️ 警告：奶蛙传染性捧腹大笑已引爆！！');

    state.nodes.forEach((node) => {
      clearNodeTimers(node);
      const delay = node.cfg.tier * Math.round(180 / rate);
      setTimeout(() => {
        if (state.collapsed) return;
        node.el.classList.remove('idle', 'taichi-pose', 'scared');
        node.el.classList.add('laughing');
        node.el.style.setProperty('--rate', rate);
        if (Math.random() < 0.45) {
          const cx = layoutCache.treeLeft + (node.cfg.x / 100) * layoutCache.treeW;
          const cy = layoutCache.treeTop + (node.cfg.y / 100) * layoutCache.treeH - 20;
          spawnLaughPop(cx, cy, '哈哈哈😂');
        }
      }, delay);
    });

    setTimeout(() => {
      document.body.classList.add('screen-shake');
      setTimeout(() => document.body.classList.remove('screen-shake'), 480);

      state.nodes.forEach((node) => {
        node.el.classList.remove('laughing');
        node.el.classList.add('taichi-pose');
        node.img.src = SPRITES.santaCos;
      });

      setTimeout(() => {
        state.nodes.forEach((node) => {
          node.el.classList.remove('taichi-pose');
          if (!state.collapsed) node.el.classList.add('idle');
          node.img.src = node.origSrc;
        });
        state.allLaughActive = false;
      }, Math.round(3900 / rate));
    }, laughPhaseMs);
  }

  /* =========================================================
   * 7. Summon Niulai ("妈————妈————牛来！")
   * =======================================================*/
  function triggerNiulai() {
    if (state.niulaiActive) return;
    state.niulaiActive = true;

    const rate = state.rate;
    playClip(MEDIA.niulai, { start: 0, rate, volume: 1.0 });

    state.nodes.forEach((n) => {
      n.el.classList.remove('idle', 'laughing', 'taichi-pose');
      n.el.classList.add('scared');
    });

    dom.niulaiOverlay.classList.remove('hidden', 'impact');
    dom.niulaiText.textContent = '妈——妈————';
    dom.niulaiSprite.style.transform = 'scale(0.12)';

    let frame = 0;
    const startTime = performance.now();
    const approachMs = Math.round(4400 / rate);

    const spinTimer = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const t = Math.min(1, elapsed / approachMs);
      const scale = 0.14 + Math.pow(t, 2.2) * 0.86;
      const idx = frame % 4;
      dom.niulaiSprite.src = SPRITES.niulai[idx];
      const flipX = idx === 3 ? -1 : 1;
      dom.niulaiSprite.style.transform = `scale(${scale * flipX}, ${scale})`;
      frame++;
    }, Math.max(70, Math.round(130 / rate)));

    setTimeout(() => {
      clearInterval(spinTimer);
      dom.niulaiSprite.src = SPRITES.niulai[0];
      dom.niulaiSprite.style.transform = 'scale(1.18)';
      dom.niulaiText.textContent = '牛 来 ！';
      dom.niulaiOverlay.classList.add('impact');

      document.body.classList.add('screen-shake');
      setTimeout(() => document.body.classList.remove('screen-shake'), 520);
      spawnDanmaku('🐮 牛来了！都别笑了，圣诞节要严肃一点！');

      setTimeout(() => {
        dom.niulaiOverlay.classList.add('hidden');
        dom.niulaiOverlay.classList.remove('impact');
        state.nodes.forEach((n) => {
          n.el.classList.remove('scared');
          if (!state.collapsed) n.el.classList.add('idle');
        });
        state.niulaiActive = false;
      }, Math.round(2300 / rate));
    }, approachMs);
  }

  /* =========================================================
   * 8. Daishu Reindeer Flock & Peek-a-boo Popup
   * =======================================================*/
  let daishuHideTimer = null;
  const activeFlyers = [];

  function showDaishuPopup(customText = null) {
    playClip(MEDIA.daishu, { start: 0, rate: state.rate, volume: 1.0 });
    dom.daishuFortune.textContent = customText || FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    dom.daishuPopup.classList.remove('hidden');
    dom.daishuPopup.style.animation = 'none';
    void dom.daishuPopup.offsetWidth;
    dom.daishuPopup.style.animation = '';

    clearTimeout(daishuHideTimer);
    daishuHideTimer = setTimeout(() => {
      dom.daishuPopup.classList.add('hidden');
    }, 3600);
  }

  function launchDaishuFlock() {
    playClip(MEDIA.daishu, { start: 0, rate: state.rate, volume: 1.0 });
    spawnDanmaku('🦘 圣诞麋鹿请假了，胆子肥嘟嘟袋鼠顶班起飞！');

    const now = performance.now();
    const count = 7;
    for (let i = 0; i < count; i++) {
      const img = document.createElement('img');
      img.className = 'flying-daishu';
      img.src = SPRITES.daishu[0];
      img.decoding = 'async';
      const topPct = 8 + Math.random() * 68;
      const scale = 0.65 + Math.random() * 0.65;
      const dir = i % 2 === 0 ? 1 : -1;
      img.style.top = `${topPct}vh`;
      dom.flyLayer.appendChild(img);

      activeFlyers.push({
        img,
        dir,
        scale,
        phase: i,
        startX: dir === 1 ? -140 : layoutCache.vw + 140,
        endX: dir === 1 ? layoutCache.vw + 160 : -160,
        dur: (2800 + Math.random() * 1800) / state.rate,
        startTime: now + i * 160,
        lastFrame: -1,
      });
    }
  }

  function stepFlyers(now) {
    for (let i = activeFlyers.length - 1; i >= 0; i--) {
      const f = activeFlyers[i];
      const elapsed = now - f.startTime;
      if (elapsed < 0) continue;
      const t = elapsed / f.dur;
      if (t >= 1) {
        f.img.remove();
        activeFlyers.splice(i, 1);
        continue;
      }
      const frame = Math.floor(elapsed / 150) % 4;
      if (frame !== f.lastFrame) {
        f.lastFrame = frame;
        f.img.src = SPRITES.daishu[frame];
      }
      const flip = (frame === 3 ? -1 : 1) * f.dir;
      const x = f.startX + (f.endX - f.startX) * t;
      const yBob = Math.sin(t * Math.PI * 5 + f.phase) * 28;
      f.img.style.transform = `translate3d(${x.toFixed(1)}px, ${yBob.toFixed(1)}px, 0) scale(${(f.scale * flip).toFixed(3)}, ${f.scale.toFixed(3)})`;
    }
  }

  /* =========================================================
   * 9. Kick Tree Physics Collapse & Rebuild (dt-normalized + Auto-Sleep)
   * =======================================================*/
  function toggleKickTree() {
    if (!state.collapsed) {
      collapseTree();
    } else {
      rebuildTree();
    }
  }

  function collapseTree() {
    state.rebuildEpoch++;
    state.collapsed = true;
    state.physicsSleeping = false;
    dom.rebuildPill.classList.remove('hidden');
    document.body.classList.add('screen-shake');
    setTimeout(() => document.body.classList.remove('screen-shake'), 480);

    showDaishuPopup('连圣诞树都敢踹，你的胆子真是肥嘟嘟的！！');
    spawnDanmaku('💥 奶蛙圣诞树倒了快给扶起来！！');

    state.nodes.forEach((n) => {
      clearNodeTimers(n);
      n.el.style.transition = '';
      n.el.classList.remove('idle', 'laughing', 'taichi-pose', 'scared');
      n.px = (n.cfg.x / 100) * layoutCache.treeW;
      n.py = (n.cfg.y / 100) * layoutCache.treeH;
      const spread = (n.cfg.x - 50) * 0.25;
      n.vx = spread + (Math.random() - 0.5) * 14;
      n.vy = -6 - Math.random() * 11;
      n.rot = n.cfg.rot;
      n.vrot = (Math.random() - 0.5) * 16;
    });
  }

  function stepPhysics(dt) {
    if (!state.collapsed || state.physicsSleeping) return;

    const step = Math.min(2.2, dt * 60); // 60Hz-normalized step for consistent 60/120/144Hz feel
    const leftBound = -layoutCache.treeLeft + 40;
    const rightBound = layoutCache.vw - layoutCache.treeLeft - 40;
    const bottomBound = layoutCache.vh - layoutCache.treeTop - 110;

    let anyMoving = false;
    for (let i = 0; i < state.nodes.length; i++) {
      const n = state.nodes[i];
      n.vy += 0.62 * step;
      n.px += n.vx * step;
      n.py += n.vy * step;
      n.rot += n.vrot * step;

      if (n.py >= bottomBound) {
        n.py = bottomBound;
        if (Math.abs(n.vy) > 1.2) {
          n.vy *= -0.52;
        } else {
          n.vy = 0;
        }
        const dampX = Math.pow(0.86, step);
        const dampR = Math.pow(0.82, step);
        n.vx *= dampX;
        n.vrot *= dampR;
        if (Math.abs(n.vx) < 0.08) n.vx = 0;
        if (Math.abs(n.vrot) < 0.08) n.vrot = 0;
      }

      if (n.px < leftBound) {
        n.px = leftBound;
        n.vx *= -0.65;
      } else if (n.px > rightBound) {
        n.px = rightBound;
        n.vx *= -0.65;
      }

      if (n.vx !== 0 || n.vy !== 0 || n.vrot !== 0 || n.py < bottomBound - 0.5) {
        anyMoving = true;
      }

      n.el.style.transform = `translate3d(${n.px.toFixed(1)}px, ${n.py.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${n.rot.toFixed(1)}deg)`;
    }

    if (!anyMoving) {
      state.physicsSleeping = true;
    }
  }

  function rebuildTree() {
    const epoch = ++state.rebuildEpoch;
    state.collapsed = false;
    state.physicsSleeping = true;
    dom.rebuildPill.classList.add('hidden');
    spawnDanmaku('✨ 合体奶蛙圣诞树！奶蛙们嗖嗖嗖飞回岗位！');

    state.nodes.forEach((n) => {
      n.el.style.transition = 'transform 0.65s cubic-bezier(0.2, 1.35, 0.4, 1)';
      n.img.src = n.origSrc;
    });

    // Force immediate GPU transform target update to current 3D orbital coordinates
    updateTreeOrbitNodes(true);

    setTimeout(() => {
      if (state.rebuildEpoch !== epoch || state.collapsed) return;
      state.nodes.forEach((n) => {
        n.el.style.transition = '';
        n.el.classList.add('idle');
      });
    }, 680);
  }

  /* =========================================================
   * 10. Disco Mode & Danmaku
   * =======================================================*/
  function spawnDanmaku(text) {
    const item = document.createElement('div');
    item.className = 'danmaku-item';
    item.textContent = text || DANMAKU_POOL[Math.floor(Math.random() * DANMAKU_POOL.length)];
    item.style.top = `${10 + Math.random() * 65}vh`;
    const dur = 6.5 + Math.random() * 4.5;
    item.style.animationDuration = `${dur}s`;
    if (state.disco) {
      item.style.color = ['#ff79c6', '#8be9fd', '#f1fa8c', '#50fa7b', '#ffb86c'][Math.floor(Math.random() * 5)];
    }
    dom.danmakuLayer.appendChild(item);
    setTimeout(() => item.remove(), dur * 1000 + 200);
  }

  function setDisco(on) {
    if (state.disco === on) return;
    state.disco = on;
    document.body.classList.toggle('disco-mode', state.disco);
    dom.discoStatus.textContent = state.disco ? '🕺 疯狂蹦迪' : '优雅高定';
    dom.discoStatus.classList.toggle('dj-status-on', state.disco);
    dom.discModeBadge.textContent = state.disco ? 'DISCO' : 'PLAY';

    if (state.disco) {
      spawnDanmaku('🕺 DJ大碟已点火！精神状态切换至：彻底疯狂！！');
      if (!state.bgmPlaying && !state.giftBgmHandle) toggleBgm();
      clearInterval(state.danmakuTimer);
      state.danmakuTimer = setInterval(() => spawnDanmaku(), 1500);
    } else {
      clearInterval(state.danmakuTimer);
    }
  }

  function toggleDisco() {
    setDisco(!state.disco);
  }

  /* =========================================================
   * 11. Zero-Allocation Canvas Renderer
   *     - Pre-baked offscreen glow sprite (0 createRadialGradient/frame)
   *     - Zero shadowBlur multi-stroke glowing spiral ribbon
   * =======================================================*/
  const bgCtx = dom.bgCanvas.getContext('2d');
  const ribCtx = dom.ribbonCanvas.getContext('2d');

  // Pre-bake 1 soft gold glow sprite (48x48) used for both dust particles and ribbon orbs
  const glowSprite = (() => {
    const c = document.createElement('canvas');
    c.width = 48;
    c.height = 48;
    const gctx = c.getContext('2d');
    const grad = gctx.createRadialGradient(24, 24, 0, 24, 24, 24);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, '#fff6cc');
    grad.addColorStop(0.58, 'rgba(245, 204, 102, 0.75)');
    grad.addColorStop(1, 'rgba(245, 204, 102, 0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 48, 48);
    return c;
  })();

  const particles = Array.from({ length: 95 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 2.6,
    vy: 0.00018 + Math.random() * 0.00045,
    vx: (Math.random() - 0.5) * 0.0002,
    alpha: 0.25 + Math.random() * 0.75,
    phase: Math.random() * Math.PI * 2,
    isFlake: Math.random() < 0.28,
  }));

  function handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    layoutCache.vw = window.innerWidth;
    layoutCache.vh = window.innerHeight;

    dom.bgCanvas.width = Math.round(layoutCache.vw * dpr);
    dom.bgCanvas.height = Math.round(layoutCache.vh * dpr);
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rect = dom.treeContainer.getBoundingClientRect();
    layoutCache.treeW = rect.width;
    layoutCache.treeH = rect.height;
    layoutCache.treeLeft = rect.left;
    layoutCache.treeTop = rect.top;

    dom.ribbonCanvas.width = Math.round(rect.width * dpr);
    dom.ribbonCanvas.height = Math.round(rect.height * dpr);
    ribCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Re-project GPU translate3d coordinates for new container pixel size
    if (!state.collapsed) {
      updateTreeOrbitNodes(true);
    }
  }
  window.addEventListener('resize', handleResize);

  function renderCanvases(now, dt) {
    const t = now * 0.001;
    const step = Math.min(2.2, dt * 60);
    const bw = layoutCache.vw;
    const bh = layoutCache.vh;
    const rw = layoutCache.treeW;
    const rh = layoutCache.treeH;
    const speedMult = (state.disco ? 2.4 : 1) * step;

    // 1. Background twinkling gold dust & falling gold flakes (0 gradient allocs)
    bgCtx.clearRect(0, 0, bw, bh);
    bgCtx.fillStyle = '#f8d775';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y += p.vy * speedMult;
      p.x += (p.vx + Math.sin(t + p.phase) * 0.00012) * step;
      if (p.y > 1.04) { p.y = -0.04; p.x = Math.random(); }
      if (p.x < -0.02) p.x = 1.02;
      if (p.x > 1.02) p.x = -0.02;

      const twinkle = 0.45 + 0.55 * Math.sin(t * 2.6 + p.phase);
      const px = p.x * bw;
      const py = p.y * bh;
      bgCtx.globalAlpha = p.alpha * twinkle;

      if (p.isFlake) {
        bgCtx.save();
        bgCtx.translate(px, py);
        bgCtx.rotate(t * 0.8 + p.phase);
        bgCtx.fillRect(-p.r * 1.4, -p.r * 0.6, p.r * 2.8, p.r * 1.2);
        bgCtx.restore();
      } else {
        const size = p.r * 4.8;
        bgCtx.drawImage(glowSprite, px - size * 0.5, py - size * 0.5, size, size);
      }
    }
    bgCtx.globalAlpha = 1;

    // 2. Foreground Glowing Spiral Ribbon (0 shadowBlur, 3-pass additive glow)
    ribCtx.clearRect(0, 0, rw, rh);
    if (!state.collapsed && rw > 0 && rh > 0) {
      ribCtx.save();
      ribCtx.globalCompositeOperation = 'lighter';
      ribCtx.lineCap = 'round';
      ribCtx.lineJoin = 'round';

      const turns = 3.2;
      const steps = 108;
      const phaseShift = -t * (state.disco ? 2.6 : 0.7) + state.treeYaw;

      // Build path once and stroke 3 additive layers (replaces expensive shadowBlur)
      ribCtx.beginPath();
      let started = false;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const angle = u * Math.PI * 2 * turns + phaseShift;
        const depth = Math.sin(angle);
        if (depth > -0.18) {
          const radiusX = rw * (0.04 + u * 0.40);
          const x = rw * 0.5 + Math.cos(angle) * radiusX;
          const y = rh * (0.10 + u * 0.60) + depth * 9;
          if (!started) {
            ribCtx.moveTo(x, y);
            started = true;
          } else {
            ribCtx.lineTo(x, y);
          }
        } else {
          started = false;
        }
      }

      ribCtx.strokeStyle = 'rgba(245, 198, 78, 0.11)';
      ribCtx.lineWidth = 18;
      ribCtx.stroke();

      ribCtx.strokeStyle = 'rgba(255, 218, 108, 0.28)';
      ribCtx.lineWidth = 8.5;
      ribCtx.stroke();

      ribCtx.strokeStyle = 'rgba(255, 248, 215, 0.85)';
      ribCtx.lineWidth = 2.8;
      ribCtx.stroke();

      // Moving golden sparkle orbs riding along the ribbon (using pre-baked glowSprite)
      for (let s = 0; s < 10; s++) {
        const u = (t * 0.14 + s * 0.1) % 1;
        const angle = u * Math.PI * 2 * turns + phaseShift;
        const depth = Math.sin(angle);
        if (depth > -0.15) {
          const radiusX = rw * (0.04 + u * 0.40);
          const x = rw * 0.5 + Math.cos(angle) * radiusX;
          const y = rh * (0.10 + u * 0.60) + depth * 9;
          ribCtx.drawImage(glowSprite, x - 11, y - 11, 22, 22);
        }
      }
      ribCtx.restore();
    }
  }

  /* =========================================================
   * 12. Playful Elusive BGM Close Button (Desktop 10 hovers / Mobile 5 taps)
   * =======================================================*/
  const bgmDodgeState = {
    giftHoverCount: 0,
    giftTapCount: 0,
  };

  function isTouchDevice() {
    return window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
  }

  function resetDodgyBtn(btn) {
    btn.classList.remove('dodging');
    btn.style.left = '';
    btn.style.top = '';
  }

  function teleportDodgyBtn(btn, hintText) {
    const rect = btn.getBoundingClientRect();
    const oldCx = rect.left + rect.width / 2;
    const oldCy = rect.top + rect.height / 2;

    const padX = 20;
    const minY = 66;
    const maxX = Math.max(padX, layoutCache.vw - rect.width - padX);
    const maxY = Math.max(minY, layoutCache.vh - 170);

    let nx = padX + Math.random() * (maxX - padX);
    let ny = minY + Math.random() * (maxY - minY);
    for (let attempt = 0; attempt < 12; attempt++) {
      const dist = Math.hypot(nx - rect.left, ny - rect.top);
      if (dist >= 110) break;
      nx = padX + Math.random() * (maxX - padX);
      ny = minY + Math.random() * (maxY - minY);
    }

    btn.classList.add('dodging');
    btn.style.left = `${Math.round(nx)}px`;
    btn.style.top = `${Math.round(ny)}px`;
    if (hintText) {
      spawnLaughPop(oldCx, oldCy, hintText);
    }
  }

  const THANOS_LYRICS = [
    '🟣 灭霸的爸爸是灭建国',
    '🟣 灭建国 灭大春',
    '🟣 灭霸的妈妈灭桂芬',
    '🟣 灭霸的爷爷灭国栋',
    '🟣 灭霸的堂哥灭狗剩',
    '🟣 灭霸的伯母灭秀兰',
    '🟣 灭霸的妹妹灭子涵',
    '🟣 灭霸的堂妹灭小春',
    '🟣 灭霸的堂弟灭狗蛋',
    '🟣 灭彩霞 灭莲花',
    '🟣 灭霸的奶奶灭翠花',
    '🟣 灭霸的表姐灭冬梅',
    '🟣 灭霸的外公灭富贵',
    '🟣 灭霸的表妹灭小丽',
    '🟣 灭霸的哥哥灭火器',
    '🟣 灭霸的舅舅灭蚊拍',
    '🟣 你们太过分了，我不跟你们玩了！',
  ];

  const YEMEN_LYRICS = [
    '💪 我是爷们',
    '爷们',
    '🔥 我是爷们！',
    '爷们！！',
    '我是爷们',
    '💪 爷们',
  ];

  const SHANSHENBU_LYRICS = [
    '🕺 闪身步！',
    '⚽ 浪子踢球！',
    '🐻 狗熊哆嗦毛！',
    '🥁 咚咚哐 咚咚哐 咚咚咚咚哐！',
  ];

  function stopThanosLyrics() {
    clearTimeout(state.thanosLyricTimer);
    state.thanosLyricTimer = null;
  }

  function startBgmLyrics(lines, baseIntervalMs = 1350) {
    stopThanosLyrics();
    let idx = 0;
    const fire = () => {
      if (!state.giftBgmHandle) {
        stopThanosLyrics();
        return;
      }
      spawnDanmaku(lines[idx % lines.length]);
      idx++;
      state.thanosLyricTimer = setTimeout(fire, Math.max(450, Math.round(baseIntervalMs / state.rate)));
    };
    fire();
  }

  let danceRateTarget = null;
  function stopDanceVideo() {
    if (!dom.danceVideo) return;
    dom.danceVideo.pause();
    if (danceRateTarget) {
      if (danceRateTarget.dispose) danceRateTarget.dispose();
      state.activeRateTargets.delete(danceRateTarget);
      danceRateTarget = null;
    }
    dom.danceCard.classList.add('hidden');
  }

  function stopGiftBgm() {
    stopThanosLyrics();
    stopDanceVideo();
    dom.thanosCard.classList.add('hidden');
    if (state.giftBgmHandle) {
      const h = state.giftBgmHandle;
      state.giftBgmHandle = null;
      h.stop();
    }
    bgmDodgeState.giftHoverCount = 0;
    bgmDodgeState.giftTapCount = 0;
    resetDodgyBtn(dom.giftBgmBtn);
    dom.giftBgmBtn.classList.add('hidden');
  }

  function playGiftBgm(src, title, danmakuText, { start = 0, end = null } = {}) {
    stopGiftBgm();
    if (state.bgmPlaying) {
      toggleBgm();
    }

    dom.giftBgmBtn.textContent = `🎶 关闭《${title}》`;
    dom.giftBgmBtn.classList.remove('hidden');
    spawnDanmaku(danmakuText);

    state.giftBgmHandle = playClip(src, {
      start,
      end,
      rate: state.rate,
      volume: 0.9,
      onEnded: () => {
        if (state.giftBgmHandle) stopGiftBgm();
      },
    });
  }

  function triggerThanosFamily() {
    // Must call playGiftBgm BEFORE revealing #thanosCard (stopGiftBgm hides it!)
    playGiftBgm(
      MEDIA.bgmThanos,
      '灭霸的爸爸是灭建国',
      '🟣 灭霸全家福给您拜早年：家和万事兴！',
      { start: 0.8, end: 34.0 }
    );
    dom.thanosCard.classList.remove('hidden');
    dom.thanosCard.style.animation = 'none';
    void dom.thanosCard.offsetWidth;
    dom.thanosCard.style.animation = '';
    startBgmLyrics(THANOS_LYRICS, 1350);
  }

  function triggerYemenBgm() {
    playGiftBgm(
      MEDIA.bgmYemen,
      '我是爷们',
      '💪 盲盒点歌：《我是爷们》已响起！'
    );
    startBgmLyrics(YEMEN_LYRICS, 900);
  }

  function triggerShanshenbuDance() {
    stopGiftBgm();
    if (state.bgmPlaying) toggleBgm();

    dom.danceCard.classList.remove('hidden');
    dom.danceCard.style.animation = 'none';
    void dom.danceCard.offsetWidth;
    dom.danceCard.style.animation = '';

    const vid = dom.danceVideo;
    vid.muted = false;
    vid.volume = 1.0;
    if (vid.readyState >= 1) {
      try { vid.currentTime = 0; } catch (_) {}
    }
    vid.playbackRate = state.rate;
    vid.preservesPitch = false;

    danceRateTarget = makeThrottledMediaRateTarget(vid);
    state.activeRateTargets.add(danceRateTarget);

    // Call play() synchronously inside user gesture (do NOT call vid.load() right before play() on iOS!)
    const p = vid.play();
    if (p && p.catch) p.catch(() => {});

    state.giftBgmHandle = {
      stop: () => stopDanceVideo(),
    };
    dom.giftBgmBtn.textContent = '🕺 关闭《闪身步三连》';
    dom.giftBgmBtn.classList.remove('hidden');
    startBgmLyrics(SHANSHENBU_LYRICS, 2200);
  }

  const GIFT_EVENTS = [
    { name: '😂 全树传染大笑', run: () => triggerAllTreeLaugh() },
    { name: '🐮 召唤牛来', run: () => triggerNiulai() },
    { name: '🦘 袋鼠麋鹿起飞', run: () => launchDaishuFlock() },
    { name: '💥 踹树一脚', run: () => toggleKickTree() },
    { name: '🎁 胆子肥嘟嘟礼盒', run: () => showDaishuPopup() },
    { name: '🎵 礼盒BGM《520AM》', run: () => playGiftBgm(MEDIA.bgm520, '520AM', '🎵 盲盒点歌：《520AM》已响起！转 DJ 大碟可实时鬼畜变速~') },
    { name: '🌧️ 礼盒BGM《雨爱》', run: () => playGiftBgm(MEDIA.bgmYuai, '雨爱', '🌧️ 盲盒点歌：《雨爱》已响起！圣诞雨夜氛围感拉满~') },
    { name: '🟣 灭霸全家福', run: () => triggerThanosFamily() },
    { name: '💪 礼盒BGM《我是爷们》', run: () => triggerYemenBgm() },
    { name: '🕺 闪身步+浪子踢球+狗熊哆嗦毛', run: () => triggerShanshenbuDance() },
  ];

  let giftBag = [];
  function drawRandomGiftEvent() {
    if (giftBag.length === 0) {
      giftBag = GIFT_EVENTS.slice();
      for (let i = giftBag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [giftBag[i], giftBag[j]] = [giftBag[j], giftBag[i]];
      }
    }
    return giftBag.pop();
  }

  /* =========================================================
   * 13. DJ Turntable (Zero pointermove Reflow, Continuous Float Rate)
   * =======================================================*/
  const djState = {
    discAngle: 0,
    currentDegPerSec: 16,
    dragging: false,
    cx: 0,
    cy: 0,
    lastPointerAngle: 0,
    dragAccumAbs: 0,
    scratchToggledThisDrag: false,
    lastMoveTime: 0,
  };

  function updateSpeed(newRate) {
    // Keep full continuous floating-point precision so small pointermove deltas never quantize/stick!
    state.rate = Math.max(0.5, Math.min(2.0, newRate));
    dom.speedVal.textContent = `${state.rate.toFixed(2)}x`;
    state.activeRateTargets.forEach((t) => t.setRate(state.rate));

    const norm = (state.rate - 0.5) / 1.5;
    const arcLen = 18 + norm * 279;
    dom.ledArc.style.strokeDasharray = `${arcLen.toFixed(1)} 396`;
  }

  function stepDjTurntable(dt) {
    if (!djState.dragging) {
      const targetDegPerSec = state.disco
        ? (170 * state.rate)
        : ((state.bgmPlaying || state.giftBgmHandle) ? 62 * state.rate : 18 * state.rate);
      djState.currentDegPerSec += (targetDegPerSec - djState.currentDegPerSec) * Math.min(1, dt * 4.5);
      djState.discAngle = (djState.discAngle + djState.currentDegPerSec * dt) % 360;
      dom.djDisc.style.transform = `rotate(${djState.discAngle.toFixed(2)}deg)`;
    }
  }

  function initDjTurntable() {
    updateSpeed(1.0);

    const getPointerPolarCached = (e) => {
      const dx = e.clientX - djState.cx;
      const dy = e.clientY - djState.cy;
      return {
        angle: Math.atan2(dy, dx) * (180 / Math.PI),
        dist: Math.hypot(dx, dy),
      };
    };

    dom.djDisc.addEventListener('pointerdown', (e) => {
      if (e.target.closest('#discCenterBtn')) return;
      const r = dom.djDisc.getBoundingClientRect();
      djState.cx = r.left + r.width / 2;
      djState.cy = r.top + r.height / 2;
      djState.dragging = true;
      djState.dragAccumAbs = 0;
      djState.scratchToggledThisDrag = false;
      djState.lastPointerAngle = getPointerPolarCached(e).angle;
      djState.lastMoveTime = performance.now();
      try { dom.djDisc.setPointerCapture(e.pointerId); } catch (_) {}
    });

    dom.djDisc.addEventListener('pointermove', (e) => {
      if (!djState.dragging) return;
      const { angle: curAngle, dist } = getPointerPolarCached(e);
      if (dist < 10) {
        djState.lastPointerAngle = curAngle;
        return;
      }

      let delta = curAngle - djState.lastPointerAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      djState.lastPointerAngle = curAngle;

      const now = performance.now();
      const moveDt = Math.max(0.008, (now - djState.lastMoveTime) / 1000);
      djState.lastMoveTime = now;

      const instVel = Math.max(-900, Math.min(900, delta / moveDt));
      djState.currentDegPerSec = djState.currentDegPerSec * 0.65 + instVel * 0.35;

      djState.discAngle = (djState.discAngle + delta) % 360;
      dom.djDisc.style.transform = `rotate(${djState.discAngle.toFixed(2)}deg)`;

      updateSpeed(state.rate + delta * 0.005);

      djState.dragAccumAbs += Math.abs(delta);
      if (!djState.scratchToggledThisDrag && djState.dragAccumAbs > 120) {
        djState.scratchToggledThisDrag = true;
        if (delta > 0 && !state.disco) {
          setDisco(true);
        } else if (delta < 0 && state.rate <= 0.7 && state.disco) {
          setDisco(false);
        } else if (!state.disco && state.rate >= 1.35) {
          setDisco(true);
        }
      }
    });

    const endDrag = (e) => {
      if (!djState.dragging) return;
      djState.dragging = false;
      try { dom.djDisc.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    dom.djDisc.addEventListener('pointerup', endDrag);
    dom.djDisc.addEventListener('pointercancel', endDrag);

    dom.djDisc.addEventListener('wheel', (e) => {
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.08 : -0.08;
      djState.currentDegPerSec += step > 0 ? 220 : -220;
      updateSpeed(state.rate + step);
      if (state.rate >= 1.5 && !state.disco) setDisco(true);
      if (state.rate <= 0.6 && state.disco) setDisco(false);
    }, { passive: false });

    dom.discCenterBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDisco();
    });
    dom.djTonearm.addEventListener('click', () => {
      toggleDisco();
    });
  }

  /* =========================================================
   * 14. 360-Degree 3D Conical Tree Rotation (Dirty-Flag + GPU translate3d)
   * =======================================================*/
  function updateTreeOrbitNodes(force = false) {
    if (state.collapsed) return;
    if (!force && !state.orbitDirty && Math.abs(state.treeYaw - state.lastRenderedYaw) < 1e-4) {
      return; // ZERO DOM writes when stationary!
    }
    state.lastRenderedYaw = state.treeYaw;
    state.orbitDirty = false;

    const tw = layoutCache.treeW;
    const th = layoutCache.treeH;

    for (let i = 0; i < state.nodes.length; i++) {
      const node = state.nodes[i];
      const c = node.cfg;
      if (c.rX === 0) {
        const px = (c.x / 100) * tw;
        const py = (c.y / 100) * th;
        node.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
        if (node.lastBright !== '1') {
          node.lastBright = '1';
          node.el.style.setProperty('--orbit-bright', '1');
        }
        continue;
      }

      const angle = c.angle0 + state.treeYaw;
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);
      const xPct = 50 + sinA * c.rX;
      const yPct = c.baseY + cosA * c.rY;
      const scale = 0.76 + (cosA + 1) * 0.17;
      const brightStr = (0.56 + (cosA + 1) * 0.25).toFixed(3);
      const zIdx = Math.round(6 + (cosA + 1) * 14);

      c.x = xPct;
      c.y = yPct;

      const px = (xPct / 100) * tw;
      const py = (yPct / 100) * th;
      node.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;

      if (zIdx !== node.lastZ) {
        node.lastZ = zIdx;
        node.el.style.zIndex = zIdx;
      }
      if (brightStr !== node.lastBright) {
        node.lastBright = brightStr;
        node.el.style.setProperty('--orbit-bright', brightStr);
      }
    }
  }

  function stepTreeOrbit(dt) {
    if (state.collapsed) return;
    if (!state.draggingTree) {
      const step = Math.min(2.2, dt * 60);
      if (Math.abs(state.treeYawVel) > 0.0002) {
        state.treeYaw += state.treeYawVel * step;
        state.treeYawVel *= Math.pow(0.94, step);
        state.orbitDirty = true;
      } else {
        state.treeYawVel = 0;
        if (state.disco) {
          state.treeYaw += 0.018 * state.rate * step;
          state.orbitDirty = true;
        }
      }
    }
    updateTreeOrbitNodes(false);
  }

  function initTreeOrbitRotation() {
    let lastX = 0;
    let totalDragPx = 0;

    // Never call setPointerCapture on #treeContainer (would swallow child .naiwa-node clicks!)
    dom.treeContainer.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.lux-gift') || state.collapsed) return;
      state.draggingTree = true;
      state.justDraggedTree = false;
      state.treeYawVel = 0;
      lastX = e.clientX;
      totalDragPx = 0;
      dom.treeContainer.classList.add('dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!state.draggingTree) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      totalDragPx += Math.abs(dx);
      if (totalDragPx >= 8) {
        state.justDraggedTree = true;
      }
      const deltaYaw = dx * 0.0095;
      state.treeYaw += deltaYaw;
      state.treeYawVel = deltaYaw * 0.85;
      state.orbitDirty = true; // Rendered cleanly once per rAF frame (zero duplicate updates)
    });

    const endTreeDrag = () => {
      if (!state.draggingTree) return;
      state.draggingTree = false;
      dom.treeContainer.classList.remove('dragging');
      if (state.justDraggedTree) {
        setTimeout(() => { state.justDraggedTree = false; }, 90);
      }
    };

    window.addEventListener('pointerup', endTreeDrag);
    window.addEventListener('pointercancel', endTreeDrag);
  }

  /* =========================================================
   * 15. Single Master rAF Loop with Background Tab Hibernation
   * =======================================================*/
  let masterRafId = null;
  let lastMasterTime = performance.now();

  function masterTick(now) {
    if (document.hidden) {
      masterRafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastMasterTime) / 1000));
    lastMasterTime = now;

    renderCanvases(now, dt);
    stepDjTurntable(dt);
    stepTreeOrbit(dt);
    stepPhysics(dt);
    if (activeFlyers.length > 0) stepFlyers(now);

    masterRafId = requestAnimationFrame(masterTick);
  }

  function startMasterLoop() {
    if (masterRafId !== null || document.hidden) return;
    lastMasterTime = performance.now();
    masterRafId = requestAnimationFrame(masterTick);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (masterRafId !== null) {
        cancelAnimationFrame(masterRafId);
        masterRafId = null;
      }
    } else {
      startMasterLoop();
    }
  });

  /* =========================================================
   * 16. UI Event Bindings
   * =======================================================*/
  const DODGE_TAUNTS = [
    '略略略~',
    '抓不到我！',
    '溜了溜了~',
    '哎呀滑走了~',
    '就不让你关！',
    '再抓一下试试？',
  ];

  function randomDodgeTaunt() {
    return DODGE_TAUNTS[Math.floor(Math.random() * DODGE_TAUNTS.length)];
  }

  function bindEvents() {
    // Desktop: mouseenter jumps 10 times before clickable; Mobile: 5 taps (4 jumps + 5th closes)
    dom.giftBgmBtn.addEventListener('mouseenter', () => {
      if (isTouchDevice() || !state.giftBgmHandle) return;
      if (bgmDodgeState.giftHoverCount < 10) {
        bgmDodgeState.giftHoverCount++;
        teleportDodgyBtn(dom.giftBgmBtn, randomDodgeTaunt());
      }
    });

    dom.giftBgmBtn.addEventListener('click', (e) => {
      if (!state.giftBgmHandle) return;
      if (isTouchDevice() || e.pointerType === 'touch') {
        bgmDodgeState.giftTapCount++;
        if (bgmDodgeState.giftTapCount < 5) {
          teleportDodgyBtn(dom.giftBgmBtn, randomDodgeTaunt());
          return;
        }
      } else if (bgmDodgeState.giftHoverCount < 10) {
        bgmDodgeState.giftHoverCount++;
        teleportDodgyBtn(dom.giftBgmBtn, randomDodgeTaunt());
        return;
      }
      stopGiftBgm();
      spawnDanmaku('🔇 终于抓到 BGM 关闭按钮了！');
    });

    // Music Box button stays stationary and toggles cleanly
    dom.bgmBtn.addEventListener('click', toggleBgm);

    dom.closeThanosBtn.addEventListener('click', () => {
      dom.thanosCard.classList.add('hidden');
    });

    dom.closeDanceBtn.addEventListener('click', () => {
      stopGiftBgm();
    });

    dom.danceVideo.addEventListener('ended', () => {
      stopGiftBgm();
    });

    dom.rebuildPill.addEventListener('click', rebuildTree);

    document.querySelectorAll('.lux-gift').forEach((box) => {
      box.addEventListener('click', (e) => {
        e.stopPropagation();
        box.classList.remove('popping');
        void box.offsetWidth;
        box.classList.add('popping');

        const evt = drawRandomGiftEvent();
        const r = box.getBoundingClientRect();
        spawnLaughPop(r.left + r.width / 2, r.top - 12, `🎁 盲盒：${evt.name}`);
        evt.run();
      });
    });

    dom.runawayBtn.addEventListener('mouseenter', () => {
      if (state.runawayCount < 2) {
        state.runawayCount++;
        const dx = -90 - Math.random() * 140;
        const dy = 35 + Math.random() * 85;
        dom.runawayBtn.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    });
    dom.runawayBtn.addEventListener('click', () => {
      dom.runawayBtn.style.transform = '';
      state.runawayCount = 0;
      showDaishuPopup('居然想关掉奶蛙的笑声？你的胆子真是肥嘟嘟的！');
    });
  }

  /* =========================================================
   * 17. Boot
   * =======================================================*/
  buildTree();
  handleResize();
  initDjTurntable();
  initTreeOrbitRotation();
  bindEvents();
  enableDefaultBgm();
  prefetchAllAssets();
  startMasterLoop();
})();
