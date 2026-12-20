# Pilot Test Protocol: Zero-Text vs Text-Control

**Owner:** Aziz · **Measures:** Listening Accuracy (%) and Response Time (ms)

## Hokkien pilot (use this one)
The team chose Taiwanese Hokkien, a language classmates are unlikely to know. It runs on its own page, `pilot.html`, which leads each person straight through:

1. **Learn:** 6 words (dog, monkey, tree, hand, flower, fire), picture + native recording, 3 rounds. Text-Control also sees the Tâi-lô spelling.
2. **Test:** 12 questions. Hear a word, pick its picture out of two (the word and its sound-alike). No right/wrong feedback.
3. **Done:** a check mark. The session then counts as completed.

```powershell
python analysis/make_links.py --hokkien --n 20
```

Give each person their link, use headphones, and ask (and write down) whether they know Hokkien, Mandarin or another tonal language. Afterwards open `http://localhost:8765/index.html?research` in the same browser, delete nothing until the CSV is saved, and run:

```powershell
python analysis/analyze_pilot.py analysis/data/*.csv --language nan
```

Recordings and their license: `audio/hokkien/SOURCES.md`.

The sections below describe the earlier English version in the main app. The notes on saving data and writing the Results still apply.

## Question
Do learners who learn new words with **no written text** (Zero-Text) recognise the sounds as well and as fast as learners who see the **written word** (Text-Control)?

## The two conditions
Both groups use the **same app, same lesson, same listening test**. Only the *learning* screens differ.

| | Zero-Text | Text-Control |
|---|---|---|
| Vocabulary Primer | picture + sound | picture + sound + **written word** under the picture |
| Story Player | picture + narration | picture + narration + **written sentence** under the picture |
| Listening Assessment | sound only | sound only (identical) |

The test itself is sound only for both groups, so any difference comes from how the words were learned.

## Before the session
1. **Deploy or run the latest `main`.** The `?condition=text` and `?trials=5` options must be in the version you use (locally: `http://localhost:8765/`).
2. **Make the link sheet** (alternates the two conditions):

   ```powershell
   python analysis/make_links.py --base http://localhost:8765/ --n 20 --trials 5
   ```

3. **Decide the order people take part in** (e.g. in the order they sit down), then give p01, p02, p03 … in that order. Alternating gives two equal groups. Do not let people choose their condition.
4. **Aim for at least 8–10 people per group.** With fewer than 5 per group the analysis only shows a direction.
5. **Use headphones** in a quiet room, the same device type for everyone if possible. Set the volume yourself.

## Running one participant (about 5 minutes)
1. Open their link on the device (the link already contains their code and condition). Do not tell them which condition they have.
2. Say the same sentence to everyone: *"Go through the lesson at your own pace. There are no instructions in the app; just try things. I can't help until you finish."*
3. They go through: Story Preview → Vocabulary Primer → Story Player → Assessments → Review → Diagnostic. The listening test has **5 questions** (`trials=5`).
4. Do not help or hint during the lesson. Write down anything that confused them (this is useful for the design work).
5. **They must reach the Diagnostic screen** (the last step), so the session counts as completed.
6. One run per person. If someone reloads or restarts, only their **first** session is analysed.

## Saving the data
Results are stored **in the browser of the device that was used**, so:

- **One shared laptop (easiest):** all participants' results are saved in the same browser. After the last participant, open `http://localhost:8765/?research` **in that same browser**. A small panel appears at the bottom left (the number is the saved sessions). Click the **download arrow**: one CSV contains everyone, with their codes. The participant links do not show this panel, so participants cannot delete anything.
- **Different devices:** export the CSV from each device, then analyse all the files together.
- **Do not click the bin icon** until the CSV is saved somewhere safe (a copy on a USB stick or cloud folder).
- Rows only contain the participant code (p01, p02 …), the condition, which word, right/wrong and the time. No names, no recordings.

## Analysing
Put the CSV file(s) in a folder (e.g. `analysis/data/`), then:

```powershell
python analysis/analyze_pilot.py analysis/data/*.csv
```

This writes to `analysis/output/`:

| File | What it is |
|---|---|
| `results_section.md` | draft **Results** text with the numbers filled in, followed by all tables |
| `tables.md` | Tables 1–4 (design, accuracy and response time by group, statistics, every participant) |
| `figure1_accuracy.png` | Listening Accuracy by condition (bars, 95 % CI, every participant as a dot, chance line) |
| `figure2_response_time.png` | Response Time by condition |
| `figure3_accuracy_vs_speed.png` | accuracy against speed, one dot per participant |
| `participants.csv` | one row per participant (open in Excel) |

How the numbers are calculated (also written at the top of `analysis/analyze_pilot.py`):

- **Listening Accuracy (%)** = correct answers ÷ all listening answers, per participant. Chance = 50 % (two sounds to choose from).
- **Response Time (ms)** = average time from the prompt to the answer, on **correct** answers only. Answers slower than 15 s are treated as interruptions and left out of the Response Time (change with `--max-rt`).
- Each **participant counts once** (their first session). Groups are compared with the difference of means, Cohen's d and a permutation test, which does not assume a bell-shaped distribution and suits small groups.

## Writing the Results section
Start from `results_section.md`, then:

1. Check every number against the tables.
2. Keep the wording honest: with a small pilot, say "did not differ reliably" instead of "no effect".
3. Put the figures next to the paragraphs that mention them (Figure 1, Figure 2).
4. Keep the **Limitations** list. The most important one:

> **The test words are English and your classmates already know them.** Reading support cannot help or hurt much when the word is already known. If both groups score near ceiling, this does not show that text makes no difference; it only shows the words were too easy. A fair test needs words in a language the testers do not know (the second-language idea in the plan).

## Quick self-test of the pipeline
Before the real session, run two people through (one per condition), download the CSV and run the analysis script on it. It will warn about too few participants, but you will see that the data arrives and the files are created. Then **delete those test rows** (bin icon) so they do not mix with the real data.
