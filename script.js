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
    reference_phonemes: "k æ t", // expected sounds (IPA), used for pronunciation scoring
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
    reference_phonemes: "d ɑ ɡ", // expected sounds (IPA), used for pronunciation scoring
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
    reference_phonemes: "w ɑ k", // expected sounds (IPA), used for pronunciation scoring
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
    reference_phonemes: "dʒ ʌ m p", // expected sounds (IPA), used for pronunciation scoring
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
    reference_phonemes: "t ɹ i", // expected sounds (IPA), used for pronunciation scoring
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
  'start-screen',
  'story-preview-stage',
  'vocab-primer-stage',
  'story-lesson-stage',
  'speaking-test',
  'listening-test',
  'review-stage',
  'diagnostic-stage',
  'results-history' // not a lesson step: opened from the menu or diagnostic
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
          setImgWithFallback(img, storyTemporaryVisual(item), item.placeholder_id || item.id);
        } else {
          setImgWithFallback(img, item.visual_url, item.id);
        }
      }
    }
  });
}

function storyTemporaryVisual(scene) {
  const temporaryVisuals = {
    sun: 'images/visuals/cat.jpg',
    food: 'images/visuals/dog.jpg',
    bush: 'images/visuals/tree.jpg'
  };
  return scene?.visual_url || temporaryVisuals[scene?.placeholder_id] || null;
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
const vocabPrimerPic  = document.getElementById('vocab-primer-pic');
const vocabPrimerPlayBtn = document.getElementById('vocab-primer-play-btn');
const catBtns         = Array.from(document.querySelectorAll('#sound-breakdown-wrapper .breakdown-category'));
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

function renderBreakdownInto(word, { phonemeEl, syllableEl, toneEl }) {
  if (!word) return;

  if (phonemeEl) {
    phonemeEl.innerHTML = '';
    word.phonemes.forEach((ph) => {
      const li = document.createElement('li');
      li.className = `category-item phoneme-item ${ph.kind}`;
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      li.setAttribute('aria-label', ph.kind);
      li.dataset.audioUrl = ph.audio_url || '';
      li.innerHTML = ph.kind === 'consonant' ? consonantSVG() : vowelSVG();
      phonemeEl.appendChild(li);
    });
  }

  if (syllableEl) {
    syllableEl.innerHTML = '';
    word.syllables.forEach((syl) => {
      const li = document.createElement('li');
      li.className = 'category-item syllable-item';
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      li.setAttribute('aria-label', 'Syllable');
      li.dataset.audioUrl = syl.audio_url || '';
      li.style.width = `${syl.width_px}px`;
      syllableEl.appendChild(li);
    });
  }

  if (toneEl) {
    toneEl.innerHTML = '';
    word.tones.forEach((tone) => {
      const li = document.createElement('li');
      li.className = `category-item tone-item ${tone.style || 'ring'}`;
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      li.setAttribute('aria-label', 'Tone');
      li.dataset.audioUrl = tone.audio_url || '';
      toneEl.appendChild(li);
    });
  }
}

// Text-Control condition only: shows the written word / story sentence
// under a picture. In the default zero-text condition nothing is created,
// so no written word ever reaches the page.
function setTextControlLabel(id, anchor, text) {
  if (!TEXT_CONTROL || !anchor || !anchor.parentNode) return;
  let label = document.getElementById(id);
  if (!label) {
    label = document.createElement('div');
    label.id = id;
    label.className = 'text-control-label';
    anchor.insertAdjacentElement('afterend', label);
  }
  label.textContent = text || '';
}

function renderBreakdown() {
  if (!VOCAB || VOCAB.length === 0) return;
  const word = VOCAB[activeIndex];
  if (!word) return;
  setImgWithFallback(vocabPrimerPic, word.visual_url, word.id);
  setTextControlLabel('vocab-text-label', document.getElementById('vocab-card-frame'), word.text || word.id);
  renderBreakdownInto(word, { phonemeEl: phonemePanel, syllableEl: syllablePanel, toneEl: tonePanel });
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

function attachShapeListeners(panel, { markExplored = true } = {}) {
  if (!panel) return;
  const triggerShape = (item) => {
    if (!item || !item.dataset.audioUrl) return;
    if (markExplored && VOCAB[activeIndex]?.id) markWordExplored(VOCAB[activeIndex].id);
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

const userReviewSoundwave     = document.getElementById('speaking-answer-review-soundwave-wrapper');
const targetReviewSoundwave   = document.getElementById('speaking-question-review-soundwave-wrapper');
const speakingQuestionFrame   = document.getElementById('speaking-question-frame');
const speakingAnswerFrame     = document.getElementById('speaking-answer-frame');
const reviewBreakdownWrapper  = document.getElementById('sound-breakdown-review-wrapper');
const reviewCatBtns           = reviewBreakdownWrapper ? Array.from(reviewBreakdownWrapper.querySelectorAll('.breakdown-category')) : [];
const reviewPhonemePanel      = document.getElementById('review-phoneme-panel');
const reviewSyllablePanel     = document.getElementById('review-syllable-panel');
const reviewTonePanel         = document.getElementById('review-tone-panel');
const listeningReviewPrompt   = document.getElementById('listening-question-review');
const correctAnswerFrame      = document.getElementById('correct-answer-frame');
const correctAnswerSymbol     = document.getElementById('correct-answer-symbol-wrapper');
const userAnswerFrame         = document.getElementById('user-answer-frame');
const userAnswerSymbol        = document.getElementById('user-answer-symbol-wrapper');
const userAnswerWrapper       = document.querySelector('#listening-answer-comparison-area .user-answer-wrapper');
const reviewCountWrapper      = document.getElementById('review-count-wrapper');
const resultsBadge            = document.getElementById('results-badge');

let activeReviewPanelId = 'speaking-test-review';
let reviewWordIndex = 0;
let reviewCategory = 'phoneme';
const listeningReviewEntries = {};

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

/* ============================================================
   6b. PRONUNCIATION SCORING (phoneme model, runs on this device)
   The waveform bars above only show loudness, so they are used for
   the picture, NOT for the score. The score asks "which sounds did
   the learner make?":
     1. A multilingual phoneme-recognition model (wav2vec2 fine-tuned
        on Common Voice, espeak IPA labels) runs in the browser with
        Transformers.js. It turns the attempt into a list of sounds,
        e.g. "k æ t". Audio never leaves the device; the model files
        (~240 MB, q4) are downloaded once and cached by the browser.
     2. That list is compared with the word's expected sounds
        (lesson item "reference_phonemes"). Similar sounds cost less
        than different ones (d/dʒ, r/ɹ, nearby vowels), so an accent
        loses a little, a different word loses a lot, and silence or
        humming (no sounds found) scores 0.
   No text is involved, so this works for any language: for a new or
   unwritten language, run the same model over a good native
   recording and store its output as reference_phonemes. Items
   without reference_phonemes fall back to transcribing the target
   audio at runtime.
   ============================================================ */
const SCORE_SAMPLE_RATE = 16000;
const TRANSFORMERS_JS_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
const PHONEME_MODEL_ID = 'onnx-community/wav2vec2-lv-60-espeak-cv-ft-ONNX';
const PHONEME_MODEL_DTYPE = 'q4';
const PHONEME_INSERT_DELETE_COST = 0.7;
let phonemeModelPromise = null;
const referencePhonemeCache = {};

async function toMono16k(audioBuffer) {
  if (audioBuffer.sampleRate === SCORE_SAMPLE_RATE && audioBuffer.numberOfChannels === 1) {
    return audioBuffer.getChannelData(0);
  }
  const length = Math.max(1, Math.ceil(audioBuffer.duration * SCORE_SAMPLE_RATE));
  const offline = new OfflineAudioContext(1, length, SCORE_SAMPLE_RATE);
  const source = offline.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(offline.destination);
  source.start(0);
  return (await offline.startRendering()).getChannelData(0);
}

// Starts the (one-time) model download; safe to call many times.
function preloadPhonemeModel() {
  if (!phonemeModelPromise) {
    phonemeModelPromise = (async () => {
      const tf = await import(TRANSFORMERS_JS_URL);
      // The ONNX repo ships vocab.json but no tokenizer.json, so the
      // model + feature extractor are loaded directly and decoded here.
      const vocabResponse = await fetch(`https://huggingface.co/${PHONEME_MODEL_ID}/resolve/main/vocab.json`);
      if (!vocabResponse.ok) throw new Error(`vocab HTTP ${vocabResponse.status}`);
      const vocab = await vocabResponse.json();
      const idToPhoneme = {};
      Object.entries(vocab).forEach(([symbol, id]) => { idToPhoneme[id] = symbol; });
      const [extractor, model] = await Promise.all([
        tf.AutoFeatureExtractor.from_pretrained(PHONEME_MODEL_ID),
        tf.AutoModelForCTC.from_pretrained(PHONEME_MODEL_ID, { dtype: PHONEME_MODEL_DTYPE, device: 'wasm' })
      ]);
      return { extractor, model, idToPhoneme };
    })().catch((err) => {
      console.warn('Phoneme model unavailable (pronunciation will not be scored):', err.message || err);
      phonemeModelPromise = null; // allow a retry later (e.g. back online)
      return null;
    });
  }
  return phonemeModelPromise;
}

// 16 kHz mono samples -> list of sounds, e.g. ['k', 'æ', 't'].
async function recognizePhonemes(samples) {
  const recognizer = await preloadPhonemeModel();
  if (!recognizer) return null;
  const { extractor, model, idToPhoneme } = recognizer;
  const { logits } = await model(await extractor(samples));
  const [, frames, vocabSize] = logits.dims;
  const data = logits.data;
  const phonemes = [];
  let previous = -1;
  for (let t = 0; t < frames; t++) {
    let best = 0;
    let bestValue = -Infinity;
    for (let v = 0; v < vocabSize; v++) {
      if (data[t * vocabSize + v] > bestValue) { bestValue = data[t * vocabSize + v]; best = v; }
    }
    // CTC: merge repeats, skip <pad>/<s>/</s>/<unk> (ids 0-3).
    if (best !== previous && best > 3) phonemes.push(idToPhoneme[best]);
    previous = best;
  }
  return normalizePhonemes(phonemes);
}

// Drop length/tone marks and join split affricates ("d ʒ" -> "dʒ").
function normalizePhonemes(list) {
  const cleaned = list
    .map((p) => p.normalize('NFD').replace(/[ːˑ.ˈˌ0-9̩̯̃]/g, '').normalize('NFC'))
    .filter(Boolean);
  const joined = [];
  cleaned.forEach((p) => {
    const last = joined[joined.length - 1];
    if ((last === 'd' && p === 'ʒ') || (last === 't' && p === 'ʃ') || (last === 't' && p === 's') || (last === 'd' && p === 'z')) {
      joined[joined.length - 1] = last + p;
    } else {
      joined.push(p);
    }
  });
  return joined;
}

// Rough vowel chart positions: [height 0-3, backness 0-2].
const VOWEL_POSITIONS = {
  i: [3, 0], y: [3, 0.2], ɪ: [2.5, 0.4], e: [2, 0], ø: [2, 0.2], ɛ: [1, 0], œ: [1, 0.2],
  æ: [0.5, 0], a: [0, 0.5], ɐ: [0.7, 1], ə: [1.5, 1], ɜ: [1.3, 1], ʌ: [0.8, 1.2], ɨ: [3, 1],
  ɑ: [0, 2], ɒ: [0, 2], ɔ: [1, 2], o: [2, 2], ʊ: [2.5, 1.6], u: [3, 2], ɯ: [3, 1.8]
};
const CONSONANT_CLASSES = {
  stop: ['p', 'b', 't', 'd', 'k', 'ɡ', 'g', 'q', 'ʔ', 'c', 'ɟ', 'ʈ', 'ɖ'],
  affricate: ['tʃ', 'dʒ', 'ts', 'dz', 'tɕ', 'dʑ'],
  fricative: ['f', 'v', 'θ', 'ð', 's', 'z', 'ʃ', 'ʒ', 'h', 'x', 'ɣ', 'χ', 'ç', 'ɕ', 'ʑ', 'ʂ', 'ʐ', 'ħ', 'ɸ', 'β'],
  nasal: ['m', 'n', 'ŋ', 'ɲ', 'ɳ', 'ɴ'],
  liquid: ['l', 'r', 'ɹ', 'ɾ', 'ɫ', 'ʎ', 'ɻ', 'ʁ', 'ɭ'],
  glide: ['w', 'j', 'ʋ', 'ɥ']
};
const NEAR_CONSONANTS = [
  ['p', 'b'], ['t', 'd'], ['k', 'ɡ'], ['k', 'g'], ['f', 'v'], ['s', 'z'], ['ʃ', 'ʒ'], ['θ', 'ð'],
  ['tʃ', 'dʒ'], ['ts', 'dz'], ['r', 'ɹ'], ['r', 'ɾ'], ['ɹ', 'ɾ'], ['l', 'ɫ'], ['ɡ', 'g'],
  ['d', 'dʒ'], ['t', 'tʃ'], ['ʃ', 'tʃ'], ['ʒ', 'dʒ'], ['t', 'ts'], ['s', 'ts'], ['θ', 't'], ['ð', 'd'], ['θ', 's'], ['ð', 'z']
];
const NEAR_CONSONANT_COST = { 'ɡ|g': 0, 'r|ɹ': 0.1, 'r|ɾ': 0.15, 'ɹ|ɾ': 0.15, 'l|ɫ': 0.1 };

function vowelOf(p) {
  return VOWEL_POSITIONS[p] ? p : (VOWEL_POSITIONS[p[0]] ? p[0] : null); // diphthong -> first vowel
}

function consonantClassOf(p) {
  return Object.keys(CONSONANT_CLASSES).find((cls) => CONSONANT_CLASSES[cls].includes(p)) || null;
}

function phonemeSubstitutionCost(a, b) {
  if (a === b) return 0;
  const va = vowelOf(a);
  const vb = vowelOf(b);
  if (va && vb) {
    const [ha, ba] = VOWEL_POSITIONS[va];
    const [hb, bb] = VOWEL_POSITIONS[vb];
    return Math.min(0.85, 0.2 + 0.3 * Math.hypot(ha - hb, ba - bb));
  }
  if (va || vb) {
    const other = va ? b : a;
    return other === 'w' || other === 'j' ? 0.6 : 1; // glides are vowel-like
  }
  const key = [a, b].sort().join('|');
  if (key in NEAR_CONSONANT_COST) return NEAR_CONSONANT_COST[key];
  if (NEAR_CONSONANTS.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) {
    return a.length !== b.length ? 0.45 : 0.4; // stop vs affricate, or voicing pair
  }
  const ca = consonantClassOf(a);
  return ca && ca === consonantClassOf(b) ? 0.6 : 0.8;
}

// Weighted edit distance between two sound lists, as a 0..1 match.
function comparePhonemes(attempt, reference) {
  if (!reference.length) return null;
  if (!attempt.length) return 0;
  let previous = Array.from({ length: reference.length + 1 }, (_, j) => j * PHONEME_INSERT_DELETE_COST);
  for (let i = 1; i <= attempt.length; i++) {
    const current = [i * PHONEME_INSERT_DELETE_COST];
    for (let j = 1; j <= reference.length; j++) {
      current[j] = Math.min(
        previous[j] + PHONEME_INSERT_DELETE_COST,
        current[j - 1] + PHONEME_INSERT_DELETE_COST,
        previous[j - 1] + phonemeSubstitutionCost(attempt[i - 1], reference[j - 1])
      );
    }
    previous = current;
  }
  return Math.max(0, 1 - previous[reference.length] / reference.length);
}

async function getReferencePhonemes(item) {
  if (!item) return null;
  if (item.reference_phonemes) return normalizePhonemes(item.reference_phonemes.trim().split(/\s+/));
  const url = item.full_audio_url;
  if (!url) return null;
  if (!referencePhonemeCache[url]) {
    referencePhonemeCache[url] = (async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const decoded = await getAudioContext().decodeAudioData(await response.arrayBuffer());
      return recognizePhonemes(await toMono16k(decoded));
    })().catch((err) => {
      console.warn(`Reference sounds unavailable for "${url}":`, err.message || err);
      delete referencePhonemeCache[url];
      return null;
    });
  }
  return referencePhonemeCache[url];
}

// 0..1 match for a recorded attempt (16 kHz mono samples), or null if
// the model or the reference is unavailable (then nothing is scored).
async function scorePronunciation(samples16k, item) {
  const [heard, expected] = await Promise.all([recognizePhonemes(samples16k), getReferencePhonemes(item)]);
  if (!heard || !expected) return null;
  return { score: comparePhonemes(heard, expected), heard, expected };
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

    const stageAtRecording = STAGE_IDS[currentStageIdx];

    // Show and play the attempt straight away; scoring takes a moment.
    renderWaveformBars(pronPracticeSoundwave, peaks, 'practice-bar');
    renderWaveformBars(userReviewSoundwave, peaks, 'practice-bar');
    playAudio(recordedAudioUrl);
    pulseWaveform(pronPracticeSoundwave);

    recordBtn?.classList.add('scoring');
    let result = null;
    try {
      result = await scorePronunciation(monoChannel, currentWord);
    } finally {
      recordBtn?.classList.remove('scoring');
    }
    if (result) {
      const match = result.score;
      userRecordings[currentWord.id].score = match;
      pronunciationScores.push(match);
      logPronunciationAttempt({
        wordId: currentWord.id,
        score: match,
        stage: stageAtRecording,
        heard: result.heard,
        expected: result.expected
      });
      const averageMatch = pronunciationScores.reduce((sum, score) => sum + score, 0) / pronunciationScores.length;
      setProgress(pronFill, pronIndicator, averageMatch);
      if (pronSideFill) pronSideFill.style.height = `${averageMatch * 100}%`;
      updateReviewBadge(match >= PRONUNCIATION_PASS_SCORE);
    }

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

    // Only a real, scored recording gets a match value (the mock attempt
    // only shows its waveform).
    const similarity = typeof recording?.score === 'number' ? recording.score : null;
    if (similarity !== null) {
      setProgress(pronFill, pronIndicator, similarity);
      if (pronSideFill) pronSideFill.style.height = `${similarity * 100}%`;
      updateReviewBadge(similarity >= PRONUNCIATION_PASS_SCORE);
    } else {
      updateReviewBadge(false);
    }
  })();
}

/* ============================================================
   10. STORY PREVIEW & STORY PLAYER
   ============================================================ */
const previewCarousel      = document.getElementById('story-preview-carousel');
const storyStage           = document.getElementById('story-lesson-stage');
const storyStagePic        = document.querySelector('.story-pic');
const storyStagePlayBtn    = document.querySelector('.story-card-play-btn');
const storyPlaybackBtn     = document.getElementById('story-playback-btn');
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
  const previewPlaceholders = [
    'images/visuals/cat.jpg',
    'images/visuals/dog.jpg',
    'images/visuals/tree.jpg',
    'images/visuals/walk.gif',
    'images/visuals/jump.gif'
  ];
  const previewScenes = STORY.scenes.map((scene, index) => ({
    ...scene,
    visual_url: scene.visual_url || previewPlaceholders[index % previewPlaceholders.length]
  }));
  renderThreeSlotCarousel(previewCarousel, previewScenes, previewIndex, { loop: true, isStoryScene: true });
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
    setImgWithFallback(storyStagePic, storyTemporaryVisual(scene), scene.placeholder_id || scene.id);
  }

  // Update lower pond reflection carousel
  renderThreeSlotCarousel(pondCarousel, STORY.scenes, storyIndex, { loop: false, isStoryScene: true });
  renderSentenceTrack();
  setTextControlLabel('story-text-label', document.getElementById('story-card-frame'),
    (scene?.sentences || []).map((s) => s.text).filter(Boolean).join(' '));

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
const outerStageNavDots        = Array.from(document.querySelectorAll('#testing-nav .testing-nav-dot, #lesson-nav .stage-nav-dot'));
const assessmentNavDots      = Array.from(document.querySelectorAll('.assessment-testing-nav .testing-nav-dot'));
const reviewNavDots          = Array.from(document.querySelectorAll('.review-testing-nav .testing-nav-dot'));
const ASSESSMENT_SUB_STAGES  = ['speaking-test', 'listening-test'];
const REVIEW_SUB_PANELS      = ['speaking-test-review', 'listening-test-review'];
const listeningStage         = document.getElementById('listening-test');
const listeningPrompt        = listeningStage?.querySelector('.listening-question');
const listeningChoices       = listeningStage ? Array.from(listeningStage.querySelectorAll('.listening-choice')) : [];
const listeningConfirmBtn    = listeningStage?.querySelector('.listening-confirm-btn');
const hearingFill            = document.getElementById('hearing-progress-fill');
const pronFill               = document.getElementById('pronunciation-progress-fill');
const hearingSideFill        = document.querySelector('#diagnostic-stage .listening-progress-bar') || document.querySelector('.hearing-side-fill');
const pronSideFill           = document.querySelector('#diagnostic-stage .speaking-progress-bar') || document.querySelector('.pronunciation-side-fill');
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

function getReviewWordIds() {
  if (activeReviewPanelId === 'listening-test-review' && listeningRoundWords.length) {
    return listeningRoundWords.slice(0, 3);
  }
  if (activeReviewPanelId === 'speaking-test-review' && pronunciationRoundWords.length) {
    return pronunciationRoundWords.slice(0, 3);
  }
  return VOCAB.slice(0, 3).map((word) => word.id);
}

function getCurrentReviewWord() {
  const ids = getReviewWordIds();
  if (!ids.length) return VOCAB[activeIndex] || VOCAB[0] || null;
  const safeIdx = Math.max(0, Math.min(reviewWordIndex, ids.length - 1));
  return findLessonItem(ids[safeIdx]) || VOCAB[activeIndex] || VOCAB[0] || null;
}

function setReviewCategory(cat) {
  reviewCategory = cat || 'phoneme';
  reviewCatBtns.forEach((btn) => {
    const isTarget = btn.dataset.category === reviewCategory;
    btn.classList.toggle('active', isTarget);
    btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
  });
  const panelMap = { phoneme: reviewPhonemePanel, syllable: reviewSyllablePanel, tone: reviewTonePanel };
  Object.values(panelMap).forEach((p) => p && p.classList.remove('active'));
  if (panelMap[reviewCategory]) panelMap[reviewCategory].classList.add('active');
}

function reviewStatusSVG(kind) {
  if (kind === 'correct') {
    return '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="#52B788"/><path d="M11.5 18.5 16 23l8.5-9.5" fill="none" stroke="#F7F4EB" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  if (kind === 'incorrect') {
    return '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="#C86D51"/><path d="M13 13l10 10M23 13 13 23" fill="none" stroke="#F7F4EB" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  return '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" fill="rgba(239,236,226,0.9)" stroke="#D3CEB6" stroke-width="2"/><circle cx="18" cy="18" r="4" fill="#2A85A8"/></svg>';
}

function renderReviewCount(wordIds) {
  if (!reviewCountWrapper) return;
  reviewCountWrapper.innerHTML = '';
  const total = Math.max(1, wordIds.length);
  if (reviewWordIndex >= total) reviewWordIndex = 0;

  wordIds.forEach((wordId, idx) => {
    const li = document.createElement('li');
    li.className = 'review-count-item';
    li.classList.toggle('active', idx === reviewWordIndex);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'review-count-bar';
    btn.setAttribute('aria-label', `Review item ${idx + 1}: ${wordId}`);
    btn.setAttribute('aria-pressed', idx === reviewWordIndex ? 'true' : 'false');
    btn.addEventListener('click', () => {
      reviewWordIndex = idx;
      renderReviewStage();
    });
    li.appendChild(btn);
    reviewCountWrapper.appendChild(li);
  });
}

function getListeningReviewUrls(word) {
  if (!word) return { targetUrl: '', userUrl: '', status: 'pending' };
  const entry = listeningReviewEntries[word.id];
  const targetUrl = getTargetAudio(word);
  if (entry) {
    return {
      targetUrl: entry.targetAudioUrl || targetUrl,
      userUrl: entry.chosenAudioUrl || targetUrl,
      status: entry.correct ? 'correct' : 'incorrect'
    };
  }
  const distractor = getListeningAssessment(word.id)?.choices?.find((choice) => choice.kind === 'distractor');
  const fallbackFoil = distractor?.audio_url || getTargetAudio(VOCAB[(VOCAB.indexOf(word) + 1) % VOCAB.length]);
  return { targetUrl, userUrl: fallbackFoil, status: 'pending' };
}

function renderReviewStage() {
  const wordIds = getReviewWordIds();
  renderReviewCount(wordIds);
  const word = getCurrentReviewWord();
  if (!word) return;

  renderBreakdownInto(word, {
    phonemeEl: reviewPhonemePanel,
    syllableEl: reviewSyllablePanel,
    toneEl: reviewTonePanel
  });
  setReviewCategory(reviewCategory);

  const mockAttemptUrl = getPronunciationAssessment(word.id)?.mock_attempt_audio_url;
  const recording = userRecordings[word.id];
  (async () => {
    const targetPeaks = await loadWaveformPeaks(word.full_audio_url);
    if (getCurrentReviewWord()?.id !== word.id) return;
    if (targetPeaks) renderWaveformBars(targetReviewSoundwave, targetPeaks, 'target-bar');

    let attemptPeaks = recording?.peaks || null;
    if (!attemptPeaks && mockAttemptUrl) {
      attemptPeaks = await loadWaveformPeaks(mockAttemptUrl);
      if (getCurrentReviewWord()?.id !== word.id) return;
    }
    renderWaveformBars(userReviewSoundwave, attemptPeaks, 'practice-bar');
  })();

  const { status } = getListeningReviewUrls(word);
  if (correctAnswerSymbol) correctAnswerSymbol.innerHTML = reviewStatusSVG('correct');
  if (userAnswerSymbol) userAnswerSymbol.innerHTML = reviewStatusSVG(status);
  if (userAnswerWrapper) {
    userAnswerWrapper.classList.toggle('is-correct', status === 'correct');
    userAnswerWrapper.classList.toggle('is-incorrect', status === 'incorrect');
    userAnswerWrapper.classList.toggle('is-pending', status === 'pending');
  }
}

function setActiveReviewPanel(panelId) {
  activeReviewPanelId = panelId === 'listening-test-review' ? 'listening-test-review' : 'speaking-test-review';
  ['speaking-test-review', 'listening-test-review'].forEach((id) => {
    const panel = document.getElementById(id);
    if (panel) panel.hidden = id !== activeReviewPanelId;
  });
  reviewWordIndex = 0;
  renderReviewStage();
  updateStageDots();
}

function updateStageDots() {
  // On the results page, keep showing the lesson step the learner came from.
  const currentStageId = STAGE_IDS[currentStageIdx] === 'results-history'
    ? resultsReturnStageId
    : STAGE_IDS[currentStageIdx];
  const effectiveIdx = STAGE_IDS.indexOf(currentStageId);

  outerStageNavDots.forEach((dot) => {
    const targetId = dot.dataset.target;
    const targetIdx = STAGE_IDS.indexOf(targetId);
    const active = targetId === currentStageId;
    dot.classList.toggle('active', active);
    dot.classList.toggle('completed', targetIdx >= 0 && targetIdx < effectiveIdx);
    dot.setAttribute('aria-current', active ? 'step' : 'false');
  });

  assessmentNavDots.forEach((dot) => {
    const targetId = dot.dataset.target;
    const active = ASSESSMENT_SUB_STAGES.includes(currentStageId) && targetId === currentStageId;
    dot.classList.toggle('active', active);
    dot.classList.remove('completed');
    dot.setAttribute('aria-current', active ? 'step' : 'false');
  });

  reviewNavDots.forEach((dot) => {
    const targetId = dot.dataset.target;
    const active = currentStageId === 'review-stage' && activeReviewPanelId === targetId;
    dot.classList.toggle('active', active);
    dot.classList.remove('completed');
    dot.setAttribute('aria-current', active ? 'step' : 'false');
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
  if (['speaking-test-review', 'listening-test-review'].includes(stageId)) {
    activeReviewPanelId = stageId;
    if (STAGE_IDS[currentStageIdx] !== 'review-stage') {
      goToStage('review-stage');
    } else {
      setActiveReviewPanel(stageId);
    }
    return;
  }
  const nextIndex = STAGE_IDS.indexOf(stageId);
  if (nextIndex < 0) return;
  stopStoryNarration();
  currentStageIdx = nextIndex;
  document.body.classList.toggle('start-screen-active', stageId === 'start-screen');
  document.body.classList.toggle('assessment-testing-active', ['speaking-test', 'listening-test'].includes(stageId));

  STAGE_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('active');
      el.classList.toggle('flow-active', id === stageId);
    }
  });

  if (stageId === 'review-stage') reviewNextBtn?.classList.add('unlocked');
  if (stageId === 'diagnostic-stage') diagnosticRestartBtn?.classList.add('unlocked');

  if (stageId === 'story-preview-stage') renderStoryPreview();
  if (stageId === 'story-lesson-stage') showStoryScene(storyIndex);
  if (stageId === 'listening-test') startListeningRound();
  if (['listening-test', 'speaking-test', 'review-stage'].includes(stageId)) preloadPhonemeModel();
  if (stageId === 'speaking-test') startPronunciationRound();
  if (stageId === 'diagnostic-stage') {
    startDiagnosticOverview();
    finishResultSession();
  }
  if (stageId === 'review-stage') {
    setActiveReviewPanel(activeReviewPanelId);
  } else {
    updateStageDots();
  }
  if (stageId === 'results-history') renderResultsHistory();
}

function markWordExplored(wordId) {
  if (!wordId) return;
  exploredWords.add(wordId);
  if (exploredWords.size >= 3) unlockNextButton(vocabNextBtn);
}

function startListeningRound() {
  const primed = Array.from(exploredWords);
  listeningRoundWords = (primed.length >= LISTENING_TRIALS ? primed : VOCAB.map((word) => word.id)).slice(0, LISTENING_TRIALS);
  listeningRoundIndex = 0;
  listeningTrialsCompleted = 0;
  hearingResults.length = 0;
  Object.keys(listeningReviewEntries).forEach((key) => delete listeningReviewEntries[key]);
  hearingPromptStartedAt = 0;
  listeningChoiceLocked = true;
  listeningStage?.classList.remove('round-complete');
  listeningChoices.forEach((choice) => choice.classList.remove('correct', 'incorrect', 'selected', 'previewed'));
  listeningChoices.forEach((choice) => choice.setAttribute('aria-pressed', 'false'));
  if (listeningConfirmBtn) listeningConfirmBtn.disabled = true;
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
  if (listeningConfirmBtn) listeningConfirmBtn.disabled = true;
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
  if (listeningConfirmBtn) listeningConfirmBtn.disabled = true;
  playAudio(selected.audioUrl);
  const correct = selected.id === listeningCorrectChoiceId && side === hearingPromptSide;
  choice.classList.remove('correct', 'incorrect', 'selected');
  choice.classList.add(correct ? 'correct' : 'incorrect', 'selected');
  const latency = performance.now() - hearingPromptStartedAt;
  hearingResults.push({ correct, latency });
  const targetOffer = listeningOffer.find((item) => item.isTarget);
  if (listeningOfferWordId) {
    listeningReviewEntries[listeningOfferWordId] = {
      wordId: listeningOfferWordId,
      correct,
      chosenAudioUrl: selected.audioUrl,
      targetAudioUrl: targetOffer?.audioUrl || getTargetAudio(findLessonItem(listeningOfferWordId))
    };
  }
  logListeningTrial({
    wordId: listeningOfferWordId,
    chosenSide: side,
    targetSide: hearingPromptSide,
    chosenChoiceId: selected.id,
    correct,
    latencyMs: latency
  });
  hearingPromptStartedAt = 0;
  listeningTrialsCompleted += 1;

  const accuracy = hearingResults.filter((result) => result.correct).length / hearingResults.length;
  setProgress(hearingFill, hearingIndicator, accuracy);
  if (hearingSideFill) hearingSideFill.style.height = `${accuracy * 100}%`;

  if (listeningTrialsCompleted >= LISTENING_TRIALS) {
    listeningStage?.classList.add('round-complete');
    window.setTimeout(() => goToStage('speaking-test'), 700);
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
  if (STAGE_IDS[currentStageIdx] !== 'speaking-test') return;
  pronunciationTrialsCompleted += 1;
  if (pronunciationTrialsCompleted >= 2) {
    window.setTimeout(() => goToStage('review-stage'), 850);
    return;
  }
  window.setTimeout(() => {
    pronunciationRoundIndex += 1;
    setActiveWordById(pronunciationRoundWords[pronunciationRoundIndex], true);
  }, 750);
}

function startDiagnosticOverview() {
  const saved = visibleHistorySessions();
  const latestSaved = saved.length ? saved[saved.length - 1] : null;
  const hearingAccuracy = hearingResults.length
    ? hearingResults.filter((result) => result.correct).length / hearingResults.length
    : (latestSaved?.listening?.length ? sessionListeningShare(latestSaved) : 0.72);
  const pronunciationMatch = pronunciationScores.length
    ? pronunciationScores.reduce((sum, score) => sum + score, 0) / pronunciationScores.length
    : (latestSaved?.pronunciation?.length ? sessionPronunciationAverage(latestSaved) : 0.86);
  setProgress(hearingFill, hearingIndicator, hearingAccuracy);
  setProgress(pronFill, pronIndicator, pronunciationMatch);
  setProgress(hearingSideFill, null, hearingAccuracy);
  setProgress(pronSideFill, null, pronunciationMatch);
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
  closeResultSession();
  hearingResults.length = 0;
  Object.keys(listeningReviewEntries).forEach((key) => delete listeningReviewEntries[key]);
  pronunciationScores.length = 0;
  listeningTrialsCompleted = 0;
  pronunciationTrialsCompleted = 0;
  reviewWordIndex = 0;
  activeReviewPanelId = 'speaking-test-review';
  setReviewCategory('phoneme');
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
  goToStage('story-preview-stage');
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
    onActivate(plantingArea, () => goToStage('story-preview-stage'));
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

  if (vocabPrimerPlayBtn) {
    onActivate(vocabPrimerPlayBtn, (event) => {
      event.stopPropagation();
      markWordExplored(VOCAB[activeIndex]?.id);
      playAudio(getTargetAudio(VOCAB[activeIndex]));
    });
  }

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

  if (storyPlaybackBtn) {
    onActivate(storyPlaybackBtn, () => narrateScene(storyIndex));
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
  function playTargetAudioEvent(e, word = VOCAB[activeIndex]) {
    if (e) e.stopPropagation();
    playAudio(getTargetAudio(word));
  }

  function playUserAudioEvent(e, section, word = VOCAB[activeIndex]) {
    if (e) e.stopPropagation();
    if (!word) return;
    const rec = userRecordings[word.id];
    const waveEl = section === 'review' ? userReviewSoundwave : pronPracticeSoundwave;
    const targetWaveEl = section === 'review' ? targetReviewSoundwave : pronTargetSoundwave;
    if (rec && rec.audioUrl) {
      playAudio(rec.audioUrl);
      pulseWaveform(waveEl);
    } else {
      const mockAttempt = getPronunciationAssessment(word.id)?.mock_attempt_audio_url;
      if (mockAttempt) {
        playAudio(mockAttempt);
        pulseWaveform(waveEl);
      } else {
        playTargetAudioEvent(null, word);
        pulseWaveform(targetWaveEl);
      }
    }
  }

  if (pronTarget) {
    onActivate(pronTarget, (e) => {
      playTargetAudioEvent(e);
      pulseWaveform(pronTargetSoundwave);
    });
  }
  if (speakingQuestionFrame) {
    onActivate(speakingQuestionFrame, (e) => {
      const word = getCurrentReviewWord();
      playTargetAudioEvent(e, word);
      pulseWaveform(targetReviewSoundwave);
    });
  }

  if (pronPractice) {
    onActivate(pronPractice, (e) => playUserAudioEvent(e, 'pronunciation'));
  }
  if (speakingAnswerFrame) {
    onActivate(speakingAnswerFrame, (e) => {
      playUserAudioEvent(e, 'review', getCurrentReviewWord());
    });
  }

  reviewCatBtns.forEach((btn) => {
    onActivate(btn, () => setReviewCategory(btn.dataset.category));
  });
  attachShapeListeners(reviewPhonemePanel, { markExplored: false });
  attachShapeListeners(reviewSyllablePanel, { markExplored: false });
  attachShapeListeners(reviewTonePanel, { markExplored: false });

  if (listeningReviewPrompt) {
    onActivate(listeningReviewPrompt, (e) => {
      e.stopPropagation();
      const word = getCurrentReviewWord();
      if (!word) return;
      listeningReviewPrompt.classList.add('playing');
      playAudio(getTargetAudio(word), [440, 554], () => {
        listeningReviewPrompt.classList.remove('playing');
      });
    });
  }

  if (correctAnswerFrame) {
    onActivate(correctAnswerFrame, (e) => {
      e.stopPropagation();
      const { targetUrl } = getListeningReviewUrls(getCurrentReviewWord());
      playAudio(targetUrl);
      pulseWaveform(correctAnswerFrame);
    });
  }

  if (userAnswerFrame) {
    onActivate(userAnswerFrame, (e) => {
      e.stopPropagation();
      const { userUrl } = getListeningReviewUrls(getCurrentReviewWord());
      playAudio(userUrl);
      pulseWaveform(userAnswerFrame);
    });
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
      if (listeningConfirmBtn) listeningConfirmBtn.disabled = false;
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
  const seedPacketStartBtn = document.getElementById('seed-packet-wrapper');
  if (seedPacketStartBtn) {
    onActivate(seedPacketStartBtn, () => goToStage('story-preview-stage'));
  }

  outerStageNavDots.forEach((dot) => {
    onActivate(dot, () => goToStage(dot.dataset.target));
  });

  assessmentNavDots.forEach((dot) => {
    onActivate(dot, () => {
      const targetId = dot.dataset.target;
      if (ASSESSMENT_SUB_STAGES.includes(targetId) && ASSESSMENT_SUB_STAGES.includes(STAGE_IDS[currentStageIdx])) {
        goToStage(targetId);
      }
    });
  });

  reviewNavDots.forEach((dot) => {
    onActivate(dot, () => {
      const targetId = dot.dataset.target;
      if (REVIEW_SUB_PANELS.includes(targetId) && STAGE_IDS[currentStageIdx] === 'review-stage') {
        setActiveReviewPanel(targetId);
      }
    });
  });

  const nextBtnMap = [
    { btn: primerNextBtn, nextStage: 'vocab-primer-stage' },
    { btn: vocabNextBtn, nextStage: 'story-lesson-stage' },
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
   12b. SAVED TEST RESULTS (research data)
   Every listening trial and pronunciation attempt is saved in this
   browser's localStorage, so results survive closing the page.
   Nothing is sent to a server, and recordings themselves are NOT
   saved (only their match score).

   Researchers open the page with ?research to see a small export
   panel (download CSV / clear). Optional: ?participant=p01 tags
   every saved row with a participant code.
   ============================================================ */
const RESULTS_STORAGE_KEY = 'gll_results_v1';
const RESULTS_SCHEMA_VERSION = 1;
const PRONUNCIATION_PASS_SCORE = 0.8; // calibrated for the phoneme scorer (section 6b)

const pageParams = new URLSearchParams(window.location.search);
// Pilot study conditions (chosen by the researcher in the link):
//   (default)            -> 'zero-text'    the app as designed: no written words
//   ?condition=text      -> 'text-control' same lesson, but the written word /
//                                          story sentence is shown while learning
// The listening and speaking assessments are identical in both conditions
// (sound only), so any difference comes from how the words were learned.
const STUDY_CONDITION = ['text', 'text-control', 'text-label'].includes((pageParams.get('condition') || '').toLowerCase())
  ? 'text-control'
  : 'zero-text';
const TEXT_CONTROL = STUDY_CONDITION === 'text-control';
// Number of listening questions per run. 3 by default; ?trials=5 asks about
// every lesson word, which gives the pilot study more data per participant.
const LISTENING_TRIALS = Math.max(1, Math.min(VOCAB.length || 5, parseInt(pageParams.get('trials'), 10) || 3));
const PARTICIPANT_ID = (pageParams.get('participant') || '').trim().slice(0, 40) || null;
const RESEARCH_MODE = pageParams.has('research');

let currentResultSession = null; // created lazily on the first saved result
let memoryResultStore = null;    // used only if localStorage is unavailable

function emptyResultStore() {
  return { schema_version: RESULTS_SCHEMA_VERSION, sessions: [] };
}

function loadResultStore() {
  if (memoryResultStore) return memoryResultStore;
  try {
    const raw = window.localStorage.getItem(RESULTS_STORAGE_KEY);
    if (!raw) return emptyResultStore();
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.sessions)) return parsed;
  } catch (err) {
    console.warn('Saved results could not be read; keeping them in memory only:', err);
    return memoryResultStore || (memoryResultStore = emptyResultStore());
  }
  return emptyResultStore();
}

function saveResultStore(store) {
  try {
    window.localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    memoryResultStore = store;
    console.warn('Results could not be saved to this browser; keeping them in memory only:', err);
  }
  updateResearchPanelCount();
}

function newSessionId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function ensureResultSession() {
  if (currentResultSession) return currentResultSession;
  currentResultSession = {
    session_id: newSessionId(),
    participant_id: PARTICIPANT_ID,
    condition: STUDY_CONDITION,
    language: 'en',
    started_at: new Date().toISOString(),
    finished_at: null,
    completed: false,
    listening: [],
    pronunciation: []
  };
  return currentResultSession;
}

function persistResultSession() {
  if (!currentResultSession) return;
  const store = loadResultStore();
  const idx = store.sessions.findIndex((s) => s.session_id === currentResultSession.session_id);
  if (idx >= 0) store.sessions[idx] = currentResultSession;
  else store.sessions.push(currentResultSession);
  saveResultStore(store);
}

const sideName = (side) => (side === 0 ? 'left' : side === 1 ? 'right' : null);

function logListeningTrial({ wordId, chosenSide, targetSide, chosenChoiceId, correct, latencyMs }) {
  const session = ensureResultSession();
  session.listening.push({
    trial: session.listening.length + 1,
    word_id: wordId || null,
    chosen_side: sideName(chosenSide),
    target_side: sideName(targetSide),
    chosen_choice_id: chosenChoiceId || null,
    correct: Boolean(correct),
    latency_ms: Math.round(latencyMs),
    recorded_at: new Date().toISOString()
  });
  persistResultSession();
}

function logPronunciationAttempt({ wordId, score, stage, heard, expected }) {
  const session = ensureResultSession();
  session.pronunciation.push({
    attempt: session.pronunciation.length + 1,
    word_id: wordId || null,
    stage: stage || null,
    match_score: Math.round(score * 1000) / 1000,
    passed: score >= PRONUNCIATION_PASS_SCORE,
    heard_phonemes: Array.isArray(heard) ? heard.join(' ') : null,
    expected_phonemes: Array.isArray(expected) ? expected.join(' ') : null,
    recorded_at: new Date().toISOString()
  });
  persistResultSession();
}

function finishResultSession() {
  if (!currentResultSession) return;
  currentResultSession.completed = true;
  currentResultSession.finished_at = new Date().toISOString();
  persistResultSession();
}

// Restarting the lesson starts a new session at the next saved result.
function closeResultSession() {
  currentResultSession = null;
}

const RESULT_CSV_COLUMNS = [
  'session_id', 'participant_id', 'condition', 'language', 'session_started_at',
  'session_finished_at', 'session_completed', 'measure', 'number', 'word_id',
  'correct', 'latency_ms', 'chosen_side', 'target_side', 'chosen_choice_id',
  'match_score', 'passed', 'heard_phonemes', 'expected_phonemes', 'stage', 'recorded_at'
];

function csvCell(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// One row per measurement, so the file opens cleanly in Excel / Google Sheets.
function resultsToCSV(store) {
  const rows = [RESULT_CSV_COLUMNS.join(',')];
  store.sessions.forEach((s) => {
    const base = {
      session_id: s.session_id,
      participant_id: s.participant_id,
      condition: s.condition,
      language: s.language,
      session_started_at: s.started_at,
      session_finished_at: s.finished_at,
      session_completed: s.completed
    };
    (s.listening || []).forEach((t) => rows.push(RESULT_CSV_COLUMNS.map((col) => csvCell({
      ...base, ...t, measure: 'listening', number: t.trial
    }[col])).join(',')));
    (s.pronunciation || []).forEach((p) => rows.push(RESULT_CSV_COLUMNS.map((col) => csvCell({
      ...base, ...p, measure: 'pronunciation', number: p.attempt
    }[col])).join(',')));
  });
  return rows.join('\r\n');
}

function downloadResultsCSV() {
  const csv = resultsToCSV(loadResultStore());
  // BOM so Excel reads the file as UTF-8.
  const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  link.href = url;
  link.download = `gll_results_${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function clearSavedResults() {
  const count = loadResultStore().sessions.length;
  if (!count) return;
  if (!window.confirm(`Delete ${count} saved session(s) from this browser? Download them first if you need them. This cannot be undone.`)) return;
  memoryResultStore = null;
  currentResultSession = null;
  saveResultStore(emptyResultStore());
  if (STAGE_IDS[currentStageIdx] === 'results-history') renderResultsHistory();
}

let researchPanelCount = null;

function updateResearchPanelCount() {
  if (!researchPanelCount) return;
  researchPanelCount.textContent = String(loadResultStore().sessions.length);
}

// Researcher-only panel (?research). Learners never see it.
function setupResearchPanel() {
  if (!RESEARCH_MODE) return;
  const panel = document.createElement('div');
  panel.className = 'research-panel';
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Saved results (researcher tools)');
  panel.innerHTML = `
    <output class="research-panel-count" title="Saved sessions in this browser"></output>
    <output class="research-panel-condition" title="Study condition for this link">${STUDY_CONDITION}${PARTICIPANT_ID ? ' · ' + PARTICIPANT_ID : ''}</output>
    <button type="button" class="research-panel-btn research-download" aria-label="Download saved results as CSV" title="Download saved results (CSV)">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
    <button type="button" class="research-panel-btn research-clear" aria-label="Delete saved results from this browser" title="Delete saved results">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2m-7 0l1 12h8l1-12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>`;
  document.body.appendChild(panel);
  researchPanelCount = panel.querySelector('.research-panel-count');
  panel.querySelector('.research-download').addEventListener('click', downloadResultsCSV);
  panel.querySelector('.research-clear').addEventListener('click', clearSavedResults);
  updateResearchPanelCount();
}

// Console access for the team: gllResults.download(), gllResults.sessions()
window.gllResults = {
  sessions: () => loadResultStore().sessions,
  csv: () => resultsToCSV(loadResultStore()),
  download: downloadResultsCSV,
  clear: clearSavedResults
};

/* ============================================================
   12c. RESULTS HISTORY PAGE (#results-history, zero-text)
   Learners see every saved session without downloading anything:
   - a row of session cards, oldest -> newest, each with a listening
     bar (share of correct trials) and a pronunciation bar (average
     match score); a hollow dot marks a session that did not finish;
   - tapping a card shows its trials as word pictures: a moss ring
     for right / passed, a soft terracotta ring for wrong / not yet,
     a speed line under listening trials (fuller = faster) and a
     match fill under pronunciation attempts. Tapping a picture
     replays the word.
   With ?participant=… only that participant's sessions are shown.
   ============================================================ */
const MAX_HISTORY_SESSIONS = 12;
const SLOWEST_COUNTED_MS = 5000;
const resultsSessionList = document.getElementById('results-session-list');
const resultsListeningList = document.getElementById('results-listening-list');
const resultsPronunciationList = document.getElementById('results-pronunciation-list');
const resultsDetail = document.getElementById('results-session-detail');
const resultsEmpty = document.querySelector('#results-history .results-empty');
let resultsReturnStageId = 'story-preview-stage';
let selectedHistorySessionId = null;

function visibleHistorySessions() {
  const sessions = loadResultStore().sessions
    .filter((s) => (s.listening?.length || s.pronunciation?.length))
    .filter((s) => !PARTICIPANT_ID || s.participant_id === PARTICIPANT_ID);
  return sessions.slice(-MAX_HISTORY_SESSIONS);
}

function sessionListeningShare(s) {
  const trials = s.listening || [];
  return trials.length ? trials.filter((t) => t.correct).length / trials.length : 0;
}

function sessionPronunciationAverage(s) {
  const attempts = s.pronunciation || [];
  return attempts.length ? attempts.reduce((sum, a) => sum + a.match_score, 0) / attempts.length : 0;
}

function percent(value) {
  return `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`;
}

function makeWordPicture(wordId) {
  const img = document.createElement('img');
  img.className = 'results-trial-pic';
  img.alt = '';
  const word = findLessonItem(wordId);
  setImgWithFallback(img, word?.visual_url, wordId);
  return img;
}

function makeTrialButton(wordId, passed, ariaLabel) {
  const li = document.createElement('li');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `results-trial ${passed ? 'passed' : 'not-yet'}`;
  btn.setAttribute('aria-label', ariaLabel);
  btn.appendChild(makeWordPicture(wordId));
  btn.addEventListener('click', () => {
    const word = findLessonItem(wordId);
    if (word) playAudio(getTargetAudio(word));
  });
  li.appendChild(btn);
  return { li, btn };
}

function makeMeter(kind, fraction) {
  const meter = document.createElement('div');
  meter.className = `results-meter results-meter-${kind}`;
  meter.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('div');
  fill.className = 'results-meter-fill';
  fill.style.width = percent(fraction);
  meter.appendChild(fill);
  return meter;
}

function renderHistoryDetail(session) {
  if (!resultsListeningList || !resultsPronunciationList) return;
  resultsListeningList.innerHTML = '';
  resultsPronunciationList.innerHTML = '';
  if (!session) return;

  (session.listening || []).forEach((t) => {
    const { li, btn } = makeTrialButton(
      t.word_id,
      t.correct,
      `${t.word_id}: ${t.correct ? 'correct' : 'not correct'}, ${t.latency_ms} ms`
    );
    // Fuller line = faster answer (about 0.3 s full, 5 s or slower nearly empty).
    const speed = 1 - Math.min(t.latency_ms, SLOWEST_COUNTED_MS) / SLOWEST_COUNTED_MS;
    btn.appendChild(makeMeter('speed', Math.max(0.06, speed)));
    resultsListeningList.appendChild(li);
  });

  (session.pronunciation || []).forEach((p) => {
    const { li, btn } = makeTrialButton(
      p.word_id,
      p.passed,
      `${p.word_id}: ${Math.round(p.match_score * 100)}% match`
    );
    btn.appendChild(makeMeter('match', p.match_score));
    resultsPronunciationList.appendChild(li);
  });
}

function renderResultsHistory() {
  if (!resultsSessionList) return;
  const sessions = visibleHistorySessions();
  resultsSessionList.innerHTML = '';
  if (resultsEmpty) resultsEmpty.hidden = sessions.length > 0;
  if (resultsDetail) resultsDetail.hidden = sessions.length === 0;
  if (!sessions.length) {
    renderHistoryDetail(null);
    return;
  }

  if (!sessions.some((s) => s.session_id === selectedHistorySessionId)) {
    selectedHistorySessionId = sessions[sessions.length - 1].session_id;
  }

  sessions.forEach((s, i) => {
    const listening = sessionListeningShare(s);
    const pronunciation = sessionPronunciationAverage(s);
    const li = document.createElement('li');
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'results-session-card';
    card.classList.toggle('selected', s.session_id === selectedHistorySessionId);
    card.classList.toggle('unfinished', !s.completed);
    card.setAttribute('aria-pressed', String(s.session_id === selectedHistorySessionId));
    card.setAttribute('aria-label', [
      `Session ${i + 1} of ${sessions.length}`,
      s.listening?.length ? `listening ${s.listening.filter((t) => t.correct).length} of ${s.listening.length} correct` : 'no listening',
      s.pronunciation?.length ? `pronunciation ${Math.round(pronunciation * 100)}% match` : 'no pronunciation',
      s.completed ? 'finished' : 'not finished'
    ].join(', '));

    const bars = document.createElement('div');
    bars.className = 'results-card-bars';
    [['listening', listening], ['pronunciation', pronunciation]].forEach(([kind, value]) => {
      const bar = document.createElement('div');
      bar.className = `results-card-bar results-card-bar-${kind}`;
      const fill = document.createElement('div');
      fill.className = 'results-card-bar-fill';
      fill.style.height = percent(value);
      bar.appendChild(fill);
      bars.appendChild(bar);
    });
    const dot = document.createElement('i');
    dot.className = 'results-card-dot';
    card.append(bars, dot);

    card.addEventListener('click', () => {
      selectedHistorySessionId = s.session_id;
      renderResultsHistory();
    });
    li.appendChild(card);
    resultsSessionList.appendChild(li);
  });

  renderHistoryDetail(sessions.find((s) => s.session_id === selectedHistorySessionId));
  // Newest session is on the right; keep it in view.
  resultsSessionList.scrollLeft = resultsSessionList.scrollWidth;
}

function openResultsHistory() {
  const fromId = STAGE_IDS[currentStageIdx];
  if (fromId !== 'results-history') resultsReturnStageId = fromId;
  selectedHistorySessionId = null; // show the newest session first
  goToStage('results-history');
}

function setupResultsHistory() {
  document.querySelectorAll('.results-open-btn').forEach((btn) => onActivate(btn, openResultsHistory));
  const backBtn = document.querySelector('.results-back-btn');
  if (backBtn) onActivate(backBtn, () => goToStage(resultsReturnStageId || 'story-preview-stage'));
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
  setupResultsHistory();
  setupStageNavigation();
  setupResearchPanel();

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
      showStoryScene(Math.min(storyIndex, STORY.scenes.length - 1), STAGE_IDS[currentStageIdx] === 'story-lesson-stage');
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
      renderReviewStage();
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
        renderReviewStage();
      }
    })
    .catch((err) => console.warn('lesson_data.json load error (running on fallback):', err));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
