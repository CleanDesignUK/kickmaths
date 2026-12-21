# Classroom playthroughs | KickMaths 8.5

## What was played

The final local Chromium replay used 18 isolated profiles. Each English year group had a pupil needing frequent support, one with mixed results and a fluent pupil. Each profile finished a 12-question warm-up followed by three 10-question games. The last game used a browser clock advanced from 21 to 23 December 2026 to exercise delayed recall. We opened Parents for every profile.

The test entered answers into the rendered controls and clicked the game's buttons. The browser automation read the saved question and used its answer key to generate the intended success pattern. That tests the experience of being right, wrong or supported. It cannot establish mathematical correctness by itself. Additional arithmetic checks are described below.

| Year | Games | Questions | Distinct skills | Coach explanations displayed | Delayed recall questions |
|---|---:|---:|---:|---:|---:|
| 1 | 12 | 126 | 11 | 44 | 5 |
| 2 | 12 | 126 | 25 | 44 | 6 |
| 3 | 12 | 126 | 29 | 44 | 5 |
| 4 | 12 | 126 | 39 | 44 | 6 |
| 5 | 12 | 126 | 44 | 44 | 7 |
| 6 | 12 | 126 | 40 | 44 | 5 |

There were 124 distinct skills across these games. All six fluent profiles deliberately missed the opening harder question in game three. Each received familiar practice on the next shot. The fourth game offered challenge again after success.

## What changed

- A struggling Year 4 pupil got four consecutive Roman numeral questions from different selection rules. Coach now checks recent questions before assigning another prerequisite, confidence step or retry. In the replay the longest run of Roman numerals for this pupil was two. Dedicated drills still focus on the chosen topic.
- Coach can now explain why XCVIII is 98. XC is 100 minus 10. Add 5 and three ones. Roman numerals involving subtraction receive extra difficulty weight.
- For 528, 536, ?, Coach now shows 536 − 528 = 8 and then 536 + 8 = 544. Other changes include numbered counters, clock hands, comparing places, number lines, signed changes, fraction conversions and unpacking multi-step products.
- A fluent Year 6 profile received 20 + 35 after a successful baseline. The replay gave 37 + 45, requiring regrouping. A successful diagnostic and four consecutive independent answers can open one further written step. This is still an early diagnostic. Completing it alone cannot certify mastery.
- A Year 6 challenge used identical red and blue shares. Where possible, previews now use unequal shares so the pupil must calculate. A harder question can still be missed safely.
- Restricting repetition exposed a September edge case when Year 1 had very few introduced skills. Coach now relaxes the repetition limit before moving outside the available block. Deliberate previews are separate.

## Other checks and limits

- Six extra phone-width drills used independently calculated answers for addition, related tens, counting sequences, Roman numerals, negative numbers and fractions as decimals. Each included an unaided attempt, a hinted attempt and full working.
- The lesson renderer was exercised for 10,409 generated questions. An additional exact-arithmetic pass checked 7,732 standalone numerical equalities across 125 skills. It skipped prose, diagrams, units, mixed-number notation and statements that could not be parsed as numerical arithmetic. No mismatches were found in those equalities.
- Run `npm test` for automated regression checks including `tests/classroom.test.mjs`. Run `node scripts/simulate-abilities.mjs` for the separate 10,800-selection date and route sweep.
- The optional script `python scripts/classroom-play.py` requires Playwright and Chromium. Set CHROMIUM for a custom executable. It runs locally with temporary test profiles and saves synthetic diagnostic logs in a temporary directory.

This exercise checks implementation and sampled explanations. It does not measure learning gains, cover every possible question through the browser or replace observation of pupils. The English year-group browser results and the additional Welsh route simulations are different tests.
