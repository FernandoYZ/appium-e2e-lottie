import { $, driver } from "@wdio/globals";
import * as allure from "allure-js-commons";
import { mkdirSync, writeFileSync } from "node:fs";
import { CalendarScreen } from "../../src/screens/CalendarScreen";
import { DailyLogScreen } from "../../src/screens/DailyLogScreen";
import { HomeScreen } from "../../src/screens/HomeScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { SetupScreen } from "../../src/screens/SetupScreen";
import { WelcomeScreen } from "../../src/screens/WelcomeScreen";
import { deviceToday, plusDays, resetApp } from "../../src/support/app";
import { type FrameStats, measureFrames } from "../../src/support/frames";

/**
 * Smoothness of Lottie's main animations and scrolls, measured with Android's frame counter
 * (`dumpsys gfxinfo`). Run it on a real phone only: an emulator renders in software.
 *
 *   pnpm test:perf
 *
 * It reports, it does not judge: the table goes to the console, to the Allure report and to
 * logs/fluidez.json.
 */
describe("Rendimiento › Fluidez", () => {
  const welcome = new WelcomeScreen();
  const setup = new SetupScreen();
  const home = new HomeScreen();
  const navigation = new NavigationBar();
  const calendar = new CalendarScreen();
  const log = new DailyLogScreen();
  const results: FrameStats[] = [];

  const pause = (ms: number) => driver.pause(ms);

  /** A fast fling on the screen's vertical list, the way a person scrolls a long list. */
  async function fling(direction: "up" | "down", times: number) {
    const list = $("android=new UiSelector().scrollable(true)");
    for (let i = 0; i < times; i++) {
      await driver.execute("mobile: flingGesture", { elementId: await list.elementId, direction, speed: 7500 });
      await pause(400);
    }
  }

  before(async () => {
    await resetApp();
  });

  after(() => {
    console.table(results);
    mkdirSync("logs", { recursive: true });
    writeFileSync("logs/fluidez.json", JSON.stringify(results, null, 2));
  });

  async function record(flow: string, run: () => Promise<void>) {
    const stats = await measureFrames(flow, run);
    results.push(stats);
    await allure.attachment(flow, JSON.stringify(stats, null, 2), "application/json");
  }

  it("cambiar de mes en la configuración inicial", async () => {
    await welcome.waitForOpen();
    await welcome.start();
    await setup.waitForOpen();
    await record("Configuración inicial: cambiar de mes", async () => {
      for (let i = 0; i < 3; i++) {
        await setup.previousMonthButton.click();
        await pause(600);
      }
      for (let i = 0; i < 3; i++) {
        await setup.nextMonthButton.click();
        await pause(600);
      }
    });
    await setup.markDay(await deviceToday());
    await setup.save();
    await home.waitForOpen();
  });

  it("recorrer la franja de la semana en Inicio", async () => {
    const today = await deviceToday();
    await record("Inicio: franja de la semana", async () => {
      for (let offset = -6; offset <= 6; offset++) {
        const day = $(`android=new UiSelector().resourceId("day_${plusDays(today, offset)}")`);
        if (!(await day.isDisplayed())) continue;
        await day.click();
        await pause(400);
      }
    });
    // A future day has no day buttons: select today again for the flows that follow.
    await home.selectDay(today);
  });

  it("cambiar de pestaña", async () => {
    await record("Navegación entre pestañas", async () => {
      for (const tab of ["calendar", "history", "settings", "home", "calendar", "home"] as const) {
        await navigation.goTo(tab);
        await pause(500);
      }
    });
  });

  it("hacer scroll en el calendario", async () => {
    await navigation.goTo("calendar");
    await calendar.waitForOpen();
    await record("Calendario: scroll de meses", async () => {
      await fling("up", 3);
      await fling("down", 3);
    });
  });

  it("hacer scroll en el registro diario", async () => {
    await navigation.goTo("home");
    await home.waitForOpen();
    await home.openDailyLog();
    await log.waitForOpen();
    await record("Registro diario: scroll", async () => {
      await fling("down", 3);
      await fling("up", 3);
    });
  });
});
