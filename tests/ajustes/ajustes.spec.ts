import { browser, driver, expect } from "@wdio/globals";
import { LOTTIE_PACKAGE } from "../../src/data/lottie";
import { completeOnboarding } from "../../src/flows/onboarding";
import { CalendarScreen } from "../../src/screens/CalendarScreen";
import { HomeScreen } from "../../src/screens/HomeScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { SettingsScreen } from "../../src/screens/SettingsScreen";
import { WelcomeScreen } from "../../src/screens/WelcomeScreen";
import { deviceToday, resetApp } from "../../src/support/app";
import { step } from "../../src/support/step";

describe("Ajustes › Ajustes", () => {
  const welcome = new WelcomeScreen();
  const home = new HomeScreen();
  const navigation = new NavigationBar();
  const calendar = new CalendarScreen();
  const settings = new SettingsScreen();
  let today: string;

  beforeEach(async () => {
    await resetApp();
    today = await deviceToday();
    await completeOnboarding(today);
    await navigation.goTo("settings");
    await settings.waitForOpen();
  });

  it("[AJU-AJU-001] «Borrar todos los datos» vuelve a la bienvenida", async () => {
    await step("1. Tocar «Borrar todos los datos»", async () => {
      await settings.askToEraseAllData();
    });
    await step("2. Confirmar con «Borrar»", async () => {
      await settings.confirmErase();
    });
    await step("3. Verificar: Lottie vuelve a la bienvenida", async () => {
      await welcome.waitForOpen();
    });
  });

  it("[AJU-AJU-002] «Cancelar» en «Borrar todos los datos» no borra nada", async () => {
    await step("1. Tocar «Borrar todos los datos» y luego «Cancelar»", async () => {
      await settings.askToEraseAllData();
      await settings.cancelErase();
    });
    await step("2. Abrir Calendario", async () => {
      await navigation.goTo("calendar");
      await calendar.waitForOpen();
    });
    await step("3. Verificar: hoy sigue figurando como menstruación registrada", async () => {
      expect(await calendar.dayDescription(today)).toContain("menstruación registrada");
    });
  });

  it("[AJU-AJU-003] «Ocultar contenido sexual» cambia «Sexo» por «Síntomas» en Inicio", async () => {
    await step("1. Activar «Ocultar contenido sexual»", async () => {
      await settings.toggleHideSexualContent();
    });
    await step("2. Volver a Inicio", async () => {
      await navigation.goTo("home");
      await home.waitForOpen();
    });
    await step("3. Verificar: el tercer botón es «Síntomas»", async () => {
      await expect(await home.buttonText("Síntomas")).toBeDisplayed();
    });
  });

  it("[AJU-AJU-004] una duración de menstruación fuera de 1 a 12 días muestra un error y no se puede guardar", async () => {
    await step("1. Abrir «Duración de la menstruación» y escribir 13", async () => {
      await (await settings.periodLengthField()).setValue("13");
    });
    await step("2. Verificar: «Debe estar entre 1 y 12 días.» y «Guardar» deshabilitado", async () => {
      await expect(settings.periodLengthHelp).toHaveText(expect.stringContaining("Debe estar entre 1 y 12 días."));
      await expect(await settings.cycleSaveButton()).toBeDisabled();
    });
  });

  it("[AJU-AJU-005] exportar una copia con una contraseña de menos de 8 caracteres muestra un error", async () => {
    await step("1. Tocar «Exportar copia»", async () => {
      await settings.openExport();
    });
    await step("2. Escribir una contraseña de 7 caracteres dos veces y tocar «Continuar»", async () => {
      await settings.exportPassword.setValue("1234567");
      await settings.exportPasswordRepeat.setValue("1234567");
      await settings.continueExport();
    });
    await step("3. Verificar: «La contraseña debe tener al menos 8 caracteres.»", async () => {
      await expect(settings.exportPasswordError).toHaveText("La contraseña debe tener al menos 8 caracteres.");
    });
  });

  it("[AJU-AJU-006] «Avisar de versiones nuevas» viene activado y, al apagarlo, queda apagado", async () => {
    await step("1. Verificar: el interruptor está activado", async () => {
      expect(await settings.isUpdateCheckOn()).toBe(true);
    });
    await step("2. Apagarlo, cerrar Lottie y volver a Ajustes", async () => {
      await settings.toggleUpdateCheck();
      await browser.waitUntil(async () => !(await settings.isUpdateCheckOn()));
      await driver.terminateApp(LOTTIE_PACKAGE);
      await driver.activateApp(LOTTIE_PACKAGE);
      await navigation.goTo("settings");
      await settings.waitForOpen();
    });
    await step("3. Verificar: sigue apagado", async () => {
      expect(await settings.isUpdateCheckOn()).toBe(false);
    });
  });
});
