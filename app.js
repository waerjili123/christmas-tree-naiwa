(() => {
  'use strict';

  /* =========================================================
   * 1. Assets & Configuration
   * =======================================================*/
  const SPRITES = {
    yoga: 'assets/sprites/naiwa_yoga.png',
    stand: 'assets/sprites/naiwa_stand.png',
    taichi: 'assets/sprites/naiwa_taichi.png',
    santaCos: 'assets/sprites/naiwa_santa_cos.png',
    base: 'assets/sprites/naiwa_base.png',
    stretch: 'assets/sprites/naiwa_stretch.png',
    peace: 'assets/sprites/naiwa_peace.png',
    lie: 'assets/sprites/naiwa_lie.png',
    niulai: [
      'assets/sprites/niulai_front.png',
      'assets/sprites/niulai_side.png',
      'assets/sprites/niulai_back.png',
      'assets/sprites/niulai_side.png', // flipped in JS
    ],
    daishu: [
      'assets/sprites/daishu_front.png',
      'assets/sprites/daishu_side.png',
      'assets/sprites/daishu_back.png',
      'assets/sprites/daishu_side.png', // flipped in JS
    ],
  };

  const MEDIA = {
    laugh: 'assets/media/laugh.mp4',
    niulai: 'assets/media/niulai.mp4',
    daishu: 'assets/media/daishu.mp4',
    bgm520: 'assets/media/bgm_520am.mp4',
    bgmYuai: 'assets/media/bgm_yuai.mp4',
    bgmThanos: 'assets/media/bgm_thanos.mp4',
    bgmYemen: 'assets/media/bgm_yemen.mp4',
  };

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
    items.push({ x: 50, y: 11.0, w: 12.6, type: 'yoga', flip: false, rot: 0, z: 32, tier: 0, isApex: true, rX: 0, rY: 0, angle0: 0 });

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
   * 2. State & DOM References
   * =======================================================*/
  const state = {
    rate: 1.0,
    disco: false,
    collapsed: false,
    niulaiActive: false,
    allLaughActive: false,
    bgmPlaying: false,
    giftBgmHandle: null,
    runawayCount: 0,
    nodes: [],
    activeAudios: new Set(),
    danmakuTimer: null,
    thanosLyricTimer: null,
    treeYaw: 0,
    treeYawVel: 0,
    draggingTree: false,
    justDraggedTree: false,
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
    recipientName: document.getElementById('recipientName'),
    editNameBtn: document.getElementById('editNameBtn'),
    nameModal: document.getElementById('nameModal'),
    nameInput: document.getElementById('nameInput'),
    saveNameBtn: document.getElementById('saveNameBtn'),
    copyLinkBtn: document.getElementById('copyLinkBtn'),
    closeModalBtn: document.getElementById('closeModalBtn'),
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
   * 3. Audio Manager (Real MP4 Audio + Web Audio Music Box)
   * =======================================================*/
  function playClip(src, { start = 0, end = null, rate = state.rate, volume = 1.0, onEnded = null } = {}) {
    const audio = new Audio(src);
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.playbackRate = rate;
    audio.preservesPitch = false; // Makes speed changes extra hilarious!
    state.activeAudios.add(audio);

    let stopped = false;
    const cleanup = () => {
      if (stopped) return;
      stopped = true;
      audio.pause();
      state.activeAudios.delete(audio);
      if (onEnded) onEnded();
    };

    const startPlay = () => {
      try {
        if (start > 0) audio.currentTime = start;
      } catch (_) {}
      const p = audio.play();
      if (p && p.catch) p.catch(() => {});
    };

    if (audio.readyState >= 1) {
      startPlay();
    } else {
      audio.addEventListener('loadedmetadata', startPlay, { once: true });
    }

    if (end !== null) {
      audio.addEventListener('timeupdate', () => {
        if (audio.currentTime >= end) cleanup();
      });
    }
    audio.addEventListener('ended', cleanup, { once: true });
    return { audio, stop: cleanup };
  }

  // Gentle Web Audio API Music Box 《Jingle Bells》
  let musicCtx = null;
  let bgmInterval = null;
  const JINGLE_NOTES = [
    // [freq Hz, beats]
    [659.25, 1], [659.25, 1], [659.25, 2],
    [659.25, 1], [659.25, 1], [659.25, 2],
    [659.25, 1], [783.99, 1], [523.25, 1.5], [587.33, 0.5], [659.25, 4],
    [698.46, 1], [698.46, 1], [698.46, 1.5], [698.46, 0.5],
    [698.46, 1], [659.25, 1], [659.25, 1], [659.25, 0.5], [659.25, 0.5],
    [659.25, 1], [587.33, 1], [587.33, 1], [659.25, 1], [587.33, 2], [783.99, 2],
  ];

  function toggleBgm() {
    if (state.bgmPlaying) {
      state.bgmPlaying = false;
      clearTimeout(bgmInterval);
      dom.bgmBtn.textContent = '🎵 八音盒: 关';
      return;
    }
    if (!musicCtx) {
      musicCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (musicCtx.state === 'suspended') musicCtx.resume();
    stopGiftBgm();
    state.bgmPlaying = true;
    dom.bgmBtn.textContent = '🎵 八音盒: 开';

    let idx = 0;
    const step = () => {
      if (!state.bgmPlaying) return;
      const [freq, beats] = JINGLE_NOTES[idx % JINGLE_NOTES.length];
      idx++;
      playMusicBoxTone(freq, beats * 0.28 / state.rate);
      bgmInterval = setTimeout(step, (beats * 310) / state.rate);
    };
    step();
  }

  function playMusicBoxTone(freq, dur) {
    if (!musicCtx) return;
    const now = musicCtx.currentTime;
    const osc = musicCtx.createOscillator();
    const gain = musicCtx.createGain();
    osc.type = state.disco ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(state.disco ? 0.05 : 0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.35);
    osc.connect(gain);
    gain.connect(musicCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.38);
  }

  /* =========================================================
   * 4. Build the Stacked Naiwa Tree
   * =======================================================*/
  function buildTree() {
    dom.treeNodes.innerHTML = '';
    state.nodes = [];

    TREE_LAYOUT.forEach((cfg, idx) => {
      const el = document.createElement('div');
      el.className = 'naiwa-node idle' + (cfg.flip ? ' flipped' : '') + (cfg.isApex ? ' apex-node' : '');
      el.style.left = `${cfg.x}%`;
      el.style.top = `${cfg.y}%`;
      el.style.width = `${cfg.w}%`;
      el.style.zIndex = cfg.z;
      el.style.setProperty('--base-rot', `${cfg.rot}deg`);
      el.style.setProperty('--idle-dur', `${(2.8 + (idx % 5) * 0.45).toFixed(2)}s`);
      el.style.setProperty('--idle-delay', `${(-idx * 0.27).toFixed(2)}s`);

      const img = document.createElement('img');
      img.src = SPRITES[cfg.type];
      img.alt = '奶蛙';
      img.draggable = false;
      el.appendChild(img);

      const node = {
        idx,
        cfg,
        el,
        img,
        origSrc: SPRITES[cfg.type],
        laughTimer: null,
        resetTimer: null,
        // Physics properties for Kick Collapse
        px: 0, py: 0, vx: 0, vy: 0, rot: 0, vrot: 0,
      };

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.justDraggedTree) return;
        if (state.collapsed) {
          // Bounce a fallen Naiwa and laugh!
          node.vy = -12 - Math.random() * 6;
          node.vx = (Math.random() - 0.5) * 14;
          node.vrot = (Math.random() - 0.5) * 18;
          triggerSingleLaugh(node, true);
          return;
        }
        triggerSingleLaugh(node, true);
      });

      dom.treeNodes.appendChild(el);
      state.nodes.push(node);
    });
  }

  /* =========================================================
   * 5. Signature Move: Belly Laugh -> Snap to Taichi Freeze!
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

  function triggerSingleLaugh(node, playSound = true, customRate = null) {
    const rate = customRate || Math.max(0.5, Math.min(2.0, state.rate + (Math.random() - 0.5) * 0.14));
    clearTimeout(node.laughTimer);
    clearTimeout(node.resetTimer);

    // Phase 1: Belly Laugh!
    node.el.classList.remove('idle', 'taichi-pose', 'scared');
    node.el.classList.add('laughing');
    node.el.style.setProperty('--rate', rate);
    node.img.src = node.cfg.type === 'lie' ? SPRITES.peace : node.origSrc;

    const rect = node.el.getBoundingClientRect();
    spawnLaughPop(rect.left + rect.width / 2, rect.top + 10, '哈哈哈哈哈😂');

    // Laugh burst particles while laughing
    const laughDurMs = Math.round(5050 / rate);
    const popInterval = setInterval(() => {
      if (!node.el.classList.contains('laughing')) {
        clearInterval(popInterval);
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
      clearInterval(popInterval);
      node.el.classList.remove('laughing');
      node.el.classList.add('taichi-pose');
      node.img.src = SPRITES.santaCos;

      // Relax back to original pose after holding the freeze
      node.resetTimer = setTimeout(() => {
        node.el.classList.remove('taichi-pose');
        node.el.classList.add('idle');
        node.img.src = node.origSrc;
      }, Math.round(3600 / rate));
    }, laughDurMs);
  }

  /* =========================================================
   * 6. Nuclear Button: Full-Tree Contagious Laugh -> All Taichi!
   * =======================================================*/
  function triggerAllTreeLaugh() {
    if (state.collapsed) rebuildTree();
    if (state.allLaughActive) return;
    state.allLaughActive = true;

    const rate = state.rate;
    const laughPhaseMs = Math.round(5050 / rate);

    // Master track plays full laugh + post-laugh BGM
    playClip(MEDIA.laugh, { start: 0, end: 9.2, rate, volume: 1.0 });
    // Two staggered harmonic choir laughs for pure chaos
    setTimeout(() => {
      playClip(MEDIA.laugh, { start: 0.1, end: 4.9, rate: Math.min(2.0, rate * 1.12), volume: 0.5 });
    }, Math.round(320 / rate));
    setTimeout(() => {
      playClip(MEDIA.laugh, { start: 0.2, end: 4.8, rate: Math.max(0.5, rate * 0.88), volume: 0.5 });
    }, Math.round(680 / rate));

    spawnDanmaku('⚠️ 警告：奶蛙传染性捧腹大笑已引爆！！');

    // Cascade tier-by-tier from apex (tier 0) to base (tier 6)
    state.nodes.forEach((node) => {
      clearTimeout(node.laughTimer);
      clearTimeout(node.resetTimer);
      const delay = node.cfg.tier * Math.round(180 / rate);
      setTimeout(() => {
        node.el.classList.remove('idle', 'taichi-pose', 'scared');
        node.el.classList.add('laughing');
        node.el.style.setProperty('--rate', rate);
        const r = node.el.getBoundingClientRect();
        if (Math.random() < 0.45) {
          spawnLaughPop(r.left + r.width / 2, r.top, '哈哈哈😂');
        }
      }, delay);
    });

    // Synchronized CLIMAX SNAP: Every single Naiwa freezes into iconic pose silently!
    setTimeout(() => {
      document.body.classList.add('screen-shake');
      setTimeout(() => document.body.classList.remove('screen-shake'), 480);

      state.nodes.forEach((node) => {
        node.el.classList.remove('laughing');
        node.el.classList.add('taichi-pose');
        node.img.src = SPRITES.santaCos;
      });

      // Hold the iconic freeze, then restore
      setTimeout(() => {
        state.nodes.forEach((node) => {
          node.el.classList.remove('taichi-pose');
          node.el.classList.add('idle');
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

    // All Naiwas tremble in fear!
    state.nodes.forEach((n) => {
      n.el.classList.remove('idle', 'laughing', 'taichi-pose');
      n.el.classList.add('scared');
    });

    dom.niulaiOverlay.classList.remove('hidden', 'impact');
    dom.niulaiText.textContent = '妈——妈————';
    dom.niulaiSprite.style.transform = 'scale(0.12)';

    // 0s ~ 4.4s: Spin 3-view Niulai while zooming closer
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

    // 4.4s: "牛来！" IMPACT SLAM!
    setTimeout(() => {
      clearInterval(spinTimer);
      dom.niulaiSprite.src = SPRITES.niulai[0];
      dom.niulaiSprite.style.transform = 'scale(1.18)';
      dom.niulaiText.textContent = '牛 来 ！';
      dom.niulaiOverlay.classList.add('impact');

      document.body.classList.add('screen-shake');
      setTimeout(() => document.body.classList.remove('screen-shake'), 520);
      spawnDanmaku('🐮 牛来了！都别笑了，圣诞节要严肃一点！');

      // Exit cleanly
      setTimeout(() => {
        dom.niulaiOverlay.classList.add('hidden');
        dom.niulaiOverlay.classList.remove('impact');
        state.nodes.forEach((n) => {
          n.el.classList.remove('scared');
          n.el.classList.add('idle');
        });
        state.niulaiActive = false;
      }, Math.round(2300 / rate));
    }, approachMs);
  }

  /* =========================================================
   * 8. Daishu Reindeer Flock & Peek-a-boo Popup
   * =======================================================*/
  let daishuHideTimer = null;

  function showDaishuPopup(customText = null) {
    playClip(MEDIA.daishu, { start: 0, rate: state.rate, volume: 1.0 });
    dom.daishuFortune.textContent = customText || FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    dom.daishuPopup.classList.remove('hidden');
    // Re-trigger slide animation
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

    const count = 7;
    for (let i = 0; i < count; i++) {
      const img = document.createElement('img');
      img.className = 'flying-daishu';
      img.src = SPRITES.daishu[0];
      const topPct = 8 + Math.random() * 68;
      const scale = 0.65 + Math.random() * 0.65;
      const dir = i % 2 === 0 ? 1 : -1;
      img.style.top = `${topPct}vh`;
      dom.flyLayer.appendChild(img);

      const startX = dir === 1 ? -140 : window.innerWidth + 140;
      const endX = dir === 1 ? window.innerWidth + 160 : -160;
      const dur = (2800 + Math.random() * 1800) / state.rate;
      const startTime = performance.now() + i * 160;

      let frame = 0;
      const spinInt = setInterval(() => {
        const idx = frame % 4;
        img.src = SPRITES.daishu[idx];
        img.dataset.flip = idx === 3 ? '-1' : '1';
        frame++;
      }, 150);

      const anim = (now) => {
        const t = (now - startTime) / dur;
        if (t < 0) {
          requestAnimationFrame(anim);
          return;
        }
        if (t >= 1) {
          clearInterval(spinInt);
          img.remove();
          return;
        }
        const x = startX + (endX - startX) * t;
        const yBob = Math.sin(t * Math.PI * 5 + i) * 28;
        const flip = parseFloat(img.dataset.flip || '1') * dir;
        img.style.transform = `translate(${x}px, ${yBob}px) scale(${scale * flip}, ${scale})`;
        requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
    }
  }

  /* =========================================================
   * 9. Kick Tree Physics Collapse & Rebuild
   * =======================================================*/
  let physicsRaf = null;

  function toggleKickTree() {
    if (!state.collapsed) {
      collapseTree();
    } else {
      rebuildTree();
    }
  }

  function collapseTree() {
    state.collapsed = true;
    dom.rebuildPill.classList.remove('hidden');
    document.body.classList.add('screen-shake');
    setTimeout(() => document.body.classList.remove('screen-shake'), 480);

    showDaishuPopup('连圣诞树都敢踹，你的胆子真是肥嘟嘟的！！');
    spawnDanmaku('💥 奶蛙圣诞树倒了快给扶起来！！');

    const box = dom.treeContainer.getBoundingClientRect();
    const floorY = box.height - 46;

    state.nodes.forEach((n) => {
      clearTimeout(n.laughTimer);
      clearTimeout(n.resetTimer);
      n.el.classList.remove('idle', 'laughing', 'taichi-pose', 'scared');
      n.px = (n.cfg.x / 100) * box.width;
      n.py = (n.cfg.y / 100) * box.height;
      const spread = (n.cfg.x - 50) * 0.25;
      n.vx = spread + (Math.random() - 0.5) * 14;
      n.vy = -6 - Math.random() * 11;
      n.rot = n.cfg.rot;
      n.vrot = (Math.random() - 0.5) * 16;
    });

    const stepPhysics = () => {
      if (!state.collapsed) return;
      const b = dom.treeContainer.getBoundingClientRect();
      const leftBound = -b.left + 40;
      const rightBound = window.innerWidth - b.left - 40;
      const bottomBound = window.innerHeight - b.top - 110;

      state.nodes.forEach((n) => {
        n.vy += 0.62; // gravity
        n.px += n.vx;
        n.py += n.vy;
        n.rot += n.vrot;

        if (n.py > bottomBound) {
          n.py = bottomBound;
          n.vy *= -0.52;
          n.vx *= 0.86;
          n.vrot *= 0.82;
          if (Math.abs(n.vy) < 1.2) n.vy = 0;
        }
        if (n.px < leftBound) {
          n.px = leftBound;
          n.vx *= -0.65;
        } else if (n.px > rightBound) {
          n.px = rightBound;
          n.vx *= -0.65;
        }

        n.el.style.left = `${n.px}px`;
        n.el.style.top = `${n.py}px`;
        n.el.style.transform = `translate(-50%, -50%) rotate(${n.rot}deg)`;
      });
      physicsRaf = requestAnimationFrame(stepPhysics);
    };
    cancelAnimationFrame(physicsRaf);
    physicsRaf = requestAnimationFrame(stepPhysics);
  }

  function rebuildTree() {
    state.collapsed = false;
    cancelAnimationFrame(physicsRaf);
    dom.rebuildPill.classList.add('hidden');
    spawnDanmaku('✨ 合体奶蛙圣诞树！奶蛙们嗖嗖嗖飞回岗位！');

    state.nodes.forEach((n) => {
      n.el.style.transition = 'left 0.65s cubic-bezier(0.2, 1.35, 0.4, 1), top 0.65s cubic-bezier(0.2, 1.35, 0.4, 1), transform 0.65s ease';
      n.el.style.left = `${n.cfg.x}%`;
      n.el.style.top = `${n.cfg.y}%`;
      n.el.style.transform = '';
      n.img.src = n.origSrc;
      setTimeout(() => {
        n.el.style.transition = '';
        n.el.classList.add('idle');
      }, 680);
    });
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
   * 11. Background Gold Particles + Foreground Glowing Ribbon
   * =======================================================*/
  function initCanvases() {
    const bgCtx = dom.bgCanvas.getContext('2d');
    const ribCtx = dom.ribbonCanvas.getContext('2d');
    let bw = 0, bh = 0, rw = 0, rh = 0;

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

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      bw = window.innerWidth;
      bh = window.innerHeight;
      dom.bgCanvas.width = bw * dpr;
      dom.bgCanvas.height = bh * dpr;
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rect = dom.treeContainer.getBoundingClientRect();
      rw = rect.width;
      rh = rect.height;
      dom.ribbonCanvas.width = rw * dpr;
      dom.ribbonCanvas.height = rh * dpr;
      ribCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', resize);
    resize();

    const draw = (now) => {
      const t = now * 0.001;

      // 1. Background twinkling gold dust & falling gold flakes
      bgCtx.clearRect(0, 0, bw, bh);
      for (const p of particles) {
        p.y += p.vy * (state.disco ? 2.4 : 1);
        p.x += p.vx + Math.sin(t + p.phase) * 0.00012;
        if (p.y > 1.04) { p.y = -0.04; p.x = Math.random(); }
        if (p.x < -0.02) p.x = 1.02;
        if (p.x > 1.02) p.x = -0.02;

        const twinkle = 0.45 + 0.55 * Math.sin(t * 2.6 + p.phase);
        const px = p.x * bw;
        const py = p.y * bh;
        bgCtx.save();
        bgCtx.globalAlpha = p.alpha * twinkle;
        if (p.isFlake) {
          bgCtx.translate(px, py);
          bgCtx.rotate(t * 0.8 + p.phase);
          bgCtx.fillStyle = '#f8d775';
          bgCtx.fillRect(-p.r * 1.4, -p.r * 0.6, p.r * 2.8, p.r * 1.2);
        } else {
          const grad = bgCtx.createRadialGradient(px, py, 0, px, py, p.r * 2.4);
          grad.addColorStop(0, '#fffbe6');
          grad.addColorStop(0.45, '#f5cc66');
          grad.addColorStop(1, 'rgba(245, 204, 102, 0)');
          bgCtx.fillStyle = grad;
          bgCtx.beginPath();
          bgCtx.arc(px, py, p.r * 2.4, 0, Math.PI * 2);
          bgCtx.fill();
        }
        bgCtx.restore();
      }

      // 2. Foreground Glowing Spiral Ribbon (like the reference video!)
      ribCtx.clearRect(0, 0, rw, rh);
      if (!state.collapsed && rw > 0 && rh > 0) {
        ribCtx.save();
        ribCtx.globalCompositeOperation = 'lighter';

        const turns = 3.2;
        const steps = 120;
        const drawRibbonStroke = (width, color, blur) => {
          ribCtx.beginPath();
          let started = false;
          for (let i = 0; i <= steps; i++) {
            const u = i / steps; // 0 = apex, 1 = base
            const angle = u * Math.PI * 2 * turns - t * (state.disco ? 2.6 : 0.7) + state.treeYaw;
            const depth = Math.sin(angle); // > 0 means front of tree
            const radiusX = rw * (0.04 + u * 0.40);
            const x = rw * 0.5 + Math.cos(angle) * radiusX;
            const y = rh * (0.10 + u * 0.60) + Math.sin(angle) * 9;

            if (depth > -0.18) {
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
          ribCtx.strokeStyle = color;
          ribCtx.lineWidth = width;
          ribCtx.lineCap = 'round';
          ribCtx.shadowColor = '#ffd86b';
          ribCtx.shadowBlur = blur;
          ribCtx.stroke();
        };

        drawRibbonStroke(10, 'rgba(245, 198, 78, 0.22)', 22);
        drawRibbonStroke(3.2, 'rgba(255, 245, 200, 0.78)', 12);

        // Moving golden sparkle orbs riding along the ribbon
        for (let s = 0; s < 10; s++) {
          const u = ((t * 0.14 + s * 0.1) % 1);
          const angle = u * Math.PI * 2 * turns - t * (state.disco ? 2.6 : 0.7) + state.treeYaw;
          if (Math.sin(angle) > -0.15) {
            const radiusX = rw * (0.04 + u * 0.40);
            const x = rw * 0.5 + Math.cos(angle) * radiusX;
            const y = rh * (0.10 + u * 0.60) + Math.sin(angle) * 9;
            const g = ribCtx.createRadialGradient(x, y, 0, x, y, 10);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(0.4, 'rgba(255, 224, 120, 0.9)');
            g.addColorStop(1, 'rgba(255, 224, 120, 0)');
            ribCtx.fillStyle = g;
            ribCtx.beginPath();
            ribCtx.arc(x, y, 10, 0, Math.PI * 2);
            ribCtx.fill();
          }
        }
        ribCtx.restore();
      }

      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  /* =========================================================
   * 12. Recipient Name Customization & Event Bindings
   * =======================================================*/
  function initRecipient() {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    if (to && to.trim()) {
      dom.recipientName.textContent = to.trim().slice(0, 24);
    }

    const openModal = () => {
      dom.nameInput.value = dom.recipientName.textContent;
      dom.nameModal.classList.remove('hidden');
      dom.nameInput.focus();
    };
    const closeModal = () => dom.nameModal.classList.add('hidden');

    dom.recipientName.addEventListener('click', openModal);
    dom.editNameBtn.addEventListener('click', openModal);
    dom.closeModalBtn.addEventListener('click', closeModal);
    dom.nameModal.addEventListener('click', (e) => {
      if (e.target === dom.nameModal) closeModal();
    });

    dom.saveNameBtn.addEventListener('click', () => {
      const val = dom.nameInput.value.trim() || 'You';
      dom.recipientName.textContent = val;
      const url = new URL(window.location.href);
      url.searchParams.set('to', val);
      window.history.replaceState({}, '', url.toString());
      closeModal();
    });

    dom.copyLinkBtn.addEventListener('click', async () => {
      const val = dom.nameInput.value.trim() || dom.recipientName.textContent;
      dom.recipientName.textContent = val;
      const url = new URL(window.location.href);
      url.searchParams.set('to', val);
      window.history.replaceState({}, '', url.toString());
      try {
        await navigator.clipboard.writeText(url.toString());
        dom.copyLinkBtn.textContent = '✅ 已复制链接！';
        setTimeout(() => { dom.copyLinkBtn.textContent = '🔗 复制专属链接'; }, 1800);
      } catch (_) {
        dom.copyLinkBtn.textContent = '请复制地址栏链接';
      }
    });
  }

  /* =========================================================
   * 12.5 Mystery Gift Random Deck & Interactive DJ Turntable
   * =======================================================*/
  /* =========================================================
   * 12.4 Playful Elusive BGM Close Button (Desktop 10 hovers / Mobile 5 taps)
   * =======================================================*/
  const bgmDodgeState = {
    giftHoverCount: 0,
    giftTapCount: 0,
    musicHoverCount: 0,
    musicTapCount: 0,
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
    const maxX = Math.max(padX, window.innerWidth - rect.width - padX);
    const maxY = Math.max(minY, window.innerHeight - 170);

    let nx = padX + Math.random() * (maxX - padX);
    let ny = minY + Math.random() * (maxY - minY);
    // Ensure a noticeable jump (>= 110px away from current position)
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

  const SHANSHENBU_LYRICS = [
    '🕺 闪身步！',
    '⚽ 浪子踢球！',
    '🐻 狗熊哆嗦毛！',
    '🥁 咚咚哐 咚咚哐 咚咚咚咚哐！',
    '🕺 奶蛙绝活三连！！',
  ];

  function stopDanceVideo() {
    if (!dom.danceVideo) return;
    dom.danceVideo.pause();
    state.activeAudios.delete(dom.danceVideo);
    dom.danceCard.classList.add('hidden');
  }

  function stopGiftBgm() {
    stopThanosLyrics();
    stopDanceVideo();
    dom.thanosCard.classList.add('hidden');
    if (state.giftBgmHandle) {
      state.giftBgmHandle.stop();
      state.giftBgmHandle = null;
    }
    bgmDodgeState.giftHoverCount = 0;
    bgmDodgeState.giftTapCount = 0;
    resetDodgyBtn(dom.giftBgmBtn);
    dom.giftBgmBtn.classList.add('hidden');
  }

  function playGiftBgm(src, title, danmakuText, { start = 0, end = null } = {}) {
    stopGiftBgm();
    // Pause synthesized music box so it doesn't clash with the gift song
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
        stopGiftBgm();
      },
    });
  }

  function triggerThanosFamily() {
    playGiftBgm(
      MEDIA.bgmThanos,
      '灭霸的爸爸是灭建国',
      '🟣 灭霸全家福给您拜早年：家和万事兴！',
      { start: 0.8, end: 34.0 }
    );
    dom.thanosCard.classList.remove('hidden');
    // Re-trigger entrance animation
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
    vid.currentTime = 0;
    vid.playbackRate = state.rate;
    vid.preservesPitch = false;
    state.activeAudios.add(vid);
    const p = vid.play();
    if (p && p.catch) p.catch(() => {});

    // Hook into giftBgmHandle so the elusive BGM close button & lyrics work identically!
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

  function updateSpeed(newRate) {
    // Keep full continuous floating-point precision so small pointermove deltas never quantize/stick!
    state.rate = Math.max(0.5, Math.min(2.0, newRate));
    dom.speedVal.textContent = `${state.rate.toFixed(2)}x`;
    state.activeAudios.forEach((a) => {
      try { a.playbackRate = state.rate; } catch (_) {}
    });

    // Update SVG LED ring arc smoothly (270 deg span = 297px of 396px circumference)
    const norm = (state.rate - 0.5) / 1.5;
    const arcLen = 18 + norm * 279;
    dom.ledArc.style.strokeDasharray = `${arcLen.toFixed(1)} 396`;
  }

  function initDjTurntable() {
    let discAngle = 0;
    let currentDegPerSec = 16;
    let dragging = false;
    let lastPointerAngle = 0;
    let dragAccumAbs = 0;
    let scratchToggledThisDrag = false;
    let lastFrameTime = performance.now();
    let lastMoveTime = performance.now();

    updateSpeed(1.0);

    // Buttery 60/120fps vinyl platter rotation with smooth velocity lerping & inertia
    const spinLoop = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      if (!dragging) {
        const targetDegPerSec = state.disco
          ? (170 * state.rate)
          : ((state.bgmPlaying || state.giftBgmHandle) ? 62 * state.rate : 18 * state.rate);
        // Smooth exponential ease from throw inertia into target turntable speed
        currentDegPerSec += (targetDegPerSec - currentDegPerSec) * Math.min(1, dt * 4.5);
        discAngle = (discAngle + currentDegPerSec * dt) % 360;
        dom.djDisc.style.transform = `rotate(${discAngle.toFixed(2)}deg)`;
      }
      requestAnimationFrame(spinLoop);
    };
    requestAnimationFrame(spinLoop);

    const getPointerPolar = (e) => {
      const r = dom.djDisc.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      return {
        angle: Math.atan2(dy, dx) * (180 / Math.PI),
        dist: Math.hypot(dx, dy),
      };
    };

    dom.djDisc.addEventListener('pointerdown', (e) => {
      // Let center button click pass through cleanly without starting drag
      if (e.target.closest('#discCenterBtn')) return;
      dragging = true;
      dragAccumAbs = 0;
      scratchToggledThisDrag = false;
      lastPointerAngle = getPointerPolar(e).angle;
      lastMoveTime = performance.now();
      try { dom.djDisc.setPointerCapture(e.pointerId); } catch (_) {}
    });

    dom.djDisc.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const { angle: curAngle, dist } = getPointerPolar(e);
      // Avoid atan2 angle-jump jitter when pointer passes right through the dead center
      if (dist < 10) {
        lastPointerAngle = curAngle;
        return;
      }

      let delta = curAngle - lastPointerAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      lastPointerAngle = curAngle;

      const now = performance.now();
      const moveDt = Math.max(0.008, (now - lastMoveTime) / 1000);
      lastMoveTime = now;

      // Track smooth inertial throw velocity
      const instVel = Math.max(-900, Math.min(900, delta / moveDt));
      currentDegPerSec = currentDegPerSec * 0.65 + instVel * 0.35;

      discAngle = (discAngle + delta) % 360;
      dom.djDisc.style.transform = `rotate(${discAngle.toFixed(2)}deg)`;

      // Continuous, zero-deadband speed adjustment (clockwise = faster, counter-clockwise = slower)
      updateSpeed(state.rate + delta * 0.005);

      // Scratching / turning the disc briskly (> 120 deg) toggles Disco mode automatically!
      dragAccumAbs += Math.abs(delta);
      if (!scratchToggledThisDrag && dragAccumAbs > 120) {
        scratchToggledThisDrag = true;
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
      if (!dragging) return;
      dragging = false;
      try { dom.djDisc.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    dom.djDisc.addEventListener('pointerup', endDrag);
    dom.djDisc.addEventListener('pointercancel', endDrag);

    // Mouse wheel on DJ disc also smoothly turns speed with spin momentum
    dom.djDisc.addEventListener('wheel', (e) => {
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.08 : -0.08;
      currentDegPerSec += step > 0 ? 220 : -220;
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
    // Playful elusive BGM close for Gift BGM button:
    // Desktop: mouseenter jumps 10 times before clickable; Mobile: 5 taps (4 jumps + 5th tap closes)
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

    // 5 Luxury Gift Boxes -> Randomly trigger one of the 8 major chaos events!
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

    // Runaway "别笑了" button!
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
   * 12.6 360-Degree Swipe/Drag 3D Conical Tree Rotation
   * =======================================================*/
  function updateTreeOrbitNodes() {
    if (state.collapsed) return;
    state.nodes.forEach((node) => {
      const c = node.cfg;
      if (c.rX === 0) {
        node.el.style.setProperty('--orbit-scale', '1');
        node.el.style.setProperty('--orbit-bright', '1');
        return;
      }
      const angle = c.angle0 + state.treeYaw;
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle); // +1 = front, -1 = back
      const xPct = 50 + sinA * c.rX;
      const yPct = c.baseY + cosA * c.rY;
      const scale = 0.76 + (cosA + 1) * 0.17; // 0.76 (back) -> 1.10 (front)
      const bright = 0.56 + (cosA + 1) * 0.25; // 0.56 (back) -> 1.06 (front)
      const zIdx = Math.round(6 + (cosA + 1) * 14); // 6 (back) -> 34 (front)

      c.x = xPct;
      c.y = yPct;
      node.el.style.left = `${xPct.toFixed(2)}%`;
      node.el.style.top = `${yPct.toFixed(2)}%`;
      node.el.style.zIndex = zIdx;
      node.el.style.setProperty('--orbit-scale', scale.toFixed(3));
      node.el.style.setProperty('--orbit-bright', bright.toFixed(3));
    });
  }

  function initTreeOrbitRotation() {
    let startX = 0;
    let lastX = 0;
    let totalDragPx = 0;

    // Smooth inertia & gentle auto-spin loop
    const orbitLoop = () => {
      if (!state.collapsed) {
        if (!state.draggingTree) {
          if (Math.abs(state.treeYawVel) > 0.0002) {
            state.treeYaw += state.treeYawVel;
            state.treeYawVel *= 0.94;
          } else {
            state.treeYawVel = 0;
            // Subtle graceful spin in Disco mode!
            if (state.disco) {
              state.treeYaw += 0.018 * state.rate;
            }
          }
        }
        updateTreeOrbitNodes();
      }
      requestAnimationFrame(orbitLoop);
    };
    updateTreeOrbitNodes();
    requestAnimationFrame(orbitLoop);

    dom.treeContainer.addEventListener('pointerdown', (e) => {
      // Do not hijack gift box clicks
      if (e.target.closest('.lux-gift') || state.collapsed) return;
      state.draggingTree = true;
      state.justDraggedTree = false;
      state.treeYawVel = 0;
      startX = e.clientX;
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
      updateTreeOrbitNodes();
    });

    const endTreeDrag = () => {
      if (!state.draggingTree) return;
      state.draggingTree = false;
      dom.treeContainer.classList.remove('dragging');
      // Keep justDraggedTree true briefly so pointerup-induced click on a Naiwa is ignored after a swipe
      if (state.justDraggedTree) {
        setTimeout(() => { state.justDraggedTree = false; }, 90);
      }
    };

    window.addEventListener('pointerup', endTreeDrag);
    window.addEventListener('pointercancel', endTreeDrag);
  }

  /* =========================================================
   * 13. Boot
   * =======================================================*/
  buildTree();
  initCanvases();
  initRecipient();
  initDjTurntable();
  initTreeOrbitRotation();
  bindEvents();
})();
