# KickMaths 8.4 | 36 pupil and parent scenarios

These stories describe risks. **Changed** means the behaviour or protection was added or corrected in 8.4. **Verified** means the existing behaviour passed. A scenario can cover several checks. All profiles and responses used in testing were synthetic.

## Choosing an appropriate level

| # | As a pupil or parent, I need… | Acceptance check | Outcome |
|---|---|---|---|
| 01 | A way forward after several mistakes | A struggling player can get a smaller connected example, with at most three such steps per Coach game. | Changed |
| 02 | To rebuild confidence without copying | A second example on the bridge uses fresh numbers or a different item. | Changed |
| 03 | A steady return to normal questions | Success on supported steps alone cannot trigger automatic stretch. | Changed |
| 04 | A chance to try harder work | Try harder starts a preview without changing my year. | Verified |
| 05 | To get back to familiar work when a preview is too hard | A miss or hint ends the preview. Avoid that topic for the next day's worth of challenges. | Changed |
| 06 | My child to feel safe taking risks | Parents separates optional preview results from regular strengths and gaps, including successful previews. | Changed |
| 07 | Freedom to explore an older year manually | A gap in a later year does not become a current practice priority. Keep the practice record. | Changed |
| 08 | The Welsh step I selected to apply during support too | Support and recovery in automatic games stay on the chosen step in simulated routes. | Changed |

## Understanding and entering answers

| # | As a pupil or parent, I need… | Acceptance check | Outcome |
|---|---|---|---|
| 09 | To recognise a half or quarter even when the picture changes | Twelve shading diagrams vary position and orientation. Each shades exactly one equal part. | Changed |
| 10 | To understand that left and right depend on what I compare | Eight arrangements and prompts ask about either the ball or the box. Reversing the question reverses the answer. | Changed |
| 11 | To count objects when I cannot see the picture | Accessible text supplies individual countable items, including a distinct zero state. | Changed |
| 12 | To compare bars without relying on colour | The question names A and B. Accessible text includes both lengths. | Changed |
| 13 | A chance to correct a misplaced decimal comma | Accept 12,345.06. Prevent 1,2 being silently read as 12. | Changed |
| 14 | To enter negative coordinates with brackets and spaces | Accept (−3, 5). Ask for a correction when a coordinate or bracket is missing. | Changed |
| 15 | My tiny valid triangle to count | Accept a half-square triangle. Reject repeated or collinear corners. | Changed |
| 16 | A blank bar to be treated differently from zero | Require a whole number in range in each field before marking. | Changed |

## Judging progress fairly

| # | As a pupil or parent, I need… | Acceptance check | Outcome |
|---|---|---|---|
| 17 | To avoid a weakness label from a single difficult example | Repeating one missed item alone cannot establish a gap. | Verified |
| 18 | An honest distinction between help and independence | A correct answer with a hint earns no independent credit or XP. | Verified |
| 19 | To see whether learning lasts | Confirm a different example, then another independent one at least 24 hours later. | Verified |
| 20 | My pace and my sibling’s pace to remain separate | Saving and restoring profiles preserves individual choices and challenge histories. | Changed |
| 21 | To see the next question type in a small topic | A group with fewer than three examples can be completed with the examples available. | Changed |
| 22 | To see when an older skill needs checking again | The parent report marks old evidence for refresh after 30 days. | Verified |
| 23 | To see a right answer with the wrong explanation | Record both decisions in reasoning. An abandoned question does not create a result. | Verified |
| 24 | A useful retest following a mistake | Ask about the same method using a new example, with other questions in between. | Verified |

## Pace, access and continuity

| # | As a pupil or parent, I need… | Acceptance check | Outcome |
|---|---|---|---|
| 25 | More time to read correct feedback | Pause and select “Let me choose when to move on”. Correct feedback stays until I advance. | Changed |
| 26 | To remove time pressure mid-game | Turn off the timer from Pause without losing a typed answer. | Changed |
| 27 | To finish an answer when the timer expires | An unfinished calculation can continue untimed or be left unmarked. | Changed |
| 28 | To use Pause on a small landscape screen | The panel scrolls and Resume works at 568 × 320. | Changed |
| 29 | A reminder if I leave a space in a written calculation | Ask for the missing place instead of filling it with zero. Leading spaces are allowed. | Changed |
| 30 | To finish placing chart points or drawing corners | An incomplete selection prompts another try before grading. Reset clears the saved selection. | Changed |
| 31 | To draw with a keyboard | Selecting a grid point returns focus to the same point. Keyboard focus is visible. | Changed |
| 32 | To resume a hint after refreshing | Keep the chosen step and assistance status with the saved game. | Verified |
| 33 | To keep the more recent answer when two tabs are open | Block stale writes and offer to reload the latest game. | Changed |
| 34 | To recover a damaged saved squad | Do not overwrite an unreadable squad on startup. Offer the original data and backup restore. | Changed |
| 35 | A straightforward next game on a phone | Next game remains visible and first on results, tested at widths from 320 to 1680 pixels. | Verified |
| 36 | Questions relevant to this part of the school year | Automatic fallback respects available blocks. Include term starts, breaks, assessment season and summer. | Changed |

## Reproducing the checks

- Run `npm test`. The numbered cases in `tests/inclusive.test.mjs` cover 01–21. Parent report, next game, teaching, pathway and timer tests cover related regression cases.
- Run `node scripts/simulate-abilities.mjs` for 1,080 simulated games. Eight dates × nine routes × five response patterns × three games × ten questions. The patterns are consistent errors, 40% and 80% expected success, consistent success, and correct responses with hints. The simulation checks question selection. It does not model children's learning or diagnose individual needs.
- Run `python scripts/check-inclusive.py` with Python Playwright and Chromium installed. Set CHROMIUM to a browser executable if needed. It serves the local build and uses temporary browser contexts. It covers pause, timing, invalid submissions, keyboard grids, competing tabs and damaged data.
- For manual regression, use a fresh profile, finish warm-up, open Reasoning challenge, choose a correct answer with a wrong reason and check Parents. Start another question and leave halfway. Check the count is unchanged. Reload during a hint. Finish the match, check Next game and try a weekly drill.

## Limits

The reporting change applies to newly recorded previews. Historical results have not been regraded. Browser checks used Chromium. Text alternatives were inspected programmatically. Screen reader, iOS, real classroom and long-term learning checks still need direct observation. The game saves to the current browser. A downloaded backup is still important before clearing site data or changing devices.
