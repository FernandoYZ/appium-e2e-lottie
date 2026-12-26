import { expect } from "@wdio/globals";
import { completeOnboarding } from "../../src/flows/onboarding";
import { CalendarScreen } from "../../src/screens/CalendarScreen";
import { ContraceptionScreen, type ContraceptiveMethod } from "../../src/screens/ContraceptionScreen";
import { DailyLogScreen } from "../../src/screens/DailyLogScreen";
import { HomeScreen } from "../../src/screens/HomeScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { SettingsScreen } from "../../src/screens/SettingsScreen";
import { deviceToday, grantNotifications, plusDays, resetApp } from "../../src/support/app";
import { step } from "../../src/support/step";

describe("Ajustes › Anticonceptivo", () => {
  const navigation = new NavigationBar();
  const settings = new SettingsScreen();
  const contraception = new ContraceptionScreen();
  const home = new HomeScreen();
  const log = new DailyLogScreen();
  const calendar = new CalendarScreen();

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

  /** Leaves the reminder off, saves and opens Calendario. */
  async function saveAndOpenCalendar() {
    await contraception.next();
    await contraception.reminderSwitch.click();
    await contraception.next();
    await settings.waitForOpen();
    await navigation.goTo("calendar");
    await calendar.waitForOpen();
  }

  async function chooseMethodAndOpenData(method: ContraceptiveMethod) {
    await openContraception();
    await contraception.chooseMethod(method);
    await contraception.next();
  }

  /** Marks today's contraceptive in its daily log and comes back to Calendario. */
  async function markTodayAndOpenCalendar() {
    await openTodaysLog();
    await log.contraceptionQuestion();
    await log.contraceptionSwitch.click();
    expect(await log.isContraceptionDone()).toBe(true);
    await log.goBack();
    await home.waitForOpen();
    await navigation.goTo("calendar");
    await calendar.waitForOpen();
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

  it("[AJU-ANT-005] «Quitar método anticonceptivo» quita el método: Ajustes vuelve a «Añadir» y el registro no pregunta", async () => {
    await step("1. Guardar «Minipíldora» y verificar que el registro de hoy pregunta por ella", async () => {
      await saveProgestinPill();
      expect(await settings.contraceptionSummary()).toBe("Minipíldora");
      await openTodaysLog();
      expect(await log.contraceptionQuestion()).toBe("¿Tomaste la pastilla?");
    });
    await step("2. Volver a «Anticonceptivo», tocar «Quitar método anticonceptivo» y confirmar con «Quitar»", async () => {
      await log.goBack();
      await home.waitForOpen();
      await navigation.goTo("settings");
      await settings.waitForOpen();
      await openContraception();
      await contraception.removeMethod();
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

  it("[AJU-ANT-007] «Parche»: Calendario muestra los días de cambio y el de hoy como registrado", async () => {
    const today = await deviceToday();
    await step("1. Guardar «Parche» con hoy como día del primer parche y abrir Calendario", async () => {
      await chooseMethodAndOpenData("patch");
      await contraception.chooseToday();
      await saveAndOpenCalendar();
    });
    await step("2. Verificar: hoy toca poner el parche y en 7 días, cambiarlo", async () => {
      expect(await calendar.dayDescription(today)).toContain("toca poner un parche nuevo");
      expect(await calendar.dayDescription(plusDays(today, 7))).toContain("toca cambiar el parche");
    });
    await step("3. Marcar el anticonceptivo en el registro de hoy", markTodayAndOpenCalendar);
    await step("4. Verificar: hoy figura «anticonceptivo registrado»", async () => {
      expect(await calendar.dayDescription(today)).toContain("anticonceptivo registrado");
    });
  });

  it("[AJU-ANT-008] una fecha que pasó sin registro queda atrasada en Calendario hasta que se registra", async () => {
    const today = await deviceToday();
    const missed = plusDays(today, -6);
    const next = plusDays(today, 4);
    await step("1. Guardar «Personalizado» cada 10 días desde hace 16 días y abrir Calendario", async () => {
      await chooseMethodAndOpenData("custom");
      await contraception.chooseDate(plusDays(today, -16));
      await contraception.intervalField.setValue("10");
      await saveAndOpenCalendar();
    });
    await step("2. Verificar: hace 6 días figura atrasado y en 4 días toca el siguiente", async () => {
      expect(await calendar.dayDescription(missed)).toContain("anticonceptivo atrasado o sin registrar");
      expect(await calendar.dayDescription(next)).toContain("toca el anticonceptivo");
    });
    await step("3. Marcar el anticonceptivo en el registro de hoy", markTodayAndOpenCalendar);
    await step("4. Verificar: ya no hay atraso y el siguiente se cuenta desde hoy", async () => {
      expect(await calendar.dayDescription(missed)).not.toContain("anticonceptivo");
      expect(await calendar.dayDescription(next)).not.toContain("anticonceptivo");
      expect(await calendar.dayDescription(plusDays(today, 10))).toContain("toca el anticonceptivo");
    });
  });
});
