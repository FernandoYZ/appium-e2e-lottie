import { expect } from "@wdio/globals";
import { completeOnboarding } from "../../src/flows/onboarding";
import { CalendarScreen } from "../../src/screens/CalendarScreen";
import { HomeScreen } from "../../src/screens/HomeScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { SettingsScreen } from "../../src/screens/SettingsScreen";
import { WelcomeScreen } from "../../src/screens/WelcomeScreen";
import { deviceToday, resetApp } from "../../src/support/app";
import { knownBug } from "../../src/support/known-bug";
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

  // 🐞 Right after the first setup, in the same session, the data is erased but Lottie stays on
  // Ajustes (empty, without setup); the welcome screen only comes back after restarting the app.
  knownBug("[AJU-AJU-001] @bug «Borrar todos los datos» vuelve a la bienvenida", async () => {
    await step("1. Tocar «Borrar todos los datos»", async () => {
      await settings.askToEraseAllData();
    });
    await step("2. Confirmar con «Borrar»", async () => {
      await settings.confirmDialog("Borrar");
    });
    await step("3. Verificar: Lottie vuelve a la bienvenida", async () => {
      await welcome.waitForOpen();
    });
  });

  it("[AJU-AJU-002] «Cancelar» en «Borrar todos los datos» no borra nada", async () => {
    await step("1. Tocar «Borrar todos los datos» y luego «Cancelar»", async () => {
      await settings.askToEraseAllData();
      await settings.confirmDialog("Cancelar");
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
    await step("1. Escribir 13 en «Duración de la menstruación»", async () => {
      await (await settings.field("Duración de la menstruación")).setValue("13");
    });
    await step("2. Verificar: «Debe estar entre 1 y 12 días.» y «Guardar» deshabilitado", async () => {
      await expect(settings.message("Debe estar entre 1 y 12 días.")).toBeDisplayed();
      await expect(await settings.button("Guardar")).toBeDisabled();
    });
  });

  it("[AJU-AJU-005] exportar una copia con una contraseña de menos de 8 caracteres muestra un error", async () => {
    await step("1. Tocar «Exportar copia»", async () => {
      await settings.openExport();
    });
    await step("2. Escribir una contraseña de 7 caracteres dos veces y tocar «Continuar»", async () => {
      await (await settings.field("Contraseña")).setValue("1234567");
      await (await settings.field("Repite la contraseña")).setValue("1234567");
      await settings.confirmDialog("Continuar");
    });
    await step("3. Verificar: «La contraseña debe tener al menos 8 caracteres.»", async () => {
      await expect(settings.message("La contraseña debe tener al menos 8 caracteres.")).toBeDisplayed();
    });
  });
});
