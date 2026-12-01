/**
 * Ground Level Languages — Zero-Text Vocabulary Prototype
 * script.js — AI pipeline audio & visuals with fallback resilience & unified controllers
 */

'use strict';

/* ============================================================
   1. BUILT-IN FALLBACK DATASET (5 words)
   Guarantees the UI is immediately fully interactive even if
   lesson_data.json is being generated, empty, or inaccessible.
   ============================================================ */
const FALLBACK_ITEMS = [
  {
    id: "cat",
    visual_url: "images/visuals/cat.jpg",
    full_audio_url: "audio/cat.mp3",
    humming_audio_url: "audio/slices/cat_hum.wav",
    phonemes: [
      { id: "cat_p1", kind: "consonant", audio_url: "audio/phonemes/k.wav" },
      { id: "cat_p2", kind: "vowel",     audio_url: "audio/phonemes/ae.wav" },
      { id: "cat_p3", kind: "consonant", audio_url: "audio/phonemes/t.wav" }
    ],
    syllables: [
      { id: "cat_s1", width_px: 100, audio_url: "audio/slices/cat_s1.wav" }
    ],
    tones: [
      { id: "cat_t1", style: "ring", audio_url: "audio/slices/cat_hum.wav" }
    ]
  },
  {
    id: "dog",
    visual_url: "images/visuals/dog.jpg",
    full_audio_url: "audio/dog.mp3",
    humming_audio_url: "audio/slices/dog_hum.wav",
    phonemes: [
      { id: "dog_p1", kind: "consonant", audio_url: "audio/phonemes/d.wav" },
      { id: "dog_p2", kind: "vowel",     audio_url: "audio/phonemes/ao.wav" },
      { id: "dog_p3", kind: "consonant", audio_url: "audio/phonemes/g.wav" }
    ],
    syllables: [
      { id: "dog_s1", width_px: 115, audio_url: "audio/slices/dog_s1.wav" }
    ],
    tones: [
      { id: "dog_t1", style: "dot", audio_url: "audio/slices/dog_hum.wav" }
    ]
  },
  {
    id: "walk",
    visual_url: "images/visuals/walk.gif",
    full_audio_url: "audio/walk.mp3",
    humming_audio_url: "audio/slices/walk_hum.wav",
    phonemes: [
      { id: "walk_p1", kind: "consonant", audio_url: "audio/phonemes/w.wav" },
      { id: "walk_p2", kind: "vowel",     audio_url: "audio/phonemes/ao.wav" },
      { id: "walk_p3", kind: "consonant", audio_url: "audio/phonemes/k.wav" }
    ],
    syllables: [
      { id: "walk_s1", width_px: 127, audio_url: "audio/slices/walk_s1.wav" }
    ],
    tones: [
      { id: "walk_t1", style: "ring", audio_url: "audio/slices/walk_hum.wav" }
    ]
  },
  {
    id: "jump",
    visual_url: "images/visuals/jump.gif",
    full_audio_url: "audio/jump.mp3",
    humming_audio_url: "audio/slices/jump_hum.wav",
    phonemes: [
      { id: "jump_p1", kind: "consonant", audio_url: "audio/phonemes/dz.wav" },
      { id: "jump_p2", kind: "vowel",     audio_url: "audio/phonemes/ah.wav" },
      { id: "jump_p3", kind: "consonant", audio_url: "audio/phonemes/m.wav" },
      { id: "jump_p4", kind: "consonant", audio_url: "audio/phonemes/p.wav" }
    ],
    syllables: [
      { id: "jump_s1", width_px: 140, audio_url: "audio/slices/jump_s1.wav" }
    ],
    tones: [
      { id: "jump_t1", style: "solid", audio_url: "audio/slices/jump_hum.wav" }
    ]
  },
  {
    id: "tree",
    visual_url: "images/visuals/tree.jpg",
    full_audio_url: "audio/tree.mp3",
    humming_audio_url: "audio/slices/tree_hum.wav",
    phonemes: [
      { id: "tree_p1", kind: "consonant", audio_url: "audio/phonemes/t.wav" },
      { id: "tree_p2", kind: "consonant", audio_url: "audio/phonemes/r.wav" },
      { id: "tree_p3", kind: "vowel",     audio_url: "audio/phonemes/iy.wav" }
    ],
    syllables: [
      { id: "tree_s1", width_px: 105, audio_url: "audio/slices/tree_s1.wav" }
    ],
    tones: [
      { id: "tree_t1", style: "dot", audio_url: "audio/slices/tree_hum.wav" }
    ]
  }
];

/* ============================================================
   1b. BUILT-IN FALLBACK STORY (stories/cat/story_1.md)
   Mirrors story_data.json so the story still works when the page
   is opened from disk (file://) and fetch() is blocked.
   Sentence text is NEVER rendered — it only feeds speech synthesis
   until recorded sentence clips (audio_url) exist.
   ============================================================ */
const FALLBACK_STORY = {
  story_id: 'cat_story_1',
  narration: { lang: 'en-US', rate: 0.95 },
  scenes: [
    { id: 'wake',   visual_url: null,                      placeholder_id: 'sun',  teaser_audio_url: null,
      sentences: ['I wake up.', 'I see the sun.'] },
    { id: 'hungry', visual_url: null,                      placeholder_id: 'food', teaser_audio_url: null,
      sentences: ['I am hungry.', 'I look for food.'] },
    { id: 'walk',   visual_url: 'images/visuals/walk.gif', placeholder_id: 'walk', teaser_audio_url: 'audio/walk.mp3',
      sentences: ['I walk.', 'I walk.', 'I walk.'] },
    { id: 'tree',   visual_url: 'images/visuals/tree.jpg', placeholder_id: 'tree', teaser_audio_url: 'audio/tree.mp3',
      sentences: ['I see a tree.', 'Food is under the tree.'] },
    { id: 'cat',    visual_url: 'images/visuals/cat.jpg',  placeholder_id: 'cat',  teaser_audio_url: 'audio/cat.mp3',
      sentences: ['I see a cat.', 'The cat is big.', 'The cat sees me.', 'The cat is angry.'] },
    { id: 'fight',  visual_url: 'images/visuals/jump.gif', placeholder_id: 'jump', teaser_audio_url: null,
      sentences: ['The cat bites.', 'I bite.', 'The cat scratches.', 'I scratch.', 'The cat runs.'] },
    { id: 'eat',    visual_url: null,                      placeholder_id: 'food', teaser_audio_url: null,
      sentences: ['I walk to the food.', 'I eat the food.', 'I am full.', 'I am tired.'] },
    { id: 'sleep',  visual_url: null,                      placeholder_id: 'bush', teaser_audio_url: null,
      sentences: ['I see a bush.', 'I walk to the bush.', 'I lie down.', 'I close my eyes.', 'I sleep.'] }
  ]
};

/* Accepts sentences as plain strings (fallback) or objects (story_data.json). */
function normalizeStory(data) {
  if (!data || !Array.isArray(data.scenes) || data.scenes.length === 0) return null;
  return {
    id: data.story_id || 'story',
    narration: { lang: 'en-US', rate: 0.95, ...(data.narration || {}) },
    scenes: data.scenes.map((scene, sceneIdx) => ({
      id: scene.id || `scene_${sceneIdx + 1}`,
      visual_url: scene.visual_url || null,
      placeholder_id: scene.placeholder_id || scene.id,
      teaser_audio_url: scene.teaser_audio_url || null,
      sentences: (scene.sentences || []).map((sentence, sentenceIdx) => (
        typeof sentence === 'string'
          ? { id: `${scene.id}_${sentenceIdx + 1}`, text: sentence, audio_url: null }
          : { id: sentence.id, text: sentence.text || '', audio_url: sentence.audio_url || null }
      ))
    }))
  };
}

/* ============================================================
   2. STATE & CONSTANTS
   ============================================================ */
let VOCAB           = FALLBACK_ITEMS;
let ASSESSMENT_DATA = null;
let activeIndex     = 0;
let activeCategory  = 'phoneme'; // 'phoneme' | 'syllable' | 'tone'
let currentAudio    = null;
let audioCtx        = null;

// User recorded bank: { [wordId]: { audioUrl, wavBlob, peaks } }
const userRecordings   = {};
// Cached target peak data: { [audioUrl]: peaks }
const targetWaveforms  = {};

// Story preview + story player
let STORY                 = normalizeStory(FALLBACK_STORY);
let previewIndex          = 0;
let storyIndex            = 0;
let storyClip             = null; // sentence clip currently narrating
let storyNarrationToken   = 0;    // bumped to cancel an in-flight narration
const previewedScenes     = new Set();
const viewedStoryScenes   = new Set();

// 9-Stage Level 0 Guided Flow (Update #3)
const STAGE_IDS = [
  'main-menu',
  'language-selection-wrapper',
  'story-primer',
  'vocab-stage',
  'story-stage',
  'listening-test',
  'pronunciation-test',
  'test-review-wrapper',
  'diagnostic-stage'
];

let currentStageIdx = 0;
const exploredWords = new Set();
const hearingResults = [];
const pronunciationScores = [];

let listeningTrialsCompleted = 0;
let pronunciationTrialsCompleted = 0;
let pronunciationRoundWords = [];
let pronunciationRoundIndex = 0;
let listeningRoundWords = [];
let listeningRoundIndex = 0;
let hearingPromptStartedAt = 0;
let hearingPromptSide = 0;
let listeningOffer = [];
let listeningOfferWordId = null;
let listeningCorrectChoiceId = 'target';
let listeningChoiceLocked = true;
let listeningSelectedSide = null;

const NUM_WAVE_BARS = 28;
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

/* ============================================================
   3. EVENT & DOM HELPERS
   ============================================================ */
/**
 * Deduplicated click + keyboard (Enter / Space) activator.
 */
function onActivate(el, handler) {
  if (!el || typeof handler !== 'function') return;
  el.addEventListener('click', handler);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handler(e);
    }
  });
}

/* ============================================================
   4. INLINE SVG PLACEHOLDERS & IMAGE FALLBACK
   ============================================================ */
function getPlaceholderSVG(id) {
  const bg = '%23EFECE2';
  const green = '%232D6A4F';
  const terracotta = '%23C86D51';
  const moss = '%2352B788';
  const ochre = '%23E09F3E';

  if (id === 'cat') {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="${bg}"/><circle cx="100" cy="90" r="42" fill="${green}"/><polygon points="68,60 58,28 92,52" fill="${terracotta}"/><polygon points="132,60 142,28 108,52" fill="${terracotta}"/><ellipse cx="86" cy="88" rx="5" ry="7" fill="${bg}"/><ellipse cx="114" cy="88" rx="5" ry="7" fill="${bg}"/><polygon points="100,102 94,110 106,110" fill="${terracotta}"/><ellipse cx="100" cy="148" rx="56" ry="38" fill="${green}"/></svg>`;
  }
  if (id === 'dog') {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="${bg}"/><ellipse cx="100" cy="142" rx="58" ry="40" fill="${ochre}"/><circle cx="100" cy="86" r="40" fill="${ochre}"/><ellipse cx="62" cy="90" rx="12" ry="26" fill="${terracotta}" transform="rotate(15 62 90)"/><ellipse cx="138" cy="90" rx="12" ry="26" fill="${terracotta}" transform="rotate(-15 138 90)"/><ellipse cx="86" cy="82" rx="5" ry="6" fill="${bg}"/><ellipse cx="114" cy="82" rx="5" ry="6" fill="${bg}"/><ellipse cx="100" cy="98" rx="8" ry="6" fill="${green}"/></svg>`;
  }
  if (id === 'walk') {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="${bg}"/><circle cx="100" cy="52" r="20" fill="${green}"/><line x1="100" y1="72" x2="95" y2="120" stroke="${green}" stroke-width="12" stroke-linecap="round"/><line x1="95" y1="120" x2="72" y2="162" stroke="${green}" stroke-width="11" stroke-linecap="round"/><line x1="95" y1="120" x2="124" y2="158" stroke="${green}" stroke-width="11" stroke-linecap="round"/><line x1="98" y1="85" x2="74" y2="116" stroke="${green}" stroke-width="9" stroke-linecap="round"/><line x1="98" y1="85" x2="126" y2="108" stroke="${green}" stroke-width="9" stroke-linecap="round"/></svg>`;
  }
  if (id === 'jump') {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="${bg}"/><circle cx="100" cy="48" r="20" fill="${moss}"/><rect x="88" y="70" width="24" height="44" rx="8" fill="${moss}"/><line x1="88" y1="80" x2="56" y2="52" stroke="${moss}" stroke-width="10" stroke-linecap="round"/><line x1="112" y1="80" x2="144" y2="52" stroke="${moss}" stroke-width="10" stroke-linecap="round"/><line x1="92" y1="114" x2="66" y2="155" stroke="${moss}" stroke-width="10" stroke-linecap="round"/><line x1="108" y1="114" x2="134" y2="155" stroke="${moss}" stroke-width="10" stroke-linecap="round"/></svg>`;
  }
  if (id === 'tree') {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="${bg}"/><rect x="90" y="118" width="20" height="52" rx="4" fill="${terracotta}"/><circle cx="100" cy="80" r="42" fill="${green}"/><circle cx="78" cy="94" r="28" fill="${moss}"/><circle cx="122" cy="94" r="28" fill="${moss}"/></svg>`;
  }
  if (id === 'sun') {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="${bg}"/><g stroke="${ochre}" stroke-width="8" stroke-linecap="round"><line x1="100" y1="22" x2="100" y2="42"/><line x1="46" y1="48" x2="60" y2="62"/><line x1="154" y1="48" x2="140" y2="62"/><line x1="24" y1="104" x2="44" y2="104"/><line x1="176" y1="104" x2="156" y2="104"/></g><circle cx="100" cy="106" r="40" fill="${ochre}"/><ellipse cx="100" cy="196" rx="130" ry="58" fill="${green}"/><ellipse cx="40" cy="186" rx="70" ry="38" fill="${moss}"/></svg>`;
  }
  if (id === 'food') {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="${bg}"/><circle cx="78" cy="96" r="18" fill="${terracotta}"/><circle cx="108" cy="86" r="18" fill="${moss}"/><circle cx="132" cy="102" r="16" fill="${ochre}"/><circle cx="96" cy="112" r="16" fill="${ochre}"/><path d="M36 110 H164 A64 52 0 0 1 36 110 Z" fill="${green}"/><rect x="30" y="104" width="140" height="12" rx="6" fill="${green}"/></svg>`;
  }
  if (id === 'bush') {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="${bg}"/><path d="M150 30 A26 26 0 1 0 172 66 A20 20 0 1 1 150 30 Z" fill="${ochre}"/><circle cx="62" cy="130" r="38" fill="${green}"/><circle cx="104" cy="112" r="44" fill="${moss}"/><circle cx="144" cy="134" r="36" fill="${green}"/><rect x="20" y="146" width="160" height="34" rx="17" fill="${green}"/></svg>`;
  }
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="${bg}"/><circle cx="100" cy="100" r="36" fill="${green}" opacity="0.3"/></svg>`;
}

/**
 * Consolidated image assignment with robust onerror fallback
 */
function setImgWithFallback(imgEl, src, fallbackKey) {
  if (!imgEl) return;
  imgEl.onerror = function() {
    this.onerror = null;
    this.src = getPlaceholderSVG(fallbackKey);
  };
  imgEl.src = src || getPlaceholderSVG(fallbackKey);
}

/* ============================================================
   5. UNIFIED AUDIO ENGINE WITH SYNTHESIZED TONE FALLBACK
   ============================================================ */
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Synthesizes a series of harmonic pitches if an audio asset is missing or fails.
 */
function playSynthesizedFallback(frequencies = [440], onDone) {
  try {
    const ctx = getAudioContext();
    const duration = 0.22;
    const now = ctx.currentTime;
    const freqs = Array.isArray(frequencies) && frequencies.length ? frequencies : [440];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * (duration * 0.75));

      gain.gain.setValueAtTime(0.001, now + idx * (duration * 0.75));
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * (duration * 0.75) + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * (duration * 0.75) + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * (duration * 0.75));
      osc.stop(now + idx * (duration * 0.75) + duration);
    });

    const totalDuration = (freqs.length * duration * 0.75 + duration) * 1000;
    if (typeof onDone === 'function') {
      window.setTimeout(onDone, totalDuration);
    }
  } catch (err) {
    console.warn('Web Audio synthesis fallback error:', err);
    if (typeof onDone === 'function') onDone();
  }
}

/**
 * Routes all audio playback through a unified audio manager.
 * Pauses active audio and falls back to Web Audio synthesized tones if unavailable.
 */
function playAudio(url, fallbackFreqs = [440, 554], onDone) {
  stopStoryNarration();

  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }

  if (!url) {
    playSynthesizedFallback(fallbackFreqs, onDone);
    return;
  }

  const audio = new Audio(url);
  currentAudio = audio;

  let finished = false;
  const finish = (fallback = false) => {
    if (finished) return;
    finished = true;
    if (currentAudio === audio) currentAudio = null;
    if (fallback) {
      playSynthesizedFallback(fallbackFreqs, onDone);
    } else if (typeof onDone === 'function') {
      onDone();
    }
  };

  audio.addEventListener('ended', () => finish(false), { once: true });
  audio.addEventListener('error', () => finish(true), { once: true });

  audio.play().catch((err) => {
    console.warn(`Audio playback for "${url}":`, err.message || err);
    finish(true);
  });
}

/* ============================================================
   6. CONSOLIDATED DATA LOOKUPS
   ============================================================ */
function findLessonItem(itemId) {
  return VOCAB.find((item) => item.id === itemId) || null;
}

function getListeningAssessment(itemId) {
  return ASSESSMENT_DATA?.listening_assessment?.items?.find((item) => item.target_lesson_item_id === itemId) || null;
}

function getPronunciationAssessment(itemId) {
  return ASSESSMENT_DATA?.pronunciation_assessment?.items?.find((item) => item.target_lesson_item_id === itemId) || null;
}

function getTargetAudio(item) {
  return item?.full_audio_url || '';
}

/* ============================================================
   7. UNIFIED 3-SLOT CAROUSEL CONTROLLER
   Unified controller for:
     - #picture-carousel (Vocab)
     - #story-preview-carousel (Story Primer / Lake)
     - #pond-reflection-carousel (Story Player / Pond)
   ============================================================ */
function renderThreeSlotCarousel(listEl, items, activeIdx, { loop = true, isStoryScene = false } = {}) {
  if (!listEl || !Array.isArray(items) || items.length === 0) return;
  const cardEls = Array.from(listEl.querySelectorAll('.carousel-card'));
  if (cardEls.length < 3) return;

  const total = items.length;
  const slots = [
    { el: cardEls[0], rawIdx: activeIdx - 1, slot: 'prev' },
    { el: cardEls[1], rawIdx: activeIdx,     slot: 'active' },
    { el: cardEls[2], rawIdx: activeIdx + 1, slot: 'next' }
  ];

  slots.forEach(({ el, rawIdx, slot }) => {
    if (!el) return;
    const boundedIdx = loop ? (rawIdx + total) % total : rawIdx;
    const item = items[boundedIdx];

    el.className = `carousel-card ${slot}${item ? '' : ' empty'}`;
    el.tabIndex = item ? 0 : -1;

    if (item) {
      el.dataset.index = boundedIdx;
      const img = el.querySelector('.carousel-pic');
      if (img) {
        if (isStoryScene) {
          setImgWithFallback(img, item.visual_url, item.placeholder_id || item.id);
        } else {
          setImgWithFallback(img, item.visual_url, item.id);
        }
      }
    }
  });
}

function bindThreeSlotCarousel(listEl, { onStep, onActivate: onAct, onPlay }) {
  if (!listEl) return;

  listEl.addEventListener('click', (e) => {
    if (e.target.closest('.carousel-play-btn')) return;
    const card = e.target.closest('.carousel-card');
    if (!card || card.classList.contains('empty')) return;
    if (card.classList.contains('prev') && onStep) onStep(-1);
    else if (card.classList.contains('next') && onStep) onStep(1);
    else if (card.classList.contains('active') && onAct) onAct(Number(card.dataset.index));
  });

  listEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && onStep) onStep(-1);
    if (e.key === 'ArrowRight' && onStep) onStep(1);
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.carousel-card');
      if (!card || card.classList.contains('empty')) return;
      e.preventDefault();
      if (card.classList.contains('prev') && onStep) onStep(-1);
      else if (card.classList.contains('next') && onStep) onStep(1);
      else if (card.classList.contains('active')) {
        if (onPlay) onPlay();
        else if (onAct) onAct(Number(card.dataset.index));
      }
    }
  });

  const playBtn = listEl.querySelector('.carousel-play-btn');
  if (playBtn && onPlay) {
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      playBtn.classList.add('playing');
      setTimeout(() => playBtn.classList.remove('playing'), 900);
      onPlay();
    });
  }
}

/* ============================================================
   8. VOCABULARY STAGE RENDERING & BREAKDOWN
   ============================================================ */
const pictureCarousel = document.getElementById('picture-carousel');
const catBtns         = Array.from(document.querySelectorAll('.breakdown-category'));
const phonemePanel    = document.getElementById('phoneme-panel');
const syllablePanel   = document.getElementById('syllable-panel');
const tonePanel       = document.getElementById('tone-panel');

function consonantSVG() {
  return `<svg viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="17" cy="17" r="15" fill="#C86D51"/>
    <circle cx="17" cy="17" r="7"  fill="rgba(255,255,255,0.30)"/>
  </svg>`;
}

function vowelSVG() {
  return `<svg viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <polygon points="17,2 32,32 2,32" fill="#52B788"/>
    <polygon points="17,12 26,30 8,30" fill="rgba(255,255,255,0.30)"/>
  </svg>`;
}

function renderBreakdown() {
  if (!VOCAB || VOCAB.length === 0) return;
  const word = VOCAB[activeIndex];
  if (!word) return;

  if (phonemePanel) {
    phonemePanel.innerHTML = '';
    word.phonemes.forEach((ph) => {
      const li = document.createElement('li');
      li.className = `category-item phoneme-item ${ph.kind}`;
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      li.setAttribute('aria-label', ph.kind);
      li.dataset.audioUrl = ph.audio_url || '';
      li.innerHTML = ph.kind === 'consonant' ? consonantSVG() : vowelSVG();
      phonemePanel.appendChild(li);
    });
  }

  if (syllablePanel) {
    syllablePanel.innerHTML = '';
    word.syllables.forEach((syl) => {
      const li = document.createElement('li');
      li.className = 'category-item syllable-item';
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      li.setAttribute('aria-label', 'Syllable');
      li.dataset.audioUrl = syl.audio_url || '';
      li.style.width = `${syl.width_px}px`;
      syllablePanel.appendChild(li);
    });
  }

  if (tonePanel) {
    tonePanel.innerHTML = '';
    word.tones.forEach((tone) => {
      const li = document.createElement('li');
      li.className = `category-item tone-item ${tone.style || 'ring'}`;
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      li.setAttribute('aria-label', 'Tone');
      li.dataset.audioUrl = tone.audio_url || '';
      tonePanel.appendChild(li);
    });
  }
}

function setActiveCategory(cat) {
  activeCategory = cat;
  catBtns.forEach((btn) => {
    const isTarget = btn.dataset.category === cat;
    btn.classList.toggle('active', isTarget);
    btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
  });

  const panelMap = { phoneme: phonemePanel, syllable: syllablePanel, tone: tonePanel };
  Object.values(panelMap).forEach((p) => p && p.classList.remove('active'));
  if (panelMap[cat]) panelMap[cat].classList.add('active');
}

function rotateVocab(newIndex) {
  if (!VOCAB || VOCAB.length === 0) return;
  activeIndex = (newIndex + VOCAB.length) % VOCAB.length;
  renderThreeSlotCarousel(pictureCarousel, VOCAB, activeIndex, { loop: true });
  renderBreakdown();
  updateActiveWordPronunciation();
  markWordExplored(VOCAB[activeIndex].id);
  playAudio(VOCAB[activeIndex].full_audio_url);
}

function attachShapeListeners(panel) {
  if (!panel) return;
  const triggerShape = (item) => {
    if (!item || !item.dataset.audioUrl) return;
    markWordExplored(VOCAB[activeIndex].id);
    playAudio(item.dataset.audioUrl);
    item.classList.remove('popping');
    void item.offsetWidth;
    item.classList.add('popping');
    item.addEventListener('animationend', () => item.classList.remove('popping'), { once: true });
  };

  onActivate(panel, (e) => {
    const item = e.target.closest('[data-audio-url]');
    triggerShape(item);
  });
}

/* ============================================================
   9. WAVEFORM ANALYSIS & RECORDING
   ============================================================ */
const pronTarget              = document.getElementById('pronunciation-target');
const pronTargetSoundwave     = document.getElementById('pronunciation-target-soundwave');
const pronPractice            = document.getElementById('pronunciation-practice');
const pronPracticeSoundwave   = document.getElementById('pronunciation-practice-soundwave');
const recordBtn               = document.getElementById('pronunciation-record-btn');

const userReviewSoundwave     = document.getElementById('user-review-soundwave');
const userReviewIcon          = document.getElementById('user-review-icon-container');
const targetReviewSoundwave   = document.getElementById('target-review-soundwave');
const targetReviewIcon        = document.getElementById('target-review-icon-container');
const resultsBadge            = document.getElementById('results-badge');

let mediaRecorder   = null;
let recordedChunks  = [];
let recordStream    = null;
let recordTimeout   = null;
let liveAnalyser    = null;
let liveAnimId      = null;

function renderWaveformBars(container, peaks, barClass = 'target-bar') {
  if (!container) return;
  container.innerHTML = '';
  const count = (peaks && peaks.length) ? peaks.length : NUM_WAVE_BARS;
  for (let i = 0; i < count; i++) {
    const bar = document.createElement('div');
    bar.className = `wave-bar ${barClass}`;
    const heightPercent = peaks && peaks[i] !== undefined
      ? Math.max(14, Math.min(100, Math.round(peaks[i] * 100)))
      : 14;
    bar.style.height = `${heightPercent}%`;
    container.appendChild(bar);
  }
}

function pulseWaveform(container) {
  if (!container) return;
  container.classList.remove('playing');
  void container.offsetWidth;
  container.classList.add('playing');
  setTimeout(() => container.classList.remove('playing'), 1400);
}

function extractPeaks(audioBuffer, numBars = NUM_WAVE_BARS) {
  const channelData = audioBuffer.getChannelData(0);
  const step = Math.floor(channelData.length / numBars);
  const rawPeaks = [];
  let maxPeak = 0;

  for (let i = 0; i < numBars; i++) {
    const start = i * step;
    const end = Math.min(start + step, channelData.length);
    let peak = 0;
    for (let j = start; j < end; j++) {
      const val = Math.abs(channelData[j]);
      if (val > peak) peak = val;
    }
    rawPeaks.push(peak);
    if (peak > maxPeak) maxPeak = peak;
  }

  const norm = maxPeak > 0 ? maxPeak : 1;
  return rawPeaks.map((p) => Math.max(0.14, p / norm));
}

function generateSyntheticPeaks(numBars = NUM_WAVE_BARS) {
  const peaks = [];
  for (let i = 0; i < numBars; i++) {
    const progress = i / (numBars - 1);
    const envelope = Math.sin(progress * Math.PI);
    const jitter = 0.65 + Math.sin(i * 1.4) * 0.35;
    peaks.push(Math.max(0.16, Math.min(1.0, envelope * jitter)));
  }
  return peaks;
}

async function loadWaveformPeaks(audioUrl) {
  if (!audioUrl) return null;
  if (targetWaveforms[audioUrl]) return targetWaveforms[audioUrl];
  try {
    const response = await fetch(audioUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const ctx = getAudioContext();
    const decoded = await ctx.decodeAudioData(await response.arrayBuffer());
    const peaks = extractPeaks(decoded, NUM_WAVE_BARS);
    targetWaveforms[audioUrl] = peaks;
    return peaks;
  } catch (err) {
    console.warn(`Waveform decode fallback for "${audioUrl}":`, err.message || err);
    const synthetic = generateSyntheticPeaks(NUM_WAVE_BARS);
    targetWaveforms[audioUrl] = synthetic;
    return synthetic;
  }
}

function compareWaveformPeaks(attempt, target) {
  if (!attempt || !target || attempt.length !== target.length) return null;
  const difference = attempt.reduce((total, peak, index) => total + Math.abs(peak - target[index]), 0) / attempt.length;
  return Math.max(0, 1 - difference);
}

function updateReviewBadge(matches) {
  if (!resultsBadge) return;
  resultsBadge.classList.toggle('needs-review', !matches);
  const svg = resultsBadge.querySelector('.results-match-svg');
  if (!svg) return;
  svg.innerHTML = matches
    ? '<circle cx="30" cy="30" r="24" fill="#52B788"/><polyline points="19,31 27,39 42,22" fill="none" stroke="#F7F4EB" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<circle cx="30" cy="30" r="24" fill="#E09F3E"/><circle cx="21" cy="30" r="3" fill="#F7F4EB"/><circle cx="30" cy="30" r="3" fill="#F7F4EB"/><circle cx="39" cy="30" r="3" fill="#F7F4EB"/>';
  resultsBadge.setAttribute('aria-label', matches ? 'Sounds align' : 'Sounds differ');
}

function encodeWAV(samples, sampleRate = 16000) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  function writeString(offset, str) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return buffer;
}

function visualizeLivePractice() {
  if (!liveAnalyser || !mediaRecorder || mediaRecorder.state !== 'recording') return;
  const dataArray = new Uint8Array(liveAnalyser.frequencyBinCount);
  liveAnalyser.getByteFrequencyData(dataArray);

  const bars = pronPracticeSoundwave?.querySelectorAll('.wave-bar') || [];
  if (bars.length > 0) {
    const step = Math.max(1, Math.floor(dataArray.length / bars.length));
    bars.forEach((bar, i) => {
      const val = dataArray[i * step] || 0;
      const heightPercent = Math.max(14, Math.round((val / 255) * 100));
      bar.style.height = `${heightPercent}%`;
    });
  }
  liveAnimId = requestAnimationFrame(visualizeLivePractice);
}

async function finishRecordingProcessing() {
  if (recordedChunks.length === 0) return;
  try {
    const rawBlob = new Blob(recordedChunks, { type: (mediaRecorder && mediaRecorder.mimeType) || 'audio/webm' });
    const arrayBuffer = await rawBlob.arrayBuffer();
    const ctx = getAudioContext();
    const decodedBuffer = await ctx.decodeAudioData(arrayBuffer);

    const targetSampleRate = 16000;
    const targetLength = Math.max(1, Math.ceil(decodedBuffer.duration * targetSampleRate));
    const offlineCtx = new OfflineAudioContext(1, targetLength, targetSampleRate);

    const source = offlineCtx.createBufferSource();
    source.buffer = decodedBuffer;
    source.connect(offlineCtx.destination);
    source.start(0);

    const resampledBuffer = await offlineCtx.startRendering();
    const monoChannel = resampledBuffer.getChannelData(0);

    const wavBuffer = encodeWAV(monoChannel, targetSampleRate);
    const wavBlob = new Blob([wavBuffer], { type: 'audio/wav' });
    const recordedAudioUrl = URL.createObjectURL(wavBlob);

    const peaks = extractPeaks(resampledBuffer, NUM_WAVE_BARS);
    const currentWord = VOCAB[activeIndex];
    userRecordings[currentWord.id] = { audioUrl: recordedAudioUrl, wavBlob: wavBlob, peaks: peaks };

    const targetPeaks = await loadWaveformPeaks(currentWord.full_audio_url);
    const match = compareWaveformPeaks(peaks, targetPeaks);
    if (match !== null) {
      pronunciationScores.push(match);
      const averageMatch = pronunciationScores.reduce((sum, score) => sum + score, 0) / pronunciationScores.length;
      setProgress(pronFill, pronIndicator, averageMatch);
      if (pronSideFill) pronSideFill.style.height = `${averageMatch * 100}%`;
      updateReviewBadge(match >= 0.82);
    }

    renderWaveformBars(pronPracticeSoundwave, peaks, 'practice-bar');
    renderWaveformBars(userReviewSoundwave, peaks, 'practice-bar');

    playAudio(recordedAudioUrl);
    pulseWaveform(pronPracticeSoundwave);
    handlePronunciationRecorded();
  } catch (err) {
    console.warn('Error processing recording audio buffer:', err);
  }
}

async function startRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.warn('getUserMedia not supported in this environment');
    return;
  }
  const ctx = getAudioContext();
  recordStream = await navigator.mediaDevices.getUserMedia({ audio: true });

  const source = ctx.createMediaStreamSource(recordStream);
  liveAnalyser = ctx.createAnalyser();
  liveAnalyser.fftSize = 64;
  source.connect(liveAnalyser);

  renderWaveformBars(pronPracticeSoundwave, null, 'practice-bar');
  recordedChunks = [];
  let options = {};
  if (typeof MediaRecorder !== 'undefined') {
    if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
      options = { mimeType: 'audio/webm;codecs=opus' };
    } else if (MediaRecorder.isTypeSupported('audio/webm')) {
      options = { mimeType: 'audio/webm' };
    } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
      options = { mimeType: 'audio/ogg;codecs=opus' };
    }
  }

  mediaRecorder = new MediaRecorder(recordStream, options);
  mediaRecorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) recordedChunks.push(e.data);
  };

  mediaRecorder.onstop = async () => {
    if (recordTimeout) { clearTimeout(recordTimeout); recordTimeout = null; }
    if (liveAnimId) { cancelAnimationFrame(liveAnimId); liveAnimId = null; }
    if (recordStream) {
      recordStream.getTracks().forEach((track) => track.stop());
      recordStream = null;
    }
    if (recordBtn) recordBtn.classList.remove('recording');
    await finishRecordingProcessing();
  };

  mediaRecorder.start();
  if (recordBtn) recordBtn.classList.add('recording');
  visualizeLivePractice();

  recordTimeout = setTimeout(() => {
    if (mediaRecorder && mediaRecorder.state === 'recording') mediaRecorder.stop();
  }, 3500);
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
  }
}

function updateActiveWordPronunciation() {
  if (!VOCAB || VOCAB.length === 0) return;
  const currentWord = VOCAB[activeIndex];
  const mockAttemptUrl = getPronunciationAssessment(currentWord.id)?.mock_attempt_audio_url;
  const recording = userRecordings[currentWord.id];

  (async () => {
    const targetPeaks = await loadWaveformPeaks(currentWord.full_audio_url);
    if (VOCAB[activeIndex]?.id !== currentWord.id) return;
    if (targetPeaks) {
      renderWaveformBars(pronTargetSoundwave, targetPeaks, 'target-bar');
      renderWaveformBars(targetReviewSoundwave, targetPeaks, 'target-bar');
    }

    let attemptPeaks = recording?.peaks || null;
    if (!attemptPeaks && mockAttemptUrl) {
      attemptPeaks = await loadWaveformPeaks(mockAttemptUrl);
      if (VOCAB[activeIndex]?.id !== currentWord.id) return;
    }
    renderWaveformBars(pronPracticeSoundwave, attemptPeaks, 'practice-bar');
    renderWaveformBars(userReviewSoundwave, attemptPeaks, 'practice-bar');

    const similarity = compareWaveformPeaks(attemptPeaks, targetPeaks);
    if (similarity !== null) {
      setProgress(pronFill, pronIndicator, similarity);
      if (pronSideFill) pronSideFill.style.height = `${similarity * 100}%`;
      updateReviewBadge(similarity >= 0.82);
    } else {
      updateReviewBadge(false);
    }
  })();
}

/* ============================================================
   10. STORY PREVIEW & STORY PLAYER
   ============================================================ */
const previewCarousel      = document.getElementById('story-preview-carousel');
const storyStage           = document.getElementById('story-stage');
const storyStagePic        = document.querySelector('.story-stage-pic');
const storyStagePlayBtn    = document.querySelector('.story-card-play-btn');
const storyScenePrevBtn    = document.querySelector('.story-scene-prev');
const storySceneNextBtn    = document.querySelector('.story-scene-next');
const pondCarousel         = document.getElementById('pond-reflection-carousel');
const storySentenceTrack   = document.getElementById('story-sentence-track');

let narrationVoice = null;
const NARRATION_VOICE_PREFS = [/natural/i, /online/i, /google/i, /neural/i, /premium|enhanced/i, /samantha|aria|jenny|guy/i];

function pickNarrationVoice() {
  if (!('speechSynthesis' in window)) return;
  const lang = (STORY.narration.lang || 'en-US').toLowerCase();
  const base = lang.split('-')[0];
  const voices = window.speechSynthesis.getVoices();
  const exact = voices.filter((v) => v.lang.toLowerCase().replace('_', '-') === lang);
  const sameBase = voices.filter((v) => v.lang.toLowerCase().startsWith(base));
  const pool = exact.length ? exact : sameBase;
  if (!pool.length) return;
  for (const pref of NARRATION_VOICE_PREFS) {
    const match = pool.find((v) => pref.test(v.name));
    if (match) { narrationVoice = match; return; }
  }
  narrationVoice = pool.find((v) => v.default) || pool[0];
}

if ('speechSynthesis' in window) {
  pickNarrationVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', pickNarrationVoice);
}

function stopStoryNarration() {
  storyNarrationToken += 1;
  if (storyClip) {
    storyClip.pause();
    storyClip = null;
  }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  storyStage?.classList.remove('narrating');
  storySentenceTrack?.querySelectorAll('.speaking').forEach((dot) => dot.classList.remove('speaking'));
}

function speakSentence(text) {
  return new Promise((resolve) => {
    if (!text || !('speechSynthesis' in window)) { resolve(); return; }
    const utterance = new SpeechSynthesisUtterance(text);
    if (!narrationVoice) pickNarrationVoice();
    if (narrationVoice) utterance.voice = narrationVoice;
    utterance.lang = narrationVoice?.lang || STORY.narration.lang;
    utterance.rate = STORY.narration.rate;
    const safety = window.setTimeout(resolve, 2500 + text.length * 120);
    const done = () => { window.clearTimeout(safety); resolve(); };
    utterance.onend = done;
    utterance.onerror = done;
    window.speechSynthesis.speak(utterance);
  });
}

function playSentenceClip(sentence) {
  if (!sentence) return Promise.resolve();
  if (!sentence.audio_url) return speakSentence(sentence.text);
  return new Promise((resolve) => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    const clip = new Audio(sentence.audio_url);
    currentAudio = clip;
    storyClip = clip;
    let settled = false;
    const finish = (useSpeech) => {
      if (settled) return;
      settled = true;
      if (useSpeech) speakSentence(sentence.text).then(resolve);
      else resolve();
    };
    clip.addEventListener('ended', () => finish(false), { once: true });
    clip.addEventListener('error', () => finish(true), { once: true });
    clip.play().catch(() => finish(true));
  });
}

async function narrateScene(sceneIdx, fromSentence = 0, onlyOne = false) {
  stopStoryNarration();
  const token = storyNarrationToken;
  const scene = STORY.scenes[sceneIdx];
  if (!scene || scene.sentences.length === 0) return;
  const dots = storySentenceTrack ? Array.from(storySentenceTrack.children) : [];
  const last = onlyOne ? fromSentence : scene.sentences.length - 1;
  storyStage?.classList.add('narrating');

  for (let i = fromSentence; i <= last; i += 1) {
    if (token !== storyNarrationToken) return;
    dots.forEach((dot, dotIdx) => dot.classList.toggle('speaking', dotIdx === i));
    await playSentenceClip(scene.sentences[i]);
    if (token !== storyNarrationToken) return;
    dots[i]?.classList.remove('speaking');
    dots[i]?.classList.add('heard');
    if (i < last) await wait(300);
  }
  if (token === storyNarrationToken) storyStage?.classList.remove('narrating');
}

function renderStoryPreview() {
  renderThreeSlotCarousel(previewCarousel, STORY.scenes, previewIndex, { loop: true, isStoryScene: true });
}

function markScenePreviewed(sceneIdx) {
  previewedScenes.add(sceneIdx);
  if (previewedScenes.size >= 3) unlockNextButton(primerNextBtn);
}

function playSceneTeaser(sceneIdx) {
  const scene = STORY.scenes[sceneIdx];
  if (!scene) return;
  markScenePreviewed(sceneIdx);
  if (scene.teaser_audio_url) {
    playAudio(scene.teaser_audio_url);
    return;
  }
  stopStoryNarration();
  playSentenceClip(scene.sentences[0]);
}

function rotatePreview(newIndex) {
  const total = STORY.scenes.length;
  previewIndex = (newIndex + total) % total;
  renderStoryPreview();
  playSceneTeaser(previewIndex);
}

function renderSentenceTrack() {
  if (!storySentenceTrack) return;
  const scene = STORY.scenes[storyIndex];
  storySentenceTrack.innerHTML = '';
  (scene?.sentences || []).forEach((sentence, sentenceIdx) => {
    const li = document.createElement('li');
    li.className = 'story-sentence-dot';
    li.setAttribute('role', 'button');
    li.setAttribute('tabindex', '0');
    li.setAttribute('aria-label', 'Play sentence');
    li.dataset.sentenceIndex = sentenceIdx;
    storySentenceTrack.appendChild(li);
  });
}

function showStoryScene(sceneIdx, narrate = true) {
  storyIndex = Math.max(0, Math.min(STORY.scenes.length - 1, sceneIdx));
  const scene = STORY.scenes[storyIndex];

  // Update main story stage upper card
  if (storyStagePic && scene) {
    setImgWithFallback(storyStagePic, scene.visual_url, scene.placeholder_id || scene.id);
  }

  // Update lower pond reflection carousel
  renderThreeSlotCarousel(pondCarousel, STORY.scenes, storyIndex, { loop: false, isStoryScene: true });
  renderSentenceTrack();

  // Update step navigation buttons for linear scene stepping
  if (storyScenePrevBtn) {
    storyScenePrevBtn.disabled = storyIndex === 0;
    storyScenePrevBtn.setAttribute('aria-disabled', storyIndex === 0 ? 'true' : 'false');
  }
  if (storySceneNextBtn) {
    storySceneNextBtn.disabled = storyIndex >= STORY.scenes.length - 1;
    storySceneNextBtn.setAttribute('aria-disabled', storyIndex >= STORY.scenes.length - 1 ? 'true' : 'false');
  }

  viewedStoryScenes.add(storyIndex);
  if (viewedStoryScenes.size >= STORY.scenes.length) unlockNextButton(storyNextBtn);
  if (narrate) narrateScene(storyIndex);
}

/* ============================================================
   11. ASSESSMENT & DIAGNOSTIC FLOW
   ============================================================ */
const stageNavDots           = Array.from(document.querySelectorAll('.stage-nav-dot'));
const listeningStage         = document.getElementById('listening-test');
const listeningPrompt        = listeningStage?.querySelector('.listening-question');
const listeningChoices       = listeningStage ? Array.from(listeningStage.querySelectorAll('.listening-choice')) : [];
const listeningConfirmBtn    = listeningStage?.querySelector('.listening-confirm-btn');
const hearingFill            = document.getElementById('hearing-progress-fill');
const pronFill               = document.getElementById('pronunciation-progress-fill');
const hearingSideFill        = document.querySelector('.hearing-side-fill');
const pronSideFill           = document.querySelector('.pronunciation-side-fill');
const hearingIndicator       = document.querySelector('#hearing-progress-container .progress-indicator');
const pronIndicator          = document.querySelector('#pronunciation-progress-container .progress-indicator');

const primerNextBtn          = document.querySelector('.story-primer-next-btn');
const vocabNextBtn           = document.querySelector('.vocab-next-btn');
const storyNextBtn           = document.querySelector('.story-next-btn');
const reviewNextBtn          = document.querySelector('.review-next-btn');
const diagnosticRestartBtn   = document.querySelector('.diagnostic-restart-btn');

function setProgress(fill, indicator, score) {
  const percent = Math.max(0, Math.min(100, Math.round(score * 100)));
  if (fill) fill.style.height = `${percent}%`;
  if (indicator) indicator.style.bottom = `${percent}%`;
}

function updateStageDots() {
  const currentStageId = STAGE_IDS[currentStageIdx];
  stageNavDots.forEach((dot) => {
    const targetId = dot.dataset.target;
    const targetIdx = STAGE_IDS.indexOf(targetId);
    dot.classList.toggle('active', targetId === currentStageId);
    dot.classList.toggle('completed', targetIdx >= 0 && targetIdx < currentStageIdx);
    dot.setAttribute('aria-current', targetId === currentStageId ? 'step' : 'false');
  });
}

function unlockNextButton(btn) {
  if (!btn) return;
  btn.disabled = false;
  btn.setAttribute('aria-disabled', 'false');
  btn.classList.add('unlocked');
}

function lockNextButton(btn) {
  if (!btn) return;
  btn.disabled = true;
  btn.setAttribute('aria-disabled', 'true');
  btn.classList.remove('unlocked');
}

function goToStage(stageId) {
  const nextIndex = STAGE_IDS.indexOf(stageId);
  if (nextIndex < 0) return;
  stopStoryNarration();
  currentStageIdx = nextIndex;

  STAGE_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('active');
      el.classList.toggle('flow-active', id === stageId);
    }
  });

  if (stageId === 'test-review-wrapper') reviewNextBtn?.classList.add('unlocked');
  if (stageId === 'diagnostic-stage') diagnosticRestartBtn?.classList.add('unlocked');
  updateStageDots();

  if (stageId === 'story-primer') renderStoryPreview();
  if (stageId === 'story-stage') showStoryScene(storyIndex);
  if (stageId === 'listening-test') startListeningRound();
  if (stageId === 'pronunciation-test') startPronunciationRound();
  if (stageId === 'diagnostic-stage') startDiagnosticOverview();
  if (stageId === 'test-review-wrapper') updateActiveWordPronunciation();
}

function markWordExplored(wordId) {
  if (!wordId) return;
  exploredWords.add(wordId);
  if (exploredWords.size >= 3) unlockNextButton(vocabNextBtn);
}

function startListeningRound() {
  const primed = Array.from(exploredWords);
  listeningRoundWords = (primed.length >= 3 ? primed : VOCAB.map((word) => word.id)).slice(0, 3);
  listeningRoundIndex = 0;
  listeningTrialsCompleted = 0;
  hearingResults.length = 0;
  hearingPromptStartedAt = 0;
  listeningChoiceLocked = true;
  listeningStage?.classList.remove('round-complete');
  listeningChoices.forEach((choice) => choice.classList.remove('correct', 'incorrect', 'selected', 'previewed'));
  listeningChoices.forEach((choice) => choice.setAttribute('aria-pressed', 'false'));
  if (listeningConfirmBtn) listeningConfirmBtn.hidden = true;
  setProgress(hearingFill, hearingIndicator, 0);
  if (hearingSideFill) hearingSideFill.style.height = '0%';
  startListeningTrial();
}

function startListeningTrial() {
  const word = findLessonItem(listeningRoundWords[listeningRoundIndex]);
  if (!word) return;
  const assessment = getListeningAssessment(word.id);
  const target = { id: 'target', isTarget: true, audioUrl: getTargetAudio(word) };
  const distractorSpec = assessment?.choices?.find((choice) => choice.kind === 'distractor');
  const foil = distractorSpec
    ? { id: distractorSpec.id, isTarget: false, audioUrl: distractorSpec.audio_url }
    : { id: 'foil', isTarget: false, audioUrl: getTargetAudio(VOCAB[(activeIndex + 1) % VOCAB.length]) };
  listeningOffer = Math.random() < 0.5 ? [target, foil] : [foil, target];
  listeningOfferWordId = word.id;
  listeningCorrectChoiceId = assessment?.correct_choice_id || 'target';
  hearingPromptSide = listeningOffer.findIndex((choice) => choice.isTarget);
  listeningChoiceLocked = false;
  listeningSelectedSide = null;
  listeningChoices.forEach((choice) => choice.classList.remove('correct', 'incorrect', 'selected', 'previewed'));
  listeningChoices.forEach((choice) => choice.setAttribute('aria-pressed', 'false'));
  if (listeningConfirmBtn) listeningConfirmBtn.hidden = true;
  hearingPromptStartedAt = performance.now();
  playAudio(getTargetAudio(word));
  listeningPrompt?.classList.add('playing');
  pulseWaveform(listeningPrompt);
}

function completeListeningTrial(choice, side) {
  if (listeningChoiceLocked || !hearingPromptStartedAt || listeningSelectedSide !== side) return;
  const selected = listeningOffer[side];
  if (!selected) return;
  listeningChoiceLocked = true;
  if (listeningConfirmBtn) listeningConfirmBtn.hidden = true;
  playAudio(selected.audioUrl);
  const correct = selected.id === listeningCorrectChoiceId && side === hearingPromptSide;
  choice.classList.remove('correct', 'incorrect', 'selected');
  choice.classList.add(correct ? 'correct' : 'incorrect', 'selected');
  hearingResults.push({ correct, latency: performance.now() - hearingPromptStartedAt });
  hearingPromptStartedAt = 0;
  listeningTrialsCompleted += 1;

  const accuracy = hearingResults.filter((result) => result.correct).length / hearingResults.length;
  setProgress(hearingFill, hearingIndicator, accuracy);
  if (hearingSideFill) hearingSideFill.style.height = `${accuracy * 100}%`;

  if (listeningTrialsCompleted >= 3) {
    listeningStage?.classList.add('round-complete');
    window.setTimeout(() => goToStage('pronunciation-test'), 700);
    return;
  }
  window.setTimeout(() => {
    choice.classList.remove('correct', 'incorrect', 'selected');
    listeningRoundIndex += 1;
    startListeningTrial();
  }, 700);
}

function setActiveWordById(wordId, playTarget = false) {
  const nextIndex = VOCAB.findIndex((word) => word.id === wordId);
  if (nextIndex < 0) return;
  activeIndex = nextIndex;
  renderThreeSlotCarousel(pictureCarousel, VOCAB, activeIndex, { loop: true });
  renderBreakdown();
  updateActiveWordPronunciation();
  if (playTarget) playAudio(getTargetAudio(VOCAB[activeIndex]));
}

function startPronunciationRound() {
  const primed = Array.from(exploredWords);
  pronunciationRoundWords = (primed.length >= 2 ? primed : VOCAB.map((word) => word.id)).slice(0, 2);
  pronunciationRoundIndex = 0;
  pronunciationTrialsCompleted = 0;
  pronunciationScores.length = 0;
  if (pronFill) pronFill.style.height = '0%';
  setProgress(null, pronIndicator, 0);
  if (pronSideFill) pronSideFill.style.height = '0%';
  setActiveWordById(pronunciationRoundWords[0], true);
}

function handlePronunciationRecorded() {
  if (STAGE_IDS[currentStageIdx] !== 'pronunciation-test') return;
  pronunciationTrialsCompleted += 1;
  if (pronunciationTrialsCompleted >= 2) {
    window.setTimeout(() => goToStage('test-review-wrapper'), 850);
    return;
  }
  window.setTimeout(() => {
    pronunciationRoundIndex += 1;
    setActiveWordById(pronunciationRoundWords[pronunciationRoundIndex], true);
  }, 750);
}

function startDiagnosticOverview() {
  const hearingAccuracy = hearingResults.length
    ? hearingResults.filter((result) => result.correct).length / hearingResults.length
    : 0;
  const pronunciationMatch = pronunciationScores.length
    ? pronunciationScores.reduce((sum, score) => sum + score, 0) / pronunciationScores.length
    : 0;
  setProgress(hearingFill, hearingIndicator, hearingAccuracy);
  setProgress(pronFill, pronIndicator, pronunciationMatch);
  if (hearingSideFill) hearingSideFill.style.height = `${hearingAccuracy * 100}%`;
  if (pronSideFill) pronSideFill.style.height = `${pronunciationMatch * 100}%`;
}

function restartLessonFlow() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  Object.values(userRecordings).forEach((recording) => URL.revokeObjectURL(recording.audioUrl));
  Object.keys(userRecordings).forEach((wordId) => delete userRecordings[wordId]);
  exploredWords.clear();
  hearingResults.length = 0;
  pronunciationScores.length = 0;
  listeningTrialsCompleted = 0;
  pronunciationTrialsCompleted = 0;
  activeIndex = 0;
  previewIndex = 0;
  storyIndex = 0;
  previewedScenes.clear();
  viewedStoryScenes.clear();
  lockNextButton(primerNextBtn);
  lockNextButton(vocabNextBtn);
  lockNextButton(storyNextBtn);
  reviewNextBtn?.classList.remove('unlocked');
  diagnosticRestartBtn?.classList.remove('unlocked');
  renderThreeSlotCarousel(pictureCarousel, VOCAB, activeIndex, { loop: true });
  renderBreakdown();
  setActiveCategory('phoneme');
  setProgress(hearingFill, hearingIndicator, 0);
  setProgress(pronFill, pronIndicator, 0);
  if (hearingSideFill) hearingSideFill.style.height = '0%';
  if (pronSideFill) pronSideFill.style.height = '0%';
  updateReviewBadge(false);
  updateActiveWordPronunciation();
  goToStage('story-primer');
}

/* ============================================================
   12. EVENT WIRING & UPDATE #3 SCREENS
   ============================================================ */
function setupMainMenuAndLanguage() {
  const mainMenu = document.getElementById('main-menu');
  const englishOrbs = Array.from(document.querySelectorAll('#main-menu-wrapper .orb-en'));
  englishOrbs.forEach((orb) => {
    onActivate(orb, () => {
      mainMenu?.classList.remove('active');
      goToStage(orb.dataset.nextStage || 'language-selection-wrapper');
    });
  });

  const seedTray = document.getElementById('language-seed-tray');
  const seedTemplate = seedTray?.querySelector('.language-seed-template');
  if (seedTray && seedTemplate && seedTray.children.length <= 1) {
    const clone = seedTemplate.content ? seedTemplate.content.cloneNode(true) : null;
    if (clone) {
      const seedWrapper = clone.querySelector('.language-seed-wrapper');
      const seedImg = clone.querySelector('.language-seed-img');
      const seedLabel = clone.querySelector('.language-seed-label');

      if (seedWrapper) {
        onActivate(seedWrapper, () => {
          seedWrapper.classList.add('playing');
          playAudio('audio/cat.mp3', [523, 659, 784], () => {
            seedWrapper.classList.remove('playing');
            if (seedLabel) {
              seedLabel.textContent = 'English';
              seedLabel.removeAttribute('aria-hidden');
            }
          });
        });
      }
      seedTray.appendChild(clone);
    }
  }

  const plantingArea = document.getElementById('planting-area');
  if (plantingArea) {
    onActivate(plantingArea, () => goToStage('story-primer'));
  }
}

function setupVocabEvents() {
  bindThreeSlotCarousel(pictureCarousel, {
    onStep: (dir) => rotateVocab(activeIndex + dir),
    onPlay: () => {
      markWordExplored(VOCAB[activeIndex].id);
      playAudio(VOCAB[activeIndex].full_audio_url);
    }
  });

  catBtns.forEach((btn) => {
    onActivate(btn, () => setActiveCategory(btn.dataset.category));
  });

  attachShapeListeners(phonemePanel);
  attachShapeListeners(syllablePanel);
  attachShapeListeners(tonePanel);
}

function setupStoryEvents() {
  bindThreeSlotCarousel(previewCarousel, {
    onStep: (dir) => rotatePreview(previewIndex + dir),
    onActivate: () => playSceneTeaser(previewIndex),
    onPlay: () => playSceneTeaser(previewIndex)
  });

  bindThreeSlotCarousel(pondCarousel, {
    onStep: (dir) => {
      const target = storyIndex + dir;
      if (target >= 0 && target < STORY.scenes.length) showStoryScene(target);
    },
    onActivate: () => narrateScene(storyIndex),
    onPlay: () => narrateScene(storyIndex)
  });

  if (storyStagePlayBtn) {
    onActivate(storyStagePlayBtn, (e) => {
      e.stopPropagation();
      storyStagePlayBtn.classList.add('playing');
      setTimeout(() => storyStagePlayBtn.classList.remove('playing'), 900);
      narrateScene(storyIndex);
    });
  }

  if (storyScenePrevBtn) {
    onActivate(storyScenePrevBtn, () => {
      if (storyIndex > 0) showStoryScene(storyIndex - 1);
    });
  }

  if (storySceneNextBtn) {
    onActivate(storySceneNextBtn, () => {
      if (storyIndex < STORY.scenes.length - 1) showStoryScene(storyIndex + 1);
    });
  }

  const replaySentence = (e) => {
    const dot = e.target.closest('.story-sentence-dot');
    if (!dot) return;
    narrateScene(storyIndex, Number(dot.dataset.sentenceIndex), true);
  };
  onActivate(storySentenceTrack, replaySentence);
}

function setupPronunciationAndReviewEvents() {
  function playTargetAudioEvent(e) {
    if (e) e.stopPropagation();
    const currentWord = VOCAB[activeIndex];
    playAudio(getTargetAudio(currentWord));
  }

  function playUserAudioEvent(e, section) {
    if (e) e.stopPropagation();
    const currentWord = VOCAB[activeIndex];
    const rec = userRecordings[currentWord.id];
    if (rec && rec.audioUrl) {
      playAudio(rec.audioUrl);
      pulseWaveform(section === 'review' ? userReviewSoundwave : pronPracticeSoundwave);
    } else {
      const mockAttempt = getPronunciationAssessment(currentWord.id)?.mock_attempt_audio_url;
      if (mockAttempt) {
        playAudio(mockAttempt);
        pulseWaveform(section === 'review' ? userReviewSoundwave : pronPracticeSoundwave);
      } else {
        playTargetAudioEvent();
        pulseWaveform(section === 'review' ? targetReviewSoundwave : pronTargetSoundwave);
      }
    }
  }

  if (pronTarget) {
    onActivate(pronTarget, (e) => {
      playTargetAudioEvent(e);
      pulseWaveform(pronTargetSoundwave);
    });
  }
  if (targetReviewIcon) {
    onActivate(targetReviewIcon, (e) => {
      playTargetAudioEvent(e);
      pulseWaveform(targetReviewSoundwave);
    });
  }
  if (targetReviewSoundwave) {
    onActivate(targetReviewSoundwave, (e) => {
      playTargetAudioEvent(e);
      pulseWaveform(targetReviewSoundwave);
    });
  }

  if (pronPractice) {
    onActivate(pronPractice, (e) => playUserAudioEvent(e, 'pronunciation'));
  }
  if (userReviewIcon) {
    onActivate(userReviewIcon, (e) => playUserAudioEvent(e, 'review'));
  }
  if (userReviewSoundwave) {
    onActivate(userReviewSoundwave, (e) => playUserAudioEvent(e, 'review'));
  }

  if (recordBtn) {
    onActivate(recordBtn, (e) => {
      e.stopPropagation();
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        stopRecording();
      } else {
        startRecording().catch((err) => console.warn('Microphone start error:', err));
      }
    });
  }
}

function setupListeningEvents() {
  if (!listeningStage || !listeningPrompt || listeningChoices.length !== 2) return;

  const replayPrompt = () => {
    if (listeningChoiceLocked) return;
    const word = findLessonItem(listeningOfferWordId);
    if (!word) return;
    hearingPromptStartedAt = performance.now();
    playAudio(getTargetAudio(word));
    listeningPrompt.classList.add('playing');
    pulseWaveform(listeningPrompt);
  };
  onActivate(listeningPrompt, replayPrompt);

  listeningChoices.forEach((choice, side) => {
    onActivate(choice, () => {
      if (listeningChoiceLocked) return;
      const offeredSound = listeningOffer[side];
      if (!offeredSound?.audioUrl) return;
      listeningSelectedSide = side;
      listeningChoices.forEach((candidate) => {
        candidate.classList.remove('selected');
        candidate.setAttribute('aria-pressed', candidate === choice ? 'true' : 'false');
      });
      choice.classList.add('selected', 'previewed');
      if (listeningConfirmBtn) listeningConfirmBtn.hidden = false;
      playAudio(offeredSound.audioUrl);
    });
  });

  if (listeningConfirmBtn) {
    onActivate(listeningConfirmBtn, () => {
      if (listeningSelectedSide === null) return;
      completeListeningTrial(listeningChoices[listeningSelectedSide], listeningSelectedSide);
    });
  }
}

function setupStageNavigation() {
  stageNavDots.forEach((dot) => {
    onActivate(dot, () => goToStage(dot.dataset.target));
  });

  const nextBtnMap = [
    { btn: primerNextBtn, nextStage: 'vocab-stage' },
    { btn: vocabNextBtn, nextStage: 'story-stage' },
    { btn: storyNextBtn, nextStage: 'listening-test' },
    { btn: reviewNextBtn, nextStage: 'diagnostic-stage' },
  ];

  nextBtnMap.forEach(({ btn, nextStage }) => {
    if (btn) onActivate(btn, () => goToStage(nextStage));
  });

  if (diagnosticRestartBtn) {
    onActivate(diagnosticRestartBtn, restartLessonFlow);
  }

  document.body.classList.add('guided-flow');
  // Initialize with initial stage
  goToStage(STAGE_IDS[0]);
}

/* ============================================================
   13. INITIALIZATION & DATA LOADING
   ============================================================ */
function init() {
  renderThreeSlotCarousel(pictureCarousel, VOCAB, activeIndex, { loop: true });
  renderBreakdown();
  setActiveCategory('phoneme');
  updateActiveWordPronunciation();

  setupMainMenuAndLanguage();
  setupVocabEvents();
  setupStoryEvents();
  setupPronunciationAndReviewEvents();
  setupListeningEvents();
  setupStageNavigation();

  renderStoryPreview();
  showStoryScene(0, false);

  fetch('./story_data.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      const story = normalizeStory(data);
      if (!story) throw new Error('no scenes');
      STORY = story;
      renderStoryPreview();
      showStoryScene(Math.min(storyIndex, STORY.scenes.length - 1), STAGE_IDS[currentStageIdx] === 'story-stage');
    })
    .catch((err) => console.warn('story_data.json unavailable; using built-in story:', err));

  fetch('./assessment_data.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      ASSESSMENT_DATA = data;
      updateActiveWordPronunciation();
    })
    .catch((err) => console.warn('assessment_data.json unavailable; using lesson audio fallback:', err));

  fetch('./lesson_data.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (data && Array.isArray(data.items) && data.items.length > 0) {
        VOCAB = data.items;
        renderThreeSlotCarousel(pictureCarousel, VOCAB, activeIndex, { loop: true });
        renderBreakdown();
        updateActiveWordPronunciation();
      }
    })
    .catch((err) => console.warn('lesson_data.json load error (running on fallback):', err));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
