import { expect } from "@wdio/globals";
import { CalendarScreen } from "../../src/screens/CalendarScreen";
import { HomeScreen } from "../../src/screens/HomeScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { SetupScreen } from "../../src/screens/SetupScreen";
import { WelcomeScreen } from "../../src/screens/WelcomeScreen";
import { dayOfPreviousMonth, deviceToday, plusDays, resetApp } from "../../src/support/app";
import { step } from "../../src/support/step";

describe("Onboarding › Configuración inicial", () => {
  const welcome = new WelcomeScreen();
  const setup = new SetupScreen();
  const home = new HomeScreen();
  const navigation = new NavigationBar();

  beforeEach(async () => {
    await resetApp();
  });

  it("[ONB-CFG-001] @smoke la primera apertura lleva de la bienvenida a Inicio al guardar una menstruación", async () => {
    const today = await deviceToday();

    await step("1. Abrir Lottie recién instalada", async () => {
      await welcome.waitForOpen();
    });
    await step("2. Tocar «Comenzar»", async () => {
      await welcome.start();
      await setup.waitForOpen();
    });
    await step("3. Marcar hoy como primer día de una menstruación y guardar", async () => {
      await setup.markDay(today);
      await setup.save();
    });
    await step("4. Verificar: llega a Inicio con la barra inferior", async () => {
      await home.waitForOpen();
      await expect(navigation.tab("home")).toBeDisplayed();
      await expect(navigation.tab("calendar")).toBeDisplayed();
    });
  });

  it("[ONB-CFG-002] sin ningún día marcado no se puede guardar", async () => {
    await step("1. Abrir la configuración inicial", async () => {
      await welcome.waitForOpen();
      await welcome.start();
      await setup.waitForOpen();
    });
    await step("2. Verificar: «Guardar» está deshabilitado", async () => {
      await expect(setup.saveButton).toBeDisabled();
    });
  });

  it("[ONB-CFG-003] marcar un día pasado del mes habilita «Guardar»", async () => {
    const today = await deviceToday();
    // The first of the month is always in the month on screen and never in the future.
    const firstOfMonth = `${today.slice(0, 8)}01`;

    await step("1. Abrir la configuración inicial", async () => {
      await welcome.waitForOpen();
      await welcome.start();
      await setup.waitForOpen();
    });
    await step(`2. Marcar el ${firstOfMonth}`, async () => {
      await setup.markDay(firstOfMonth);
    });
    await step("3. Verificar: «Guardar» está habilitado y el día quedó marcado", async () => {
      await expect(setup.saveButton).toBeEnabled();
      await expect(setup.day(firstOfMonth)).toHaveAttribute("content-desc", expect.stringContaining("menstruación"));
    });
  });

  it("[ONB-CFG-004] un día futuro no queda marcado como inicio", async () => {
    const tomorrow = plusDays(await deviceToday(), 1);

    await step("1. Abrir la configuración inicial", async () => {
      await welcome.waitForOpen();
      await welcome.start();
      await setup.waitForOpen();
    });
    await step(`2. Tocar mañana (${tomorrow})`, async () => {
      // On the last day of the month tomorrow is on the next page: the case does not apply.
      if (!(await setup.day(tomorrow).isExisting())) return;
      await setup.markDay(tomorrow);
    });
    await step("3. Verificar: «Guardar» sigue deshabilitado", async () => {
      await expect(setup.saveButton).toBeDisabled();
    });
  });

  it("[ONB-CFG-005] marcar una menstruación en el mes anterior con «Mes anterior»", async () => {
    const pastDay = dayOfPreviousMonth(await deviceToday(), 10);
    const calendar = new CalendarScreen();

    await step("1. Abrir la configuración inicial", async () => {
      await welcome.waitForOpen();
      await welcome.start();
      await setup.waitForOpen();
    });
    await step(`2. Tocar «Mes anterior» y marcar el día 10 (${pastDay})`, async () => {
      await setup.previousMonthButton.click();
      await setup.markDay(pastDay);
    });
    await step("3. Guardar", async () => {
      await setup.save();
      await home.waitForOpen();
    });
    await step("4. Verificar: en Calendario ese día figura como menstruación registrada", async () => {
      await navigation.goTo("calendar");
      await calendar.waitForOpen();
      expect(await calendar.dayDescription(pastDay)).toContain("menstruación registrada");
    });
  });
});
