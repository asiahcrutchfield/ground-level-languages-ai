# Ground Level Languages

**An acoustic-first, zero-text language acquisition prototype powered by an offline Torchaudio `MMS_FA` & `TorchCREPE` audio pipeline and a client-side Web Audio learning engine.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-2D6A4F?style=for-the-badge)](https://ground-level-languages-ai.vercel.app)
[![Colab Pipeline](https://img.shields.io/badge/Audio_Pipeline-Google_Colab-C86D51?style=for-the-badge)](https://colab.research.google.com/github/asiahcrutchfield/ground-level-languages-ai/blob/ai-audio/gll_intro_to_ai.ipynb)

> **Live Prototype:** [https://ground-level-languages-ai.vercel.app](https://ground-level-languages-ai.vercel.app)

---

## Overview & Core Thesis

Traditional language-learning apps force adult learners to read letters, translations, Pinyin, or IPA from Day 1. While effective for literacy, early orthographic exposure triggers **L1 phonetic filtering**: adult brains default to native-language reading habits instead of accurately parsing unfamiliar phonemes, syllable timing, and pitch contours in natural speech (Werker & Tees, 1984; Kuhl, 2004).

**Ground Level Languages** removes written text, translations, and prescriptive rules at **Level 0**:

- **Zero Text & Zero Translations:** Written words, Romanization, IPA labels, and L1 dictionary definitions are hidden across the Level 0 interface (enforced in CSS, with only a temporary `.language-seed-label` reveal on the language-selection screen).
- **Concrete Sensory Anchoring:** Every Level 0 word (*cat, dog, walk, jump, tree*) and story scene is paired with unambiguous physical visuals and native audio rather than abstract vocabulary.
- **Descriptive Acoustic Breakdowns:** Instead of textbook tone arrows or articulatory lectures, words are broken down into abstract, non-prescriptive shapes representing **consonants** (`●`), **vowels** (`▲`), **syllable cadence** (proportional duration bars), and **stripped $F_0$ humming melodies**.
- **Low-Pressure, Perception-First Flow:** Learners train auditory discrimination before vocal production, without streaks, countdown timers, points, or harsh red error marks.

---

## How It Works: 7-Step Learner Flow

After passing through the layered botanical **Main Menu (`#main-menu`)** and **Language Selection (`#language-selection-wrapper`)** (currently scaffolded with English), learners move through a 7-stage Level 0 cycle (`index.html`, `script.js`):

```text
1. Story Preview (#story-primer)
      │  Tap through 3 pond-veiled teaser cards
      ▼
2. Vocabulary Primer (#vocab-stage)
      │  Explore 3+ concrete words via phonemes (●/▲), syllables, & humming
      ▼
3. Story Player (#story-stage)
      │  View animal-POV scenes & tap sentence dots for audio narration
      ▼
4. Listening Assessment (#listening-test)
      │  Complete 3 minimal-pair 2-choice trials (tracks accuracy & ms latency)
      ▼
5. Pronunciation Assessment (#pronunciation-test)
      │  Record 2 spoken attempts via MediaRecorder (3.5s auto-stop)
      ▼
6. Side-by-Side Acoustic Review (#test-review-wrapper)
      │  Replay user vs. native target waveforms & view calm match badge
      ▼
7. Diagnostic Overview (#diagnostic-stage)
         Compare listening vs. pronunciation bars & restart cycle
```

### Stage Breakdown & Zero-Text Botanical Rules

| Stage | Screen ID | What Happens |
| :--- | :--- | :--- |
| **1. Story Preview** | `#story-primer` | Veiled pond-scene carousel sparks curiosity without audio spoilers; viewing **3 cards** unlocks `#vocab-stage`. |
| **2. Vocabulary Primer** | `#vocab-stage` | Concrete visuals (`images/visuals/`) paired with audio-first playback and interactive breakdowns: terracotta circles (`●`) for consonants, moss-green triangles (`▲`) for vowels, duration-scaled syllable bars, and stripped humming tone badges (`solid`, `ring`, `dot`). Exploring **3 words** unlocks `#story-stage`. |
| **3. Story Player** | `#story-stage` | 8-scene animal-POV story (`story_data.json` / `stories/cat/story_1.md`) with a pond-reflection carousel and sentence-dot scrubbing (uses `speechSynthesis` narration fallback where recorded sentence clips are `null`). |
| **4. Listening Assessment** | `#listening-test` | 3-trial, 2-choice minimal-pair discrimination (`cat`/`cot`, `dog`/`dug`, `walk`/`woke`, `jump`/`chump`, `tree`/`three` from `assessment_data.json`). Records correctness and reaction latency (`ms`) in session memory. |
| **5. Pronunciation Assessment** | `#pronunciation-test` | Prompts the learner with native audio and captures 2 microphone recordings via `MediaRecorder` (manual stop or 3.5-second timeout) with real-time frequency-bar feedback. |
| **6. Acoustic Review** | `#test-review-wrapper` | Side-by-side 28-bar waveform comparison and replay against the native target (falling back to `audio/test_bank/mock_attempts/` if no mic recording exists). Uses a calm botanical match badge (`>= 0.82` green check vs. amber practice dots). |
| **7. Diagnostic Overview** | `#diagnostic-stage` | Displays session listening accuracy (left bar) and mean pronunciation envelope similarity (right bar) flanking a central mountain emblem—no numeric scores, percentages, or streaks. |

> **QA Navigation Note:** A floating vertical dot bar (`.stage-nav`) allows direct jumping to any of the 7 stages during demos and testing, bypassing sequential unlock requirements.

---

## System Architecture: Offline AI Pipeline vs. Client-Side Runtime

Ground Level Languages strictly separates **offline acoustic asset generation** from **live browser execution**. The hosted web app is 100% static and client-side with no live backend server, model inference API, or persistent database.

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                OFFLINE PREPARATION PIPELINE (Google Colab)                │
│                         gll_intro_to_ai.ipynb                             │
├───────────────────────────────────────────────────────────────────────────┤
│  Raw Native Word Audio (audio/*.mp3) + WORD_PHONEME_LEXICON               │
│     ├─► Torchaudio MMS_FA (CTC Forced Alignment) ─► Phoneme slices (*_p*) │
│     ├─► Oxford IPA Audio (xiaozhah/phoneme_audio)─► audio/phonemes/*.wav  │
│     ├─► Librosa & SciPy (RMS + find_peaks)       ─► Syllable clips (*_s*) │
│     └─► TorchCREPE (full / Viterbi F0 + gating)  ─► Humming WAV (*_hum)   │
│                                                                           │
│  Outputs: lesson_data.json + audio/slices/*.wav + audio/phonemes/*.wav    │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     │ Static Assets & JSON Manifests
                                     ▼
┌───────────────────────────────────────────────────────────────────────────┐
│              CLIENT-SIDE RUNTIME (Vercel Static Hosting)                  │
│                     index.html  /  style.css  /  script.js                │
├───────────────────────────────────────────────────────────────────────────┤
│  • Loads lesson_data.json, assessment_data.json, story_data.json          │
│    (with embedded FALLBACK_ITEMS & FALLBACK_STORY resilience)             │
│  • Story Narration Fallback: Browser Web Speech API (speechSynthesis)     │
│  • Pronunciation Capture & Scoring Proxy (Web Audio API):                 │
│      MediaRecorder ─► OfflineAudioContext (16 kHz mono 16-bit PCM WAV)    │
│      ─► 28-peak normalized amplitude envelope (0.14 floor)                │
│      ─► Mean absolute difference similarity: max(0, 1 - diff)             │
│      ─► Review match threshold: >= 0.82                                   │
└───────────────────────────────────────────────────────────────────────────┘
```

### Technical Ground-Truth Clarification

- **Offline Models (`gll_intro_to_ai.ipynb`):** Uses **Torchaudio `MMS_FA`** (with proportional-duration fallback if alignment spans do not match the lexicon), **TorchCREPE** (`full` model with Viterbi decoding for $F_0$ pitch and periodicity estimation plus custom dual-harmonic sine humming synthesis), **Librosa**, **SciPy** (`find_peaks`), **SoundFile**, **NumPy**, and **PyTorch**.
- **Live Browser Prototype (`script.js`):** Pronunciation feedback currently runs a **28-peak normalized waveform-envelope similarity proxy** in JavaScript rather than live forced alignment or pitch scoring. In-browser phoneme-level Goodness of Pronunciation (GOP) scoring, sub-word error localization, and learner-specific pitch contour comparison remain part of the server-side research roadmap.

---

## Repository Structure

```text
ground-level-languages-ai/
├── index.html                  # Zero-text entry menus & 7-stage learning UI
├── style.css                   # Earthy botanical theme & CSS zero-text rules
├── script.js                   # Stage flow, Web Audio capture, 28-peak proxy, & fallbacks
├── gll_intro_to_ai.ipynb       # Offline Colab pipeline (MMS_FA, TorchCREPE, Librosa, SciPy)
├── lesson_data.json            # Generated Level 0 word manifest (phonemes, syllables, tones)
├── assessment_data.json        # Minimal-pair distractors & mock pronunciation attempts
├── story_data.json             # 8-scene cat story manifest & narration fallback metadata
├── README.md                   # Project overview & technical documentation
├── audio/                      # Native word MP3s, Oxford phoneme WAVs, slices, & test_bank/
│   ├── phonemes/               # 16 kHz mono isolated reference phonemes
│   ├── slices/                 # MMS_FA phoneme slices, syllable slices, & _hum.wav tracks
│   └── test_bank/              # Minimal-pair distractors/ and mock_attempts/ WAVs
├── design_bible/               # Academic proposal, design philosophy, flow, & technical notes
├── images/                     # Botanical UI layers, sensory symbols, & concrete visuals/
├── research/                   # Concept brief, value proposition, & competitor analysis
│   └── competitors/            # Structured evaluations & UI screenshots
├── stories/                    # Source narrative scripts (cat/story_1.md)
└── updates/                    # Weekly sprint logs & presentation artifacts (update_1..6)
```

---

## Research Scope & Roadmap

### Target Language Tiers

To validate zero-text acquisition across varying resource levels (see [`design_bible/academic_proposal.md`](design_bible/academic_proposal.md)):

1. **Tier 1 — High-Resource Languages (English & Mandarin Chinese):** Baseline $F_0$ pitch contour tracking and L1 phonetic interference testing.
2. **Tier 2 — Low-Resource / Non-Standardized Scripts (Taiwanese Hokkien / Tâi-gî):** Validate tone sandhi parsing and orthography independence without relying on standardized text.
3. **Tier 3 — Unwritten / Oral-Only Languages (e.g., Ainu, Tatar, regional dialects):** Rapidly build functional audio-visual modules directly from native speaker recordings and universal imagery without commercial text datasets.

### Research progress and upcoming milestones

- **Competitor Synthesis ([`research/competitors/competitors.md`](research/competitors/competitors.md)):** Benchmarking 7 language tools (Duolingo, The Mimic Method, Drops, Finding Your Mandarin Voice, Mandarin Companion, ELSA Speak, Pimsleur) across Marketing, Design, Text Reliance, Ear Training, Teaching Approach, and Scalability.
- **Experimental A/B Pilot (`Zero-Text` vs. `Text-Control`):** The Taiwanese Hokkien pilot included 12 classmates. Neither listening accuracy nor response time differed reliably between conditions. See the [pilot methodology and results](research/pilot_results.md) and [paper-ready Table I and figures](analysis/output/paper/results_paper.md).
- **Mobile-First UI Redesign:** Adapting the botanical 7-stage interface for touch-first mobile screens.
- **Backend Acoustic Diagnostics Roadmap:** Moving from the client-side 28-peak envelope proxy toward server-side `MMS_FA` sub-word error localization, GOP scoring, and `TorchCREPE` learner pitch comparison.

---

## Team & Attribution

- **Asiah Crutchfield (孫賽亞)** — Project Lead, AI Pipeline & System Architecture
- **Moa** — Competitor Research & UI/UX Feedback
- **Yuka (優花)** — Frontend Layout, Visual Design & Competitor Research
- **Aziz (艾字裴)** — Assessment Logic, Story Player Integration & Competitor Research
