# Pilot day sheet (Hokkien)

## Before the first classmate
1. Double-click **`start_pilot.bat`** in the project folder. Chrome opens a list of links; keep the black window open until you finish.
2. Use **Chrome** on one laptop for everyone, with headphones. Set the volume yourself.
3. If you made practice runs in that browser, open `http://localhost:8765/index.html?research` and delete them with the bin icon.

## For each classmate
1. Ask: *"Do you know Hokkien, Mandarin or another language with tones?"* Write the answer. No names.
2. Open their link. Go down the list in order; nobody chooses their version.
3. Say: *"Learn the words, then answer the questions. I can't help until you see the check mark."*
4. Wait for the check mark, then tick **Done**. Don't tell them their score.

**Save as you go:** after every few classmates, download the CSV (see the last section). Saved results live only in the browser and can be lost.

| Code | Version | Link | Tonal language? | Done | Notes |
|---|---|---|---|---|---|
| p01 | Zero-Text | http://localhost:8765/pilot.html?participant=p01 |  |  |  |
| p02 | Text | http://localhost:8765/pilot.html?participant=p02&condition=text |  |  |  |
| p03 | Zero-Text | http://localhost:8765/pilot.html?participant=p03 |  |  |  |
| p04 | Text | http://localhost:8765/pilot.html?participant=p04&condition=text |  |  |  |
| p05 | Zero-Text | http://localhost:8765/pilot.html?participant=p05 |  |  |  |
| p06 | Text | http://localhost:8765/pilot.html?participant=p06&condition=text |  |  |  |
| p07 | Zero-Text | http://localhost:8765/pilot.html?participant=p07 |  |  |  |
| p08 | Text | http://localhost:8765/pilot.html?participant=p08&condition=text |  |  |  |
| p09 | Zero-Text | http://localhost:8765/pilot.html?participant=p09 |  |  |  |
| p10 | Text | http://localhost:8765/pilot.html?participant=p10&condition=text |  |  |  |
| p11 | Zero-Text | http://localhost:8765/pilot.html?participant=p11 |  |  |  |
| p12 | Text | http://localhost:8765/pilot.html?participant=p12&condition=text |  |  |  |
| p13 | Zero-Text | http://localhost:8765/pilot.html?participant=p13 |  |  |  |
| p14 | Text | http://localhost:8765/pilot.html?participant=p14&condition=text |  |  |  |
| p15 | Zero-Text | http://localhost:8765/pilot.html?participant=p15 |  |  |  |
| p16 | Text | http://localhost:8765/pilot.html?participant=p16&condition=text |  |  |  |

## After the last classmate
1. Open `http://localhost:8765/index.html?research` in the same browser and click the download arrow.
2. Move the CSV into `analysis/data/`.
3. Run this from the project folder:

   ```powershell
   python analysis/analyze_pilot.py analysis/data/*.csv --language nan
   ```

4. The Results draft, tables and charts are in `analysis/output/`.
