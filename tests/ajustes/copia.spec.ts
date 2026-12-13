import { expect } from "@wdio/globals";
import { completeOnboarding } from "../../src/flows/onboarding";
import { FilePicker } from "../../src/screens/FilePicker";
import { HistoryScreen } from "../../src/screens/HistoryScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { SettingsScreen } from "../../src/screens/SettingsScreen";
import { WelcomeScreen } from "../../src/screens/WelcomeScreen";
import { deviceToday, plusDays, resetApp } from "../../src/support/app";
import { pushFile, readFile, removeTestFiles, uniqueFileName } from "../../src/support/device-files";
import { step } from "../../src/support/step";

/** Lottie's message for any copy it cannot open: wrong password, or a file that is not a copy. */
const UNREADABLE_COPY = "La contraseña no es correcta o el archivo no es una copia de Lottie.";
const PASSWORD = "lottie-e2e-1";

describe("Ajustes › Copia de seguridad", () => {
  const welcome = new WelcomeScreen();
  const navigation = new NavigationBar();
  const settings = new SettingsScreen();
  const history = new HistoryScreen();
  const picker = new FilePicker();
  let today: string;
  /** The copy each test exports, under a name no earlier run used. */
  let copy: string;

  async function openSettings() {
    await navigation.goTo("settings");
    await settings.waitForOpen();
  }

  /** Exports a copy with {@link PASSWORD} through the system picker, as `fileName`. */
  async function exportCopy(fileName = copy) {
    await settings.startExport(PASSWORD);
    await picker.saveAs(fileName);
    expect(await settings.backupMessage()).toBe("Copia exportada.");
  }

  /** Chooses a file in the system picker and types its password in Lottie's import dialog. */
  async function importCopy(fileName: string, password: string) {
    await settings.startImport();
    await picker.open(fileName);
    await settings.importPassword.waitForDisplayed();
    await settings.importPassword.setValue(password);
    await settings.confirmImport();
  }

  beforeEach(async () => {
    removeTestFiles();
    await resetApp();
    today = await deviceToday();
    copy = uniqueFileName("copia");
  });

  after(() => {
    removeTestFiles();
  });

  it("[AJU-COP-001] una copia exportada devuelve los datos al importarla después de borrarlos",async () => {
    await step("1. Completar la configuración inicial con menstruaciones de hace 30 y de hace 2 días", async () => {
      await completeOnboarding(plusDays(today, -30), plusDays(today, -2));
      await openSettings();
    });
    await step("2. Exportar una copia con contraseña", async () => {
      await exportCopy();
    });
    await step("3. Borrar todos los datos y empezar de nuevo con una sola menstruación, hoy", async () => {
      await settings.askToEraseAllData();
      await settings.confirmErase();
      await welcome.waitForOpen();
      await completeOnboarding(today);
      await openSettings();
    });
    await step("4. Importar la copia con su contraseña", async () => {
      await importCopy(copy, PASSWORD);
    });
    await step("5. Verificar: «Copia importada.» y el Historial vuelve a tener las dos menstruaciones (ciclo medio de 28 días)", async () => {
      expect(await settings.backupMessage()).toBe("Copia importada.");
      await navigation.goTo("history");
      await history.waitForOpen();
      expect(await history.cycleAverage()).toBe("Duración media del ciclo: 28 días");
    });
  });

  it("[AJU-COP-002] una contraseña incorrecta no importa la copia", async () => {
    await step("1. Completar la configuración inicial y exportar una copia con contraseña", async () => {
      await completeOnboarding(today);
      await openSettings();
      await exportCopy();
    });
    await step("2. Importar la copia con otra contraseña", async () => {
      await importCopy(copy, "otra-clave-1");
    });
    await step(`3. Verificar: «${UNREADABLE_COPY}» y el diálogo sigue abierto`, async () => {
      await expect(settings.importError).toHaveText(UNREADABLE_COPY);
      await expect(settings.importPassword).toBeDisplayed();
    });
  });

  it("[AJU-COP-003] un archivo que no es una copia de Lottie no se importa", async () => {
    const file = uniqueFileName("texto");
    await step("1. Dejar en Descargas un archivo de texto con extensión .lottie", async () => {
      pushFile(file, "Esto no es una copia de Lottie.");
      await completeOnboarding(today);
      await openSettings();
    });
    await step("2. Importarlo con una contraseña cualquiera", async () => {
      await importCopy(file, PASSWORD);
    });
    await step(`3. Verificar: «${UNREADABLE_COPY}»`, async () => {
      await expect(settings.importError).toHaveText(UNREADABLE_COPY);
    });
  });

  it("[AJU-COP-004] un archivo vacío no se importa", async () => {
    const file = uniqueFileName("vacio");
    await step("1. Dejar en Descargas un archivo .lottie de 0 bytes", async () => {
      pushFile(file, "");
      await completeOnboarding(today);
      await openSettings();
    });
    await step("2. Importarlo con una contraseña cualquiera", async () => {
      await importCopy(file, PASSWORD);
    });
    await step(`3. Verificar: «${UNREADABLE_COPY}»`, async () => {
      await expect(settings.importError).toHaveText(UNREADABLE_COPY);
    });
  });

  it("[AJU-COP-005] una copia con un byte cambiado no se importa, aunque la contraseña sea la correcta", async () => {
    const file = uniqueFileName("alterada");
    await step("1. Completar la configuración inicial y exportar una copia con contraseña", async () => {
      await completeOnboarding(today);
      await openSettings();
      await exportCopy();
    });
    await step("2. Cambiar un byte en medio de la copia y dejarla en Descargas con otro nombre", async () => {
      const bytes = readFile(copy);
      const middle = Math.floor(bytes.length / 2);
      bytes[middle] = bytes[middle] ^ 0xff;
      pushFile(file, bytes);
    });
    await step("3. Importar la copia alterada con la contraseña correcta", async () => {
      await importCopy(file, PASSWORD);
    });
    await step(`4. Verificar: «${UNREADABLE_COPY}»`, async () => {
      await expect(settings.importError).toHaveText(UNREADABLE_COPY);
    });
  });

  it("[AJU-COP-006] exportar con dos contraseñas distintas muestra un error", async () => {
    await step("1. Completar la configuración inicial, abrir Ajustes y tocar «Exportar copia»", async () => {
      await completeOnboarding(today);
      await openSettings();
      await settings.openExport();
    });
    await step("2. Escribir dos contraseñas distintas y tocar «Continuar»", async () => {
      await settings.exportPassword.setValue(PASSWORD);
      await settings.exportPasswordRepeat.setValue("lottie-e2e-2");
      await settings.continueExport();
    });
    await step("3. Verificar: «Las contraseñas no coinciden.»", async () => {
      await expect(settings.exportPasswordError).toHaveText("Las contraseñas no coinciden.");
    });
  });
});
