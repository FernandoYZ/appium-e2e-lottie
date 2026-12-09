import { expect } from "@wdio/globals";
import { completeOnboarding } from "../../src/flows/onboarding";
import { DailyLogScreen } from "../../src/screens/DailyLogScreen";
import { HomeScreen } from "../../src/screens/HomeScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { SettingsScreen } from "../../src/screens/SettingsScreen";
import { deviceToday, isMonday, longDate, plusDays, resetApp } from "../../src/support/app";
import { knownBug } from "../../src/support/known-bug";
import { step } from "../../src/support/step";

describe("Inicio › Inicio", () => {
  const home = new HomeScreen();
  const log = new DailyLogScreen();
  const navigation = new NavigationBar();
  const settings = new SettingsScreen();
  let today: string;

  beforeEach(async () => {
    await resetApp();
    today = await deviceToday();
  });

  it("[INI-INI-001] «Menstruación» marca hoy como inicio y «Deshacer» lo revierte", async () => {
    await step("1. Completar la configuración inicial con una menstruación de hace 20 días", async () => {
      await completeOnboarding(plusDays(today, -20));
    });
    await step("2. Verificar: «Menstruación» ofrece «Empezó hoy»", async () => {
      await expect(await home.buttonText("Empezó hoy")).toBeDisplayed();
    });
    await step("3. Tocar «Menstruación»", async () => {
      await home.tapMenstruation();
    });
    await step("4. Verificar: hoy queda como inicio y el botón pasa a «Terminó hoy»", async () => {
      await expect(await home.buttonText("Terminó hoy")).toBeDisplayed();
    });
    await step("5. Tocar «Deshacer»", async () => {
      await home.undoButton.waitForDisplayed();
      await home.undoButton.click();
    });
    await step("6. Verificar: el botón vuelve a ofrecer «Empezó hoy»", async () => {
      await expect(await home.buttonText("Empezó hoy")).toBeDisplayed();
    });
  });

  it("[INI-INI-002] elegir otro día en la franja de la semana y registrarlo desde «Registrar día»", async function () {
    // The strip runs Monday to Sunday: on a Monday there is no past day to choose.
    if (isMonday(today)) this.skip();
    const yesterday = plusDays(today, -1);

    await step("1. Completar la configuración inicial con una menstruación que empieza hoy", async () => {
      await completeOnboarding(today);
    });
    await step(`2. Tocar ayer (${yesterday}) en la franja de la semana`, async () => {
      await home.selectDay(yesterday);
    });
    await step("3. Tocar «Registrar día»", async () => {
      await home.openDailyLog();
      await log.waitForOpen();
    });
    await step(`4. Verificar: el registro es el de ayer («${longDate(yesterday)}»)`, async () => {
      await expect(log.dateTitle).toHaveText(longDate(yesterday));
    });
  });

  it("[INI-INI-003] el ánimo marcado en Inicio aparece en el registro del día", async () => {
    await step("1. Completar la configuración inicial con una menstruación que empieza hoy", async () => {
      await completeOnboarding(today);
    });
    await step("2. Marcar el ánimo en el nivel 4 en Inicio", async () => {
      await home.chooseMood(4);
    });
    await step("3. Abrir el registro de hoy", async () => {
      await home.openDailyLog();
      await log.waitForOpen();
    });
    await step("4. Verificar: el ánimo está en el nivel 4", async () => {
      expect(await log.isLevelSelected("mood", 4)).toBe(true);
    });
  });

  // 🐞 Home's quick log toggles options one by one (HistoryViewModel.onSexToggled), unlike the daily log.
  knownBug("[INI-INI-004] @bug en «Sexo» de Inicio, «No he practicado sexo» se desmarca al elegir otra opción", async () => {
    await step("1. Completar la configuración inicial con una menstruación que empieza hoy", async () => {
      await completeOnboarding(today);
    });
    await step("2. Tocar «Sexo» y marcar «No he practicado sexo»", async () => {
      await home.openQuickLog();
      await home.toggleQuickOption("No he practicado sexo");
    });
    await step("3. Marcar «Sexo con protección»", async () => {
      await home.toggleQuickOption("Sexo con protección");
    });
    await step("4. Verificar: solo queda marcada «Sexo con protección», como en el registro diario", async () => {
      expect(await home.isQuickOptionSelected("Sexo con protección")).toBe(true);
      expect(await home.isQuickOptionSelected("No he practicado sexo")).toBe(false);
    });
  });

  // 🐞 Same cause as INI-INI-004: HistoryViewModel.onSymptomToggled is a plain toggle.
  knownBug("[INI-INI-005] @bug en «Síntomas» de Inicio, «Todo va bien» se desmarca al elegir un síntoma", async () => {
    await step("1. Completar la configuración inicial y activar «Ocultar contenido sexual» en Ajustes", async () => {
      await completeOnboarding(today);
      await navigation.goTo("settings");
      await settings.waitForOpen();
      await settings.toggleHideSexualContent();
      await navigation.goTo("home");
      await home.waitForOpen();
    });
    await step("2. Tocar «Síntomas» y marcar «Todo va bien»", async () => {
      await home.openQuickLog();
      await home.toggleQuickOption("Todo va bien");
    });
    await step("3. Marcar «Dolor de cabeza»", async () => {
      await home.toggleQuickOption("Dolor de cabeza");
    });
    await step("4. Verificar: solo queda marcado «Dolor de cabeza», como en el registro diario", async () => {
      expect(await home.isQuickOptionSelected("Dolor de cabeza")).toBe(true);
      expect(await home.isQuickOptionSelected("Todo va bien")).toBe(false);
    });
  });
});
