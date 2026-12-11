# Full coverage of the Lottie test catalog

Objective: automate every case in `docs/casos-de-prueba.md` and record any Lottie bug found as 🐞.
Branch: `test/full-coverage` · Delivery: ask-on-risk · Runner: `pnpm test` on the S25 (wipes Lottie data, test data only) + CI emulator 320x640 dp.

## Specs

- S1: "Lo que quiero es que se tenga todo el automatizado" — every ⏳ case in `docs/casos-de-prueba.md` becomes an automated test whose title starts with its ID, written with numbered `step()`s like the existing specs.
- S2: "y ver si hay errores en la app" — when a case shows Lottie misbehaving, the test asserts the expected behavior, the case is marked 🐞 in the catalog with a short description of the bug, and the bug is reported to the user. Reporting it upstream (issue in `lottie-app`) only on the user's request.
- S3: The catalog's coverage table and the per-case status stay accurate after each task.
- S4: The suite passes on the S25 and on the CI emulator (small screen), except cases marked 🐞.
- S5: "sí, sigue con los demás casos" — new cases for the screens the catalog does not cover yet (assumption: Historial and Ajustes, plus untested day-sheet paths), added to the catalog with IDs and automated like S1.
- S6: "Revisa las animaciones, fluidez, etc" — measure smoothness (slow/janky frames from `dumpsys gfxinfo`) on the main flows on the S25 and report it; flag any screen or animation that janks. Assumption: measured on the real phone only (the CI emulator renders in software, so its numbers mean nothing).

## Tasks

| ID | Specs | Cases | Route | Status | Evidence |
|----|-------|-------|-------|--------|----------|
| T1 | S1, S3, S4 | CAL-MES-005, CAL-MES-006 | inline | done | S25: calendar spec 5/5 |
| T2 | S1, S3, S4 | CAL-MES-004, ONB-CFG-005 | inline | done | S25: calendar 6/6, onboarding 5/5 |
| T3 | S1, S3, S4 | REG-DIA-004, REG-DIA-005, REG-DIA-006 | inline | done | S25: daily log 6/6 |
| T4 | S1, S3, S4 | INI-INI-001, INI-INI-002, INI-INI-003 | inline | done | S25: home 3/3 |
| T5 | S2, S4 | Bug report + CI green on the branch | inline | done | INI-INI-004 🐞; CI 48309821888 green (20 pass, 1 skipped) |
| T6 | S5, S3, S4 | Historial cases | inline | done | S25: 3 pass, HIS-HIS-003 🐞 |
| T7 | S5, S3, S4 | Ajustes cases + INI-INI-005 | inline | done | S25: 4 pass, AJU-AJU-001 🐞, INI-INI-005 🐞 |
| T8 | S6 | Smoothness measurement and report | inline | done | docs/fluidez.md, 2 runs on the S25 |

## Log

- L1 (2026-12-09, user): "Lo que quiero es que se tenga todo el automatizado y ver si hay errores en la app"
- L2: App behavior is read from `lottie-app` v0.2.1 sources; a read-only explorer maps the remaining cases (mapping trigger: >5 lookups across modules). Route: inline writes, no writer reason.
- L3: T1 design — CAL-MES-005 needs a day strictly inside a menstruation (an open record ends at max(start, today)), so onboarding starts two days ago; `completeOnboarding` now goes to the previous month when needed. Calendar days are scrolled into view.
- L4: T1 done — calendar spec 5/5 on the S25; CI runs on the branch push (T5).
- L5: Explorer correction — onboarding saves a closed 6-day record (D..D+5), not an open one; CAL-MES-005 still valid. Explorer listed 7 suspected app bugs (to probe in T5).
- L6: T2 done. ONB-CFG-005 first failed: the tap on a previous-month day landed during the month slide animation (manual adb repro with a wait marks Nov 10-15 fine) — test issue, not an app bug; `markDay` now waits until the day holds still.
- L7: T3 done. REG-DIA-005 first failed: the water card is hidden by default (LogLayout.DEFAULT shows levels, contraception, symptoms, mood, flow, note) — design, not a bug; the test adds it through «Modificar categorías», whose editor has no test tags (driven by accessibility labels). Diary limits 60/2000 confirmed on device.
- L8: T4 done — new spec tests/inicio/inicio.spec.ts. INI-INI-002 is skipped (mocha skip) on Mondays: the week strip runs Monday to Sunday, so there is no past day.
- L9: T5 bug hunt. Of the 7 suspected bugs, only #1 and #4 are reachable from the UI. #1 CONFIRMED on the S25 (screenshot: both chips selected) → INI-INI-004 🐞, written with `knownBug` (pending by default, runs with LOTTIE_KNOWN_BUGS=1) instead of grep+invert in wdio.conf, because a config-level invert would flip CLI `--mochaOpts.grep` (item 3 risk). #4 (setup text says 6 days while later marks use the average) left as an observation for the user. Upstream issue only on request (S2).
- L10: Branch CI run 48306570881 failed INI-INI-001, REG-DIA-005, REG-DIA-006 on the 320x640 emulator (all pass on the S25): Home buttons below the fold, and UiScrollable stopping after one swipe on Compose lazy lists. scrollTo now swipes the list itself (up to the top, then down), checking after each swipe and stopping when the screen stops changing; Home actions and the category editor scroll too. Verified on the S25 at density 600 (small screen) and 420.
- L11 (2026-12-09, user): "sí, sigue con los demás casos. Revisa las animaciones, fluidez, etc"
- L12: T6/T7 — new specs historial + ajustes (no test tags there: text/accessibility locators). Bugs confirmed on the S25: HIS-HIS-003 (gaps >90 days read as "todos los ciclos están excluidos"), INI-INI-005 (Síntomas quick log, same cause as 004), AJU-AJU-001 (erase right after first setup in the same session stays on Ajustes; reproduced with adb only, no Appium; welcome only after restart). Test-side fixes: dialog buttons wait for the entrance animation; field errors share a text node with the help line.
- L13: T8 — `pnpm test:perf` (gfxinfo per flow). S25 120 Hz: janky 0.9–2.6 %, p95 ≤ 10 ms, p99 9–23 ms; all slow frames on the UI thread (consistent with HistoryUiState computed in composition — hypothesis). Full suite on the S25: 27 pass, 4 skipped (known bugs).
- L14 (2026-12-09, user): "Por ahora todo local, luego se actualiza en los repositorios con un push en conjunto. Si el APK de Lottie se puede generar y reutilizarse para correr los e2e en el repositorio actual de Appium"
- L15: Lottie fixes on local branch fix/history-long-cycles (5994404, 36276b9, d14dd09, release 0.2.2 = 7cda3cb), unit tests green. `pnpm apk:local` builds the release APK into local/. The 4 known bugs are now regular tests; DEFAULT_RELEASE = v0.2.2 (CI needs that release published before pushing). S25: 31/31 pass, 0 skipped.
