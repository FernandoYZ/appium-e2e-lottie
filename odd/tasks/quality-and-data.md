# Suite quality and test data for Lottie

Objective: remove the suite's tech debt found in the 2026-12-10 audit, then give tests realistic data (empty, seeded, real, tampered and incompatible backups).
Branch: `chore/suite-cleanup` (from `test/full-coverage`) · Delivery: ask-on-risk · Runner: `pnpm typecheck`, `pnpm lint`, `pnpm test` on the S25 (wipes Lottie data, test data only).

## Specs

- S1: "arrancá limpiando la suite" — remove the dead `knownBug` helper and the README section that documents `@bug` / `LOTTIE_KNOWN_BUGS`; no test uses them since f81172c.
- S2: Specs hold no raw selectors: `historial.spec.ts:69` («Registrar hoy» in the cycle summary) moves into a screen object.
- S3: A failed test leaves enough to diagnose it: screenshot (already), page source and logcat attached to Allure; CI uploads the Appium logs (`logs/`) as an artifact.
- S4: The suite has a lint step (`pnpm lint`) that runs locally and in CI. Assumption: Biome, lint only (no reformatting of existing code), because typescript-eslint depends on the TypeScript compiler API and the repo uses TypeScript 7.
- S5 (later, needs the user's go): `testTag`s in Lottie's Ajustes, Historial and cycle summary screens, then replace the text/XPath selectors in the suite.
- S6 (later, needs the user's go): ".. tener una data de ejemplo para que sepas cómo funciona la aplicación con data y/o sin data. Además de cómo debería funcionar la aplicación con data real, o qué hace la aplicación si recibe data modificada, un archivo no compatible, etc..." — `.lottie` fixtures exported from the app plus generated corrupt variants, imported through the system file picker.
- S7: "cuando decía mejorar era agregar nuevos casos pendientes" (about "Una mejora que quería ver es el registro de anticonceptivos XD") — E2E cases for the existing contraception registration in Lottie (wizard Método → Datos → Recordatorio and what the app shows after saving); testTags added in Lottie where needed.

## Tasks

| ID | Specs | Route | Status | Evidence |
|----|-------|-------|--------|----------|
| T1 | S1, S2 | inline | done | 1d23cb3; S25 with local 0.2.2: 31/31 pass, 0 pending |
| T2 | S3 | inline | done | f52e92d; forced-failure probe on the S25 (deleted): Allure result has Screenshot, Page source (9.5 KB) and Logcat (1449 lines, only that test's ~2 s) |
| T3 | S4 | inline | done | d7c9544; `pnpm lint` 28 files clean; probe file → noDebugger + noDoubleEquals |
| T4 | S5 | inline | done | Lottie `3920628` + `8de5e53` (branch `test/e2e-test-tags`); suite 96446bc (enforceAppInstall) + 04f93b2. HIS-HIS-002 first read an empty content-desc: merging child texts next to a description made Compose split the tile into two nodes; `clearAndSetSemantics` keeps one. S25 2026-12-11 with local APK (3920628 + fix): 31/31 pass |
| T5 | S6 | inline | not started (user's go) | |
| T6 | S7 | inline (map: explorer) | done | Lottie `fdfbf17` (wizard, Ajustes row, daily log card, time dialog tags); suite `tests/ajustes/anticonceptivo.spec.ts` AJU-ANT-001..006. S25 2026-12-11: spec 6/6, full suite 37/37; Lottie unit tests green, androidTest compiles |

## Log

- L1 (2026-12-10, user): "si investigaste de las buenas prácticas de Appium verifica lo que tenemos actualmente, por ahora debemos tener un flujo completo para analizar que no haya fallos en la App, sin deuda técnica, inlcuso estaba pensando tener una data de ejemplo para que sepas cómo funciona la aplicación con data y/o sin data. Además de cómo debería funcionar la aplicación con data real, o qué hace la aplicación si recibe data modificada, un archivo no compatible, etc..."
- L2 (2026-12-10): audit done (explorer + web sources); plan accepted with order cleanup → testTags → data fixtures.
- L3 (2026-12-10, user): "dale, arrancá limpiando la suite". `.env.example` may still mention `LOTTIE_KNOWN_BUGS`; Claude cannot read `.env*`, the user checks it.
- L4 (2026-12-10): suite run with `pnpm apk:local` showed Appium skipped installing a local APK with the same versionCode (phone kept 2026-12-09's build) → `appium:enforceAppInstall`. The suite now needs Lottie `3920628`: the v0.2.2 release must be cut after it, or CI fails on Ajustes/Historial.
- L5 (2026-12-10, user): "Bro, voy a desconectar mi celular, sigue avanzando el con el app y el automatizado y después continúas. Una mejora que quería ver es el registro de anticonceptivos XD"
- L6 (2026-12-11, user): "Ya lo conecté XD, cuando decía mejorar era agregar nuevos casos pendientes." HIS-HIS-002 still failed with a fresh APK; page source showed tag and description on sibling nodes with the same bounds → Lottie 8de5e53 (`clearAndSetSemantics`). Full suite 31/31 on the S25.
- L7 (2026-12-11): contraception map (explorer) found the wizard had no tags; a Compose `Button` keeps its text on a child node, hence `*_label` / `*_value` tags. Open questions for the user, not tested yet: ticking the daily-log switch on any day moves the next injection / Personalizado date; Implante and DIU ask «¿Usaste tu anticonceptivo hoy?» every day; the date picker accepts future dates; data typed for one method stays when switching to another.
