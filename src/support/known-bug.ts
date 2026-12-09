/**
 * A case that documents a Lottie bug (🐞 in docs/casos-de-prueba.md). The test asserts the expected
 * behavior, so it fails until Lottie fixes the bug. It shows as pending in a normal run, so the suite
 * stays green, and runs for real with LOTTIE_KNOWN_BUGS=1:
 *
 *   $env:LOTTIE_KNOWN_BUGS=1; pnpm test --mochaOpts.grep "@bug"
 */
export const knownBug: Mocha.TestFunction | Mocha.PendingTestFunction = process.env.LOTTIE_KNOWN_BUGS ? it : it.skip;
