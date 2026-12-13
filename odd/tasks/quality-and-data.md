# Suite quality and test data for Lottie

Objective: remove the suite's tech debt found in the 2026-12-10 audit, then give tests realistic data (empty, seeded, real, tampered and incompatible backups).
Branch: `chore/suite-cleanup` (from `test/full-coverage`) · Delivery: ask-on-risk · Runner: `pnpm typecheck`, `pnpm lint`, `pnpm test` on the S25 (wipes Lottie data, test data only).

## Specs

- S1: "arrancá limpiando la suite" — remove the dead `knownBug` helper and the README section that documents `@bug` / `LOTTIE_KNOWN_BUGS`; no test uses them since f81172c.
- S2: Specs hold no raw selectors: `historial.spec.ts:69` («Registrar hoy» in the cycle summary) moves into a screen object.
- S3: A failed test leaves enough to diagnose it: screenshot (already), page source and logcat attached to Allure; CI uploads the Appium logs (`logs/`) as an artifact.
- S4: The suite has a lint step (`pnpm lint`) that runs locally and in CI. Assumption: Biome, lint only (no reformatting of existing code), because typescript-eslint depends on the TypeScript compiler API and the repo uses TypeScript 7.
- S5 (later, needs the user's go): `testTag`s in Lottie's Ajustes, Historial and cycle summary screens, then replace the text/XPath selectors in the suite.
- S6: ".. tener una data de ejemplo para que sepas cómo funciona la aplicación con data y/o sin data. Además de cómo debería funcionar la aplicación con data real, o qué hace la aplicación si recibe data modificada, un archivo no compatible, etc..." — Lottie's «Exportar copia» / «Importar copia» (AES-GCM file with a password) through the real system file picker. Unit 1 (T5): export → erase → import round trip; wrong password; a file that is not a copy; an empty file; a copy with one changed byte; passwords that differ. Unit 2 (T7, later): copies exported by the published releases v0.1.2 / v0.2.0 / v0.2.1 import in 0.2.2, and an update from 0.2.1 keeps the data. Assumption: an empty file gets the same «La contraseña no es correcta o el archivo no es una copia de Lottie.» as any other unreadable file (the app shows one message for both).
- S7: "cuando decía mejorar era agregar nuevos casos pendientes" (about "Una mejora que quería ver es el registro de anticonceptivos XD") — E2E cases for the existing contraception registration in Lottie (wizard Método → Datos → Recordatorio and what the app shows after saving); testTags added in Lottie where needed.

## Tasks

| ID | Specs | Route | Status | Evidence |
|----|-------|-------|--------|----------|
| T1 | S1, S2 | inline | done | 1d23cb3; S25 with local 0.2.2: 31/31 pass, 0 pending |
| T2 | S3 | inline | done | f52e92d; forced-failure probe on the S25 (deleted): Allure result has Screenshot, Page source (9.5 KB) and Logcat (1449 lines, only that test's ~2 s) |
| T3 | S4 | inline | done | d7c9544; `pnpm lint` 28 files clean; probe file → noDebugger + noDoubleEquals |
| T4 | S5 | inline | done | Lottie `3920628` + `8de5e53` (branch `test/e2e-test-tags`); suite 96446bc (enforceAppInstall) + 04f93b2. HIS-HIS-002 first read an empty content-desc: merging child texts next to a description made Compose split the tile into two nodes; `clearAndSetSemantics` keeps one. S25 2026-12-11 with local APK (3920628 + fix): 31/31 pass |
| T5 | S6 unit 1 | inline (map read inline: one screen + system picker) | done, branch `test/backup-cases` | `95ab208` |
| T7 | S6 unit 2 | inline | not started | |
| T8 | S6 (sample data) | inline | done, branch `test/backup-cases` | (see L12) |
| T6 | S7 | inline (map: explorer) | done | Lottie `fdfbf17` (wizard, Ajustes row, daily log card, time dialog tags); suite `tests/ajustes/anticonceptivo.spec.ts` AJU-ANT-001..006. S25 2026-12-11: spec 6/6, full suite 37/37; Lottie unit tests green, androidTest compiles |

## Log

- L1 (2026-12-10, user): "si investigaste de las buenas prácticas de Appium verifica lo que tenemos actualmente, por ahora debemos tener un flujo completo para analizar que no haya fallos en la App, sin deuda técnica, inlcuso estaba pensando tener una data de ejemplo para que sepas cómo funciona la aplicación con data y/o sin data. Además de cómo debería funcionar la aplicación con data real, o qué hace la aplicación si recibe data modificada, un archivo no compatible, etc..."
- L2 (2026-12-10): audit done (explorer + web sources); plan accepted with order cleanup → testTags → data fixtures.
- L3 (2026-12-10, user): "dale, arrancá limpiando la suite". `.env.example` may still mention `LOTTIE_KNOWN_BUGS`; Claude cannot read `.env*`, the user checks it.
- L4 (2026-12-10): suite run with `pnpm apk:local` showed Appium skipped installing a local APK with the same versionCode (phone kept 2026-12-09's build) → `appium:enforceAppInstall`. The suite now needs Lottie `3920628`: the v0.2.2 release must be cut after it, or CI fails on Ajustes/Historial.
- L5 (2026-12-10, user): "Bro, voy a desconectar mi celular, sigue avanzando el con el app y el automatizado y después continúas. Una mejora que quería ver es el registro de anticonceptivos XD"
- L6 (2026-12-11, user): "Ya lo conecté XD, cuando decía mejorar era agregar nuevos casos pendientes." HIS-HIS-002 still failed with a fresh APK; page source showed tag and description on sibling nodes with the same bounds → Lottie 8de5e53 (`clearAndSetSemantics`). Full suite 31/31 on the S25.
- L7 (2026-12-11): contraception map (explorer) found the wizard had no tags; a Compose `Button` keeps its text on a child node, hence `*_label` / `*_value` tags. Open questions for the user, not tested yet: ticking the daily-log switch on any day moves the next injection / Personalizado date; Implante and DIU ask «¿Usaste tu anticonceptivo hoy?» every day; the date picker accepts future dates; data typed for one method stays when switching to another.
- L8 (2026-12-12, user): "Primero, quiero que revises la memoria de lottie-app qué es lo que hace la app actualmente, en base a ello se pueden agregar los casos pendients y uno de ellos es de data. Analiza como QA automation Engineer, los campos aceptan valores alfanuméricos, la velocidad de la app, cuánta memoria RAM consume la aplicación, como es una App en Android será un poco más fácil, ver el CPU, Batería, Red lo dudo porque funciona offline, detectar animaciones innecesarias, verificación en la fluidez.Validación sistemática de campos. Detectar animaciones innecesarias o costosas. Comportamiento como usuario real. Percentiles en movimiento y fluidez real. Etc. Igual revisa lo que se tiene ahora antes de modificar algo"
- L9 (2026-12-12): audit. Field rules are already unit-tested in Lottie (SetupValidationTest, DailyLogEditingTest), so the full input matrix belongs there and E2E keeps 2–3 representatives per field. E2E adds what unit tests fake: the system file picker, real files, release build. No INTERNET permission in the manifest. Lottie's 141 instrumented tests had never run since 0.2.2: on the S25 140/141 passed; HistoryScreensTest broke with 8de5e53 (tile is one node holding only the sentence) → Lottie `98b5fc3` on branch `test/history-tile-semantics` (not pushed), class 6/6 twice. User: TalkBack is not used.
- L10 (2026-12-12, user): "dale" → T5. The system picker (DocumentsUI) opens on «Recientes», which shows the owner's personal files; tests search the file by name right away. Picker ids are matched without package (`com.google.android.documentsui` on the S25, `com.android.documentsui` on AOSP emulators).
- L11 (2026-12-13): AJU-COP-001..006 pass 6/6 twice on the S25; full suite 43/43 (10:25 min) with release v0.2.2, 0 test files left on the phone. INI-INI-005 had failed once in the previous full run (42/43) and passed here: treated as intermittent, cause not investigated. User: "si" → commit T5.
- L12 (2026-12-13, user): "sí, por cierto, ¿puedes agregar data de prueba de 2 años de registro en la app que se tiene en el celular?" → T8: `pnpm seed` generates a deterministic two-year history (cycles 25-32 days plus one of 39, periods 4-6 days, ~70% of days logged), writes it into a copy exported by the app itself (so its settings stay the app's own) with a Node port of BackupCodec, and imports it through the system picker. Offline round trip equal, wrong password rejected; on the S25: «Copia importada.», 26 periods and 568 logged days, 0 test files left. The "sí" is ambiguous between T7 and push/PR: pending question.
