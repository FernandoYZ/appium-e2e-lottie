import { $, expect } from "@wdio/globals";
import { completeOnboarding } from "../../src/flows/onboarding";
import { HistoryScreen } from "../../src/screens/HistoryScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { deviceToday, plusDays, resetApp } from "../../src/support/app";
import { knownBug } from "../../src/support/known-bug";
import { step } from "../../src/support/step";

describe("Historial › Historial", () => {
  const navigation = new NavigationBar();
  const history = new HistoryScreen();
  let today: string;

  beforeEach(async () => {
    await resetApp();
    today = await deviceToday();
  });

  async function openHistory() {
    await navigation.goTo("history");
    await history.waitForOpen();
  }

  it("[HIS-HIS-001] con una sola menstruación, «Ciclo medio» explica que hacen falta dos", async () => {
    await step("1. Completar la configuración inicial con una menstruación que empieza hoy", async () => {
      await completeOnboarding(today);
    });
    await step("2. Abrir Historial y tocar la ⓘ de «Ciclo medio»", async () => {
      await openHistory();
    });
    await step("3. Verificar: «necesitas al menos 2 menstruaciones»", async () => {
      expect(await history.openCycleInfo()).toBe("Duración media del ciclo: necesitas al menos 2 menstruaciones");
    });
  });

  it("[HIS-HIS-002] con dos menstruaciones, el ciclo medio es la distancia entre sus inicios", async () => {
    await step("1. Marcar en la configuración inicial menstruaciones de hace 30 y de hace 2 días", async () => {
      await completeOnboarding(plusDays(today, -30), plusDays(today, -2));
    });
    await step("2. Abrir Historial", async () => {
      await openHistory();
    });
    await step("3. Verificar: ciclo medio de 28 días y menstruación media de 6 (solo cuenta la terminada)", async () => {
      expect(await history.cycleAverage()).toBe("Duración media del ciclo: 28 días");
      expect(await history.periodAverage()).toBe("Duración media de la menstruación: 6 días");
    });
  });

  // 🐞 allCyclesExcluded is "no average and 2+ records" (HistoryViewModel), so gaps over 90 days read as excluded.
  knownBug("[HIS-HIS-003] @bug con dos menstruaciones a más de 90 días, el ciclo medio no dice que todos están excluidos", async () => {
    await step("1. Marcar en la configuración inicial menstruaciones de hace 100 y de hace 2 días", async () => {
      await completeOnboarding(plusDays(today, -100), plusDays(today, -2));
    });
    await step("2. Abrir Historial y tocar la ⓘ de «Ciclo medio»", async () => {
      await openHistory();
    });
    await step("3. Verificar: no dice «todos los ciclos están excluidos» (no se excluyó ninguno)", async () => {
      expect(await history.openCycleInfo()).not.toContain("todos los ciclos están excluidos");
    });
  });

  it("[HIS-HIS-004] tocar el ciclo actual abre su resumen", async () => {
    await step("1. Completar la configuración inicial con una menstruación que empieza hoy", async () => {
      await completeOnboarding(today);
    });
    await step("2. Abrir Historial y tocar el ciclo actual", async () => {
      await openHistory();
      await history.openCycle("Ciclo actual");
    });
    await step("3. Verificar: se abre el resumen con «Registrar hoy»", async () => {
      await expect($('android=new UiSelector().text("Registrar hoy")')).toBeDisplayed();
    });
  });
});
