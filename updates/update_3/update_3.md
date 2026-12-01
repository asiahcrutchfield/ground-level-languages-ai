# Update 3 — Model Architecture & Story Experience

**Start date:** 2026-11-24  
**End date:** 2026-12-01

## Core Objectives

- Describe the AI models and audio-processing pipeline used by the project.
- Extend the lesson flow with a story preview and audio story experience.
- Build the garden main menu and English language-selection screen.

## What Was Built

- **Offline acoustic pipeline (`gll_intro_to_ai.ipynb`):** Uses Torchaudio `MMS_FA` to produce frame-level audio emissions and align the canonical word phoneme sequence with CTC forced alignment. The notebook uses a word-to-phoneme lexicon and exports per-phoneme audio segments, with a proportional-duration fallback when alignment is unavailable.
- **Pitch and humming pipeline:** Uses TorchCREPE to estimate fundamental frequency (`F₀`) and periodicity. Custom synthesis code combines that contour with an audio energy envelope to create humming tracks; CREPE estimates pitch but does not itself synthesize the hum.
- **Supporting audio tools:** Librosa loads, trims, and measures audio; SciPy finds energy peaks for syllable timing; NumPy and PyTorch support numerical processing and model execution; SoundFile writes WAV assets. Isolated phoneme recordings are downloaded from the Oxford-labeled phoneme collection hosted in the `xiaozhah/phoneme_audio` repository.
- **Story experience:** Added a story preview carousel, story player, story data, and a seven-stage lesson flow from story preview through the diagnostic. Added the first cat story.
- **Garden entry screens:** Added main-menu and language-selection scaffolding, including the English seed and layered garden artwork (background, archway, tree, footpath, footsteps, and pond). Updated the story-section visuals and consolidated redundant HTML/CSS/JavaScript.

## What Worked

- The notebook produces lesson phoneme, syllable, and humming assets for the five vocabulary words and packages their metadata in `lesson_data.json`.
- The story preview and story player are wired into the lesson flow and use the story data to display scenes and play audio.
- The language-selection template renders the English seed, and the main-menu artwork is separated into composited image layers.

## Needs Improvement

- The browser app does not run MMS_FA or TorchCREPE at runtime. These models are used in the offline notebook to prepare static assets; learner pronunciation in the browser is still compared using a coarse waveform-envelope similarity proxy.
- The current browser does not perform phoneme-level error localization, Goodness of Pronunciation scoring, or learner-specific pitch analysis.
- The story collection and language selector are still small scaffolds: the archive contains the first cat story and English as the available language.
- The notebook describes and uses the model pipeline, but the archive does not include dedicated architecture diagrams. Add credited figures or original diagrams to the presentation materials if the objective includes slide-ready visuals.

## Task Divisions

### Aziz

- Implemented the story preview, story player, and seven-stage lesson flow.

### Asiah

- Added the main-menu and language-selection scaffolding and garden/seed image assets; updated the story-section presentation and cleaned up frontend code.

### Moa and Yuka

- The archive’s commit history does not identify additional completed work for these contributors during this update period.
