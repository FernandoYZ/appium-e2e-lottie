import { expect } from "@wdio/globals";
import { completeOnboarding } from "../../src/flows/onboarding";
import { ContraceptionScreen } from "../../src/screens/ContraceptionScreen";
import { DailyLogScreen } from "../../src/screens/DailyLogScreen";
import { HomeScreen } from "../../src/screens/HomeScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { SettingsScreen } from "../../src/screens/SettingsScreen";
import { deviceToday, grantNotifications, resetApp } from "../../src/support/app";
import { step } from "../../src/support/step";

describe("Ajustes › Anticonceptivo", () => {
  const navigation = new NavigationBar();
  const settings = new SettingsScreen();
  const contraception = new ContraceptionScreen();
  const home = new HomeScreen();
  const log = new DailyLogScreen();

  beforeEach(async () => {
    await resetApp();
    await grantNotifications();
    await completeOnboarding(await deviceToday());
    await navigation.goTo("settings");
    await settings.waitForOpen();
  });

  async function openContraception() {
    await settings.openContraception();
    await contraception.waitForOpen();
  }

  /** Saves «Minipíldora» (no data step) with its reminder off, and comes back to Ajustes. */
  async function saveProgestinPill() {
    await openContraception();
    await contraception.chooseMethod("progestin_pill");
    await contraception.next();
    await contraception.reminderSwitch.click();
    await contraception.next();
    await settings.waitForOpen();
  }

  async function openTodaysLog() {
    await navigation.goTo("home");
    await home.waitForOpen();
    await home.openDailyLog();
    await log.waitForOpen();
  }

  /** 9:00 in the phone's format: «09:00» with the 24-hour clock, «9:00 AM» with the 12-hour one. */
  const NINE_AM = /^(09:00|9:00\sAM)$/;

  it("[AJU-ANT-001] «Pastilla combinada» 24+4 con recordatorio queda resumida en Ajustes", async () => {
    let reminderTime = "";
    await step("1. Tocar «Anticonceptivo» y elegir «Pastilla combinada»", async () => {
      await openContraception();
      await contraception.chooseMethod("combined_pill");
      await contraception.next();
    });
    await step("2. En «Datos», elegir hoy como inicio del blíster y el tipo «24+4»", async () => {
      await expect(contraception.stepCounter).toHaveText("Paso 2 de 3");
      await expect(contraception.dateLabel).toHaveText("Inicio del blíster actual");
      await contraception.chooseToday();
      await contraception.choosePillType("24_4");
      await contraception.next();
    });
    await step("3. En «Recordatorio», dejarlo activado a las 9:00 y tocar «Guardar»", async () => {
      await expect(contraception.stepTitle).toHaveText("Recordatorio");
      expect(await contraception.isReminderOn()).toBe(true);
      reminderTime = await contraception.reminderTime.getText();
      expect(reminderTime).toMatch(NINE_AM);
      await expect(contraception.nextLabel).toHaveText("Guardar");
      await contraception.next();
    });
    await step("4. Verificar: Ajustes muestra el método, el blíster y la hora", async () => {
      await settings.waitForOpen();
      expect(await settings.contraceptionSummary()).toBe(`Pastilla combinada · 24+4 · ${reminderTime}`);
    });
  });

  it("[AJU-ANT-002] «Siguiente» espera a que se elija un método y, en «Datos», una fecha", async () => {
    await step("1. Tocar «Anticonceptivo»: ningún método elegido", async () => {
      await openContraception();
      await expect(contraception.stepCounter).toHaveText("Paso 1 de 3");
      await expect(contraception.nextButton).toBeDisabled();
    });
    await step("2. Elegir «Parche» y pasar a «Datos»", async () => {
      await contraception.chooseMethod("patch");
      await expect(contraception.nextButton).toBeEnabled();
      await contraception.next();
    });
    await step("3. Verificar: sin fecha, «Siguiente» sigue deshabilitado", async () => {
      await expect(contraception.dateLabel).toHaveText("Día del primer parche");
      await expect(contraception.dateValue).toHaveText("Elegir fecha");
      await expect(contraception.nextButton).toBeDisabled();
    });
    await step("4. Elegir hoy y verificar que «Siguiente» se habilita", async () => {
      await contraception.chooseToday();
      await expect(contraception.dateValue).not.toHaveText("Elegir fecha");
      await expect(contraception.nextButton).toBeEnabled();
    });
  });

  it("[AJU-ANT-003] «Implante» solo acepta de 1 a 12 años de duración", async () => {
    await step("1. Elegir «Implante», pasar a «Datos» y elegir hoy como fecha de colocación", async () => {
      await openContraception();
      await contraception.chooseMethod("implant");
      await contraception.next();
      await expect(contraception.dateLabel).toHaveText("Fecha de colocación");
      await contraception.chooseToday();
    });
    await step("2. Escribir 13 años y verificar el error con «Siguiente» deshabilitado", async () => {
      await contraception.yearsField.setValue("13");
      await expect(contraception.yearsError).toHaveText("Escribe un número entre 1 y 12.");
      await expect(contraception.nextButton).toBeDisabled();
    });
    await step("3. Corregir a 5 años, desactivar el recordatorio y guardar", async () => {
      await contraception.yearsField.setValue("5");
      await expect(contraception.yearsError).not.toBeDisplayed();
      await contraception.next();
      await contraception.reminderSwitch.click();
      await contraception.next();
    });
    await step("4. Verificar: Ajustes muestra «Implante · 5 años», sin hora", async () => {
      await settings.waitForOpen();
      expect(await settings.contraceptionSummary()).toBe("Implante · 5 años");
    });
  });

  it("[AJU-ANT-004] «Minipíldora» no pide datos: pasa del método al recordatorio", async () => {
    await step("1. Elegir «Minipíldora»", async () => {
      await openContraception();
      await contraception.chooseMethod("progestin_pill");
    });
    await step("2. Verificar: el asistente tiene 2 pasos y el segundo es «Recordatorio»", async () => {
      await expect(contraception.stepCounter).toHaveText("Paso 1 de 2");
      await contraception.next();
      await expect(contraception.stepCounter).toHaveText("Paso 2 de 2");
      await expect(contraception.stepTitle).toHaveText("Recordatorio");
    });
  });

  it("[AJU-ANT-005] «Ninguno» quita el método: Ajustes vuelve a «Añadir» y el registro no pregunta", async () => {
    await step("1. Guardar «Minipíldora» y verificar que el registro de hoy pregunta por ella", async () => {
      await saveProgestinPill();
      expect(await settings.contraceptionSummary()).toBe("Minipíldora");
      await openTodaysLog();
      expect(await log.contraceptionQuestion()).toBe("¿Tomaste la pastilla?");
    });
    await step("2. Volver a «Anticonceptivo», elegir «Ninguno» y guardar en el primer paso", async () => {
      await log.goBack();
      await home.waitForOpen();
      await navigation.goTo("settings");
      await settings.waitForOpen();
      await openContraception();
      await contraception.chooseMethod("none");
      await expect(contraception.stepCounter).toHaveText("Paso 1 de 1");
      await expect(contraception.nextLabel).toHaveText("Guardar");
      await contraception.next();
    });
    await step("3. Verificar: Ajustes muestra «Añadir» y el registro de hoy ya no tiene la tarjeta", async () => {
      await settings.waitForOpen();
      expect(await settings.contraceptionSummary()).toBe("Añadir");
      await openTodaysLog();
      await expect(log.contraceptionSwitch).not.toBeExisting();
    });
  });

  it("[AJU-ANT-006] con «Ocultar contenido sexual», Inicio marca el anticonceptivo del día", async () => {
    await step("1. Guardar «Minipíldora» y activar «Ocultar contenido sexual»", async () => {
      await saveProgestinPill();
      await settings.toggleHideSexualContent();
    });
    await step("2. En Inicio, verificar «Anticonceptivo» · «Marcar» y tocarlo", async () => {
      await navigation.goTo("home");
      await home.waitForOpen();
      await expect(await home.buttonText("Anticonceptivo")).toBeDisplayed();
      await expect(await home.buttonText("Marcar")).toBeDisplayed();
      await home.quickLogButton.click();
    });
    await step("3. Verificar: el botón pasa a «Hecho» y el registro de hoy lo tiene marcado", async () => {
      await expect(await home.buttonText("Hecho")).toBeDisplayed();
      await home.openDailyLog();
      await log.waitForOpen();
      expect(await log.isContraceptionDone()).toBe(true);
    });
  });
});
