/* ============================================================
   Pilot study: Zero-Text vs Text-Control, Taiwanese Hokkien

   Learn 6 words (picture + native recording, 3 rounds), then hear
   a word and pick its picture (12 questions). Each question offers
   the word and its sound-alike, so chance is 50 %.

   Link:  pilot.html?participant=p01                  -> Zero-Text
          pilot.html?participant=p02&condition=text   -> Text-Control
   The only difference between the two: Text-Control also shows the
   written word (Tâi-lô) while learning. The test is identical.

   Results use the same storage and columns as the main app, so
   index.html?research downloads them and analysis/analyze_pilot.py
   reads them.

   Recordings: audio/hokkien/SOURCES.md (CC BY-ND, do not edit them).
   Pictures are emoji; replace with drawings or photos if wanted.
   ============================================================ */
(() => {
  const WORDS = {
    dog:    { picture: '🐕', text: 'káu',   audio: 'audio/hokkien/dog_4329.mp3' },
    monkey: { picture: '🐒', text: 'kâu',   audio: 'audio/hokkien/monkey_8571.mp3' },
    tree:   { picture: '🌳', text: 'tshiū', audio: 'audio/hokkien/tree_11698.mp3' },
    hand:   { picture: '✋', text: 'tshiú', audio: 'audio/hokkien/hand_794.mp3' },
    flower: { picture: '🌸', text: 'hue',   audio: 'audio/hokkien/flower_4426.mp3' },
    fire:   { picture: '🔥', text: 'hué',   audio: 'audio/hokkien/fire_1211.mp3' }
  };
  const PAIRS = [['dog', 'monkey'], ['tree', 'hand'], ['flower', 'fire']];
  const LEARNING_ROUNDS = 3;
  const RESULTS_STORAGE_KEY = 'gll_results_v1'; // shared with script.js

  const params = new URLSearchParams(window.location.search);
  const textControl = ['text', 'text-control', 'text-label'].includes((params.get('condition') || '').toLowerCase());
  const participantId = (params.get('participant') || '').trim().slice(0, 40) || null;

  const ids = PAIRS.flat();
  const sounds = Object.fromEntries(ids.map((id) => {
    const audio = new Audio(WORDS[id].audio);
    audio.preload = 'auto';
    return [id, audio];
  }));

  const $ = (id) => document.getElementById(id);
  const choiceButtons = [...document.querySelectorAll('.choice')];

  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // Shuffle so that the same word never comes twice in a row.
  function shuffleNoRepeat(list, keyOf, previous = null) {
    for (;;) {
      const out = shuffle(list);
      if (out.every((item, i) => keyOf(item) !== (i ? keyOf(out[i - 1]) : previous))) return out;
    }
  }

  // Learning: first round keeps each sound-alike pair together, then mixed.
  const cards = [...ids];
  for (let round = 1; round < LEARNING_ROUNDS; round += 1) {
    cards.push(...shuffleNoRepeat(ids, (id) => id, cards[cards.length - 1]));
  }

  // Test: every word twice, once with its picture on the left, once on the right.
  const trials = shuffleNoRepeat(
    ids.flatMap((id) => [{ target: id, side: 0 }, { target: id, side: 1 }]),
    (trial) => trial.target
  );

  const totalSteps = cards.length + trials.length;
  let cardIndex = 0;
  let trialIndex = 0;
  let startedAt = null; // when the current test word began playing
  let answered = false;
  let session = null;
  let current = null;

  function show(screenId) {
    document.querySelectorAll('.screen').forEach((el) => el.classList.toggle('active', el.id === screenId));
  }

  function setProgress(done) {
    $('progress').style.width = `${(done / totalSteps) * 100}%`;
  }

  function play(id, { onStart, onEnd, onError } = {}) {
    if (current) {
      current.onplaying = current.onended = null;
      current.pause();
    }
    current = sounds[id];
    current.onplaying = () => onStart?.();
    current.onended = () => onEnd?.();
    current.currentTime = 0;
    current.play().catch((err) => {
      console.warn('Recording could not be played:', id, err);
      onError?.();
    });
  }

  /* ---------- learning ---------- */

  function playCard() {
    const id = cards[cardIndex];
    const replay = $('learn-replay');
    replay.classList.remove('audio-error');
    play(id, {
      onEnd: () => { $('learn-next').disabled = false; }, // must hear it once
      onError: () => replay.classList.add('audio-error')
    });
  }

  function showCard() {
    const word = WORDS[cards[cardIndex]];
    $('learn-picture').textContent = word.picture;
    $('learn-picture').setAttribute('aria-label', cards[cardIndex]);
    $('learn-text').textContent = textControl ? word.text : '';
    $('learn-next').disabled = true;
    setProgress(cardIndex);
    playCard();
  }

  /* ---------- test ---------- */

  function playPrompt() {
    const ear = $('test-replay');
    ear.classList.remove('audio-error');
    play(trials[trialIndex].target, {
      onStart: () => {
        ear.classList.add('playing');
        if (startedAt === null && !answered) {
          startedAt = performance.now(); // replays do not restart the clock
          choiceButtons.forEach((btn) => { btn.disabled = false; });
        }
      },
      onEnd: () => ear.classList.remove('playing'),
      onError: () => ear.classList.add('audio-error')
    });
  }

  function showTrial() {
    const { target, side } = trials[trialIndex];
    const pair = PAIRS.find((p) => p.includes(target));
    const other = pair.find((id) => id !== target);
    const offered = side === 0 ? [target, other] : [other, target];
    choiceButtons.forEach((btn, i) => {
      btn.textContent = WORDS[offered[i]].picture;
      btn.dataset.word = offered[i];
      btn.setAttribute('aria-label', offered[i]);
      btn.classList.remove('picked');
      btn.disabled = true;
    });
    startedAt = null;
    answered = false;
    setProgress(cards.length + trialIndex);
    playPrompt();
  }

  function answer(button) {
    if (answered || startedAt === null) return;
    answered = true;
    const latency = performance.now() - startedAt;
    const chosenSide = Number(button.dataset.side);
    const { target, side } = trials[trialIndex];
    button.classList.add('picked');
    choiceButtons.forEach((btn) => { btn.disabled = true; });
    logTrial({ target, side, chosenSide, chosen: button.dataset.word, latency });

    window.setTimeout(() => {
      trialIndex += 1;
      if (trialIndex < trials.length) showTrial();
      else finish();
    }, 600);
  }

  /* ---------- saving ---------- */

  function save() {
    try {
      const raw = window.localStorage.getItem(RESULTS_STORAGE_KEY);
      const store = raw ? JSON.parse(raw) : { schema_version: 1, sessions: [] };
      const index = store.sessions.findIndex((s) => s.session_id === session.session_id);
      if (index >= 0) store.sessions[index] = session;
      else store.sessions.push(session);
      window.localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(store));
    } catch (err) {
      // Never overwrite saved results that cannot be read; tell the researcher.
      console.error('Results could not be saved:', err);
      window.alert('Results could not be saved in this browser. Please tell the researcher.');
    }
  }

  let startedIso = null;

  function logTrial({ target, side, chosenSide, chosen, latency }) {
    if (!session) {
      session = {
        session_id: window.crypto?.randomUUID?.() || `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        participant_id: participantId,
        condition: textControl ? 'text-control' : 'zero-text',
        language: 'nan', // Taiwanese Hokkien
        started_at: startedIso,
        finished_at: null,
        completed: false,
        listening: [],
        pronunciation: []
      };
    }
    session.listening.push({
      trial: session.listening.length + 1,
      word_id: target,
      chosen_side: chosenSide === 0 ? 'left' : 'right',
      target_side: side === 0 ? 'left' : 'right',
      chosen_choice_id: chosen,
      correct: chosen === target,
      latency_ms: Math.round(latency),
      recorded_at: new Date().toISOString()
    });
    save();
  }

  function finish() {
    session.completed = true;
    session.finished_at = new Date().toISOString();
    save();
    setProgress(totalSteps);
    show('done');
  }

  /* ---------- buttons ---------- */

  $('no-code').hidden = Boolean(participantId);
  $('start-btn').addEventListener('click', () => {
    startedIso = new Date().toISOString();
    show('learn');
    showCard();
  });
  $('learn-replay').addEventListener('click', playCard);
  $('learn-next').addEventListener('click', () => {
    cardIndex += 1;
    if (cardIndex < cards.length) {
      showCard();
      return;
    }
    current?.pause();
    setProgress(cards.length);
    show('ready');
  });
  $('ready-btn').addEventListener('click', () => {
    show('test');
    showTrial();
  });
  $('test-replay').addEventListener('click', () => { if (!answered) playPrompt(); });
  choiceButtons.forEach((btn) => btn.addEventListener('click', () => answer(btn)));
})();
