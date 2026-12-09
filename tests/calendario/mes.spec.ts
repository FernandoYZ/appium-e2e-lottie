import { expect } from "@wdio/globals";
import { completeOnboarding } from "../../src/flows/onboarding";
import { CalendarScreen } from "../../src/screens/CalendarScreen";
import { DailyLogScreen } from "../../src/screens/DailyLogScreen";
import { DayDetailSheet } from "../../src/screens/DayDetailSheet";
import { HomeScreen } from "../../src/screens/HomeScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { deviceToday, resetApp } from "../../src/support/app";
import { step } from "../../src/support/step";

describe("Calendario › Mes", () => {
  const home = new HomeScreen();
  const log = new DailyLogScreen();
  const navigation = new NavigationBar();
  const calendar = new CalendarScreen();
  const sheet = new DayDetailSheet();
  let today: string;

  beforeEach(async () => {
    await resetApp();
    today = await deviceToday();
    await completeOnboarding(today);
  });

  it("[CAL-MES-001] la menstruación guardada en la configuración inicial aparece en el calendario", async () => {
    await step("1. Abrir Calendario", async () => {
      await navigation.goTo("calendar");
      await calendar.waitForOpen();
    });
    await step("2. Verificar: hoy figura como menstruación registrada", async () => {
      expect(await calendar.dayDescription(today)).toContain("menstruación registrada");
    });
  });

  it("[CAL-MES-002] un día con registro diario lo indica en el calendario", async () => {
    await step("1. Registrar «Cólicos» hoy desde Inicio", async () => {
      await home.openDailyLog();
      await log.waitForOpen();
      await log.toggleOption("symptom_cramps");
      await log.goBack();
      await home.waitForOpen();
    });
    await step("2. Abrir Calendario", async () => {
      await navigation.goTo("calendar");
      await calendar.waitForOpen();
    });
    await step("3. Verificar: hoy figura «con registro diario»", async () => {
      expect(await calendar.dayDescription(today)).toContain("con registro diario");
    });
  });

  it("[CAL-MES-003] «Registrar este día» de la ficha abre el registro de ese día", async () => {
    await step("1. Abrir Calendario y tocar hoy", async () => {
      await navigation.goTo("calendar");
      await calendar.waitForOpen();
      await calendar.openDay(today);
    });
    await step("2. Tocar «Registrar este día» en la ficha", async () => {
      await sheet.waitForOpen();
      await sheet.logButton.click();
    });
    await step("3. Verificar: se abre el registro de hoy", async () => {
      await log.waitForOpen();
      await expect(log.dateTitle).toHaveText("Hoy");
    });
  });
});
