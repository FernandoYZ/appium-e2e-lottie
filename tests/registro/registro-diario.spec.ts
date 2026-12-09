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

  it("[REG-DIA-004] un segundo toque en una opción la desmarca", async () => {
    await step("1. Abrir el registro de hoy", async () => {
      await home.openDailyLog();
      await log.waitForOpen();
    });
    await step("2. Tocar «Cólicos» y verificar que queda marcado", async () => {
      await log.toggleOption("symptom_cramps");
      expect(await log.isOptionSelected("symptom_cramps")).toBe(true);
    });
    await step("3. Tocar «Cólicos» otra vez", async () => {
      await log.toggleOption("symptom_cramps");
    });
    await step("4. Verificar: «Cólicos» ya no está marcado", async () => {
      expect(await log.isOptionSelected("symptom_cramps")).toBe(false);
    });
  });

  it("[REG-DIA-005] el agua sube con «+» y baja con «−», y «−» está deshabilitado en cero", async () => {
    await step("1. Abrir el registro de hoy y agregar «Agua» desde «Modificar categorías»", async () => {
      await home.openDailyLog();
      await log.waitForOpen();
      await log.showCategory("Agua");
    });
    await step("2. Verificar: el agua está en «0 L» y «−» está deshabilitado", async () => {
      expect(await log.waterAmount()).toBe("0 L");
      await expect(await log.waterRemoveButton()).toBeDisabled();
    });
    await step("3. Tocar «+» dos veces", async () => {
      await (await log.waterAddButton()).click();
      await (await log.waterAddButton()).click();
    });
    await step("4. Verificar: el agua está en «0,5 L»", async () => {
      expect(await log.waterAmount()).toBe("0,5 L");
    });
    await step("5. Tocar «−» una vez", async () => {
      await (await log.waterRemoveButton()).click();
    });
    await step("6. Verificar: el agua está en «0,25 L»", async () => {
      expect(await log.waterAmount()).toBe("0,25 L");
    });
  });

  it("[REG-DIA-006] el diario guarda título y texto, y respeta el límite de caracteres", async () => {
    const longTitle = "T".repeat(65);
    const longText = "x".repeat(2010);

    await step("1. Abrir el registro de hoy", async () => {
      await home.openDailyLog();
      await log.waitForOpen();
    });
    await step("2. Escribir un título de 65 caracteres y un texto de 2010", async () => {
      await (await log.noteTitleField()).setValue(longTitle);
      await (await log.noteField()).setValue(longText);
    });
    await step("3. Volver a Inicio y abrir de nuevo el registro de hoy", async () => {
      await log.goBack();
      await home.waitForOpen();
      await home.openDailyLog();
      await log.waitForOpen();
    });
    await step("4. Verificar: se guardaron solo los primeros 60 y 2000 caracteres", async () => {
      expect(await (await log.noteTitleField()).getText()).toBe("T".repeat(60));
      expect(await (await log.noteField()).getText()).toBe("x".repeat(2000));
    });
  });
});
