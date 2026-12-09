import { expect } from "@wdio/globals";
import { completeOnboarding } from "../../src/flows/onboarding";
import { DailyLogScreen } from "../../src/screens/DailyLogScreen";
import { HomeScreen } from "../../src/screens/HomeScreen";
import { deviceToday, resetApp } from "../../src/support/app";
import { step } from "../../src/support/step";

describe("Registro › Registro diario", () => {
  const home = new HomeScreen();
  const log = new DailyLogScreen();

  beforeEach(async () => {
    await resetApp();
    await completeOnboarding(await deviceToday());
  });

  it("[REG-DIA-001] @smoke «Registrar día» abre el registro de hoy", async () => {
    await step("1. Tocar «Registrar día» en Inicio", async () => {
      await home.openDailyLog();
      await log.waitForOpen();
    });
    await step("2. Verificar: el título es «Hoy»", async () => {
      await expect(log.dateTitle).toHaveText("Hoy");
    });
  });

  it("[REG-DIA-002] un síntoma y el ánimo se guardan sin botón de guardar", async () => {
    await step("1. Abrir el registro de hoy", async () => {
      await home.openDailyLog();
      await log.waitForOpen();
    });
    await step("2. Marcar «Cólicos» y el ánimo en el nivel 4", async () => {
      await log.toggleOption("symptom_cramps");
      await log.chooseLevel("mood", 4);
    });
    await step("3. Volver a Inicio y abrir de nuevo el registro de hoy", async () => {
      await log.goBack();
      await home.waitForOpen();
      await home.openDailyLog();
      await log.waitForOpen();
    });
    await step("4. Verificar: «Cólicos» y el nivel 4 siguen seleccionados", async () => {
      expect(await log.isOptionSelected("symptom_cramps")).toBe(true);
      expect(await log.isLevelSelected("mood", 4)).toBe(true);
    });
  });

  it("[REG-DIA-003] desde hoy no se puede avanzar a mañana, pero sí volver a ayer", async () => {
    await step("1. Abrir el registro de hoy", async () => {
      await home.openDailyLog();
      await log.waitForOpen();
    });
    await step("2. Verificar: «Día siguiente» está deshabilitado", async () => {
      await expect(log.nextDayButton).toBeDisabled();
    });
    await step("3. Ir al día anterior", async () => {
      await log.previousDayButton.click();
    });
    await step("4. Verificar: el título ya no es «Hoy» y «Día siguiente» se habilita", async () => {
      await expect(log.dateTitle).not.toHaveText("Hoy");
      await expect(log.nextDayButton).toBeEnabled();
    });
  });
});
