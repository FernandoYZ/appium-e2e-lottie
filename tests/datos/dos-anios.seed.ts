import { expect } from "@wdio/globals";
import { twoYearsOfHistory } from "../../src/data/two-years";
import { completeOnboarding } from "../../src/flows/onboarding";
import { FilePicker } from "../../src/screens/FilePicker";
import { HistoryScreen } from "../../src/screens/HistoryScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { SettingsScreen } from "../../src/screens/SettingsScreen";
import { deviceToday, plusDays, resetApp } from "../../src/support/app";
import { pushFile, readFile, removeTestFiles, uniqueFileName } from "../../src/support/device-files";
import { decodeCopy, encodeCopy } from "../../src/support/lottie-copy";
import { step } from "../../src/support/step";

/**
 * Not a test: fills Lottie on the phone with two years of sample data (`pnpm seed`). It erases what the app
 * has, exports a copy to keep the app's own settings, swaps in the sample history and imports it back.
 */
const PASSWORD = "lottie-e2e-1";
const DAY_MS = 86_400_000;

describe("Datos de ejemplo", () => {
  after(() => {
    removeTestFiles();
  });

  it("carga dos años de registros en Lottie", async () => {
    const navigation = new NavigationBar();
    const settings = new SettingsScreen();
    const picker = new FilePicker();
    const today = await deviceToday();
    const history = twoYearsOfHistory(Date.parse(today) / DAY_MS);
    const last = history.records[history.records.length - 1];
    const base = uniqueFileName("base");
    const sample = uniqueFileName("dos-anios");

    await step("1. Empezar de cero y exportar una copia con la configuración de la app", async () => {
      removeTestFiles();
      await resetApp();
      await completeOnboarding(plusDays(today, -3));
      await navigation.goTo("settings");
      await settings.waitForOpen();
      await settings.startExport(PASSWORD);
      await picker.saveAs(base);
      expect(await settings.backupMessage()).toBe("Copia exportada.");
    });

    await step("2. Cambiar el historial de la copia por los dos años de ejemplo", async () => {
      const copy = decodeCopy(readFile(base), PASSWORD);
      copy.records = history.records;
      copy.logs = history.logs;
      copy.settings.set("last_menstruation_epoch_day", { type: "long", value: last.startEpochDay });
      if (last.endEpochDay === null) copy.settings.delete("last_menstruation_end_epoch_day");
      else copy.settings.set("last_menstruation_end_epoch_day", { type: "long", value: last.endEpochDay });
      pushFile(sample, encodeCopy(copy, PASSWORD));
    });

    await step("3. Importar la copia de ejemplo", async () => {
      await settings.startImport();
      await picker.open(sample);
      await settings.importPassword.waitForDisplayed();
      await settings.importPassword.setValue(PASSWORD);
      await settings.confirmImport();
      expect(await settings.backupMessage()).toBe("Copia importada.");
    });

    await step("4. Abrir el Historial con los datos cargados", async () => {
      await navigation.goTo("history");
      await new HistoryScreen().waitForOpen();
      console.log(`Sample data: ${history.records.length} periods, ${history.logs.length} logged days`);
    });
  });
});
