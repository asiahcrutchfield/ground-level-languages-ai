# V. Results (paper-ready draft)

> Written by `analysis/analyze_pilot.py`; every number comes from the data. Edit freely, but rerunning the script overwrites this file.

## A. Participants and measures

12 classmates took part (6 Zero-Text, 6 Text-Control), assigned alternately in the order they arrived. No participant knew Hokkien (they told the researcher before the test), so all of them learned the words from zero. [Add whether anyone knew Mandarin or another tonal language, if you wrote it down.] Each answered 12 two-choice questions. Listening Accuracy is the percentage of questions answered correctly (chance = 50%). Response Time is the time from the start of the spoken word to the answer, averaged over a participant's correct answers; 1 answer slower than 15 s was excluded. Each participant contributes one value per measure.

## B. Listening Accuracy

Mean Listening Accuracy was 75.0% (SD = 23.6) in the Zero-Text group and 62.5% (SD = 14.7) in the Text-Control group (Table I, Fig. 1a). Both group means were above the 50% chance level. The difference (Zero-Text − Text-Control = 12.5 percentage points; d = 0.64, 95% CI [−8.3, 31.9], permutation p = .352) favoured Zero-Text and was not reliable.

## C. Response Time

On correct answers, mean Response Time was 2565 ms (SD = 598) in the Zero-Text group and 3239 ms (SD = 1034) in the Text-Control group (Table I, Fig. 1b). The difference (Zero-Text − Text-Control = −674 ms; d = −0.80, 95% CI [−1630, 114], permutation p = .198) favoured Zero-Text and was not reliable.

## D. Summary

This pilot compared two versions of the same lesson, with and without written words. Neither measure differed reliably between conditions with 12 participants, and the confidence intervals are wide, so the pilot does not show that either version is better. It shows that the procedure and measures work and gives effect-size estimates (accuracy d = 0.64, response time d = −0.80; Zero-Text − Text-Control) for planning a larger study.

## E. Limitations

- Each question contrasts two near-identical words, so the task measures whether listeners linked a tone difference to a meaning; it does not measure vocabulary learning in general.
- No participant knew Hokkien (they told the researcher before the test), so all of them learned the words from zero. [Add whether anyone knew Mandarin or another tonal language, if you wrote it down.]
- Pictures were emoji. Recordings come from the Taiwan Ministry of Education dictionary (CC BY-ND 3.0 TW) and may not all be by the same speaker.
- Small, non-random sample of classmates; no pre-test of listening ability.

## Table I

**TABLE I. LISTENING ACCURACY AND RESPONSE TIME BY CONDITION (MEAN ± SD; n = 6 ZERO-TEXT, n = 6 TEXT-CONTROL)**

| Measure | Zero-Text | Text-Control | Difference (Zero-Text − Text-Control) [95% CI] | p |
|---|---:|---:|---:|---:|
| Listening Accuracy (%) | 75.0 ± 23.6 | 62.5 ± 14.7 | 12.5 [−8.3, 31.9] | .352 |
| Response Time (ms) | 2565 ± 598 | 3239 ± 1034 | −674 [−1630, 114] | .198 |

*Differences: bootstrap 95% CI (10,000 resamples); p: two-sided permutation test (20,000 shuffles). One value per participant.*

## Figure 1 caption

**Fig. 1.** Listening Accuracy (a) and Response Time on correct answers (b) by condition. Bars: group mean; whiskers: bootstrap 95% CI; dots: individual participants; dashed line: chance (50%). Files: `fig_results_two_panel` (both panels, full page width) or `fig_accuracy` and `fig_response_time` (one column each).
