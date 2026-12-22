# KickMaths teaching quality planner

**Owner** — KickMaths maintenance. **Started** — 22 December 2026. **Review** — Thursdays at 09:00 UK time, first run 24 December. This is separate from marketing checks.

## What failed

A Year 5 pupil saw 1,249 balls, seven per box. The game offered a final answer field and blank paper. Coach used 178 × 7 as its first step. The earlier check proved that 178 was the correct result. It did not require a child to be able to find 178. This is a teaching defect even when the arithmetic is correct.

| Pupil action | What must be observable |
|---|---|
| Read the problem | The pupil can distinguish full boxes from boxes needed for every ball. |
| Set up division | 7 outside the bus stop, 1249 inside, no quotient pre-filled. A pupil can also solve mentally. |
| Ask for help | Start with 12. The clock pauses. No attempt is spent. |
| Try 2 instead of 1 | Coach explains that 2 × 7 is too large. Edits and retries are allowed. |
| Work through the columns | 12 gives 1 remainder 5. Exchange to make 54, then 7 remainder 5. Exchange to make 59, then 8 remainder 3. |
| Interpret the remainder | 178 full boxes, three balls left. A different question asking for space for every ball needs 179 boxes. |
| Check independently | 178 × 7 + 3 = 1249. The remainder is less than 7. The multiplication comes after the division. |
| Save, reload, finish | Work survives. Only a final answer or an explicit decision to end the try records an attempt. Assisted work is separate from independent success. |

## Release checklist

1. Record the actual question, year or pathway, device, response, feedback and smallest reproducible example using synthetic players. Do not copy pupil data into issues or logs.
2. Solve independently. Check each intermediate step, accepted equivalents, units, remainders, diagrams and plausible wrong answers. A generated answer key alone is insufficient.
3. Read the explanation as a pupil. Identify where the first unknown number comes from. Check prior knowledge, notation, exchange, zero placeholders and why the final operation answers this question. Reject unexplained jumps, circular explanations and answers revealed in hints.
4. Try a correct independent answer, an error followed by a correction, a hint, a deliberate full reveal and a blank submission. Verify opportunity to respond, preserved work, scoring, next question and the parent report. Check the next easier question after a failed stretch.
5. Run the checks below and the affected journey in a browser. Check narrow phone, desktop, keyboard and touch controls. Include reload during working. Check text is readable without overlap. Verify no adverts during practice.
6. Stop publication for wrong maths, inaccessible input, lost work, premature completion or misleading scoring. Add a regression test, retest the affected family and run the full suite. After publication replay the original issue against the live build. Record the commit and evidence. Revert a faulty release if a safe fix cannot be deployed promptly.

## Planned updates

| When | Coverage and output |
|---|---|
| Every release | Automatically run the maths and method tests with the existing build checks. Replay the browser case below. A failing check blocks sign-off. |
| Every Thursday | Use three synthetic profiles in each of Years 1–6. Replay guided and independent paths. Check at least one worked example per year by hand, with one common wrong answer. Review Wales progression steps and current term selection. Send a brief dated report including failures, fixes, retests, limits and next focus. |
| First and third Thursdays | Review difficulty, repetition, stretch and recovery across ability levels. Check that assisted answers do not inflate parent strengths. |
| First Thursday each month | Check curriculum and calculation guidance for changes, UK term transitions, Welsh progression, mobile controls, accessibility, printer output and parent reports. Record sources and actual coverage. |
| When a fault is reported | Reproduce it, check related generators and add a regression case. Do not wait for the rotation to revisit a serious defect. |

### Six-week teaching review

Repeat every six weeks from 24 December. Each focus supplements the all-year checks. Use age-appropriate examples in each year.

| First review | Focus | Deliberate trap |
|---|---|---|
| 24 Dec 2026 | Sharing, division and remainders | Full boxes versus enough boxes, internal zero, exact fit |
| 31 Dec 2026 | Addition, subtraction and place value | Crossing ten, exchanging through zero, missing start |
| 7 Jan 2027 | Multiplication and inverse facts | Unequal groups, zero, tens row of a written product |
| 14 Jan 2027 | Fractions, decimals, percentages and ratio | Unequal parts, trailing zero, wrong whole |
| 21 Jan 2027 | Time, money, measures and geometry | Crossing an hour, change, scale, perimeter versus area |
| 28 Jan 2027 | Data, patterns, algebra and reasoning | Misread scales, missing values, unsupported conclusions |

## Evidence and limits

Run from the repository root with Node 24. The Python checks use Playwright with Chromium. Set CHROMIUM to a local browser executable if required.

```sh
npm run check && npm run build && npm run build:worker && npm test
git diff --exit-code -- dist
python scripts/check-division.py
python scripts/check-inclusive.py
node scripts/simulate-abilities.mjs
python scripts/classroom-play.py
python scripts/check-division.py --live
```

The division replay selects the real question from the pool in a disposable saved round. It does not test random selection. The classroom replay uses fixed December dates for comparability, so also test the current date separately. Browser emulation cannot verify a physical phone or actual pupil comprehension. A missing run is unverified. Never count it as passed.

**Weekly record** — date and build, year and pathway, profile, device, example, expected method, observed behaviour, severity, action, test evidence, live result, unresolved issues and next review. Report recurring issues and checks skipped explicitly. Avoid changes solely to fill a release slot.
