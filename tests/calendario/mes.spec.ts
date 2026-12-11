import { expect } from "@wdio/globals";
import { completeOnboarding } from "../../src/flows/onboarding";
import { CalendarScreen } from "../../src/screens/CalendarScreen";
import { DailyLogScreen } from "../../src/screens/DailyLogScreen";
import { DayDetailSheet } from "../../src/screens/DayDetailSheet";
import { HomeScreen } from "../../src/screens/HomeScreen";
import { NavigationBar } from "../../src/screens/NavigationBar";
import { deviceToday, plusDays, resetApp } from "../../src/support/app";
import { step } from "../../src/support/step";

describe("Calendario › Mes", () => {
  const home = new HomeScreen();
  const log = new DailyLogScreen();
  const navigation = new NavigationBar();
  const calendar = new CalendarScreen();
  const sheet = new DayDetailSheet();
  let today: string;

  beforeEach(async () => {
    await resetApp();
    today = await deviceToday();
  });

  describe("con una menstruación que empezó hace dos días", () => {
    beforeEach(async () => {
      await completeOnboarding(plusDays(today, -2));
    });

    it("[CAL-MES-005] «Terminó aquí» acorta la menstruación y «Deshacer» la devuelve", async () => {
      const yesterday = plusDays(today, -1);
      await step("1. Abrir Calendario y tocar ayer", async () => {
        await navigation.goTo("calendar");
        await calendar.waitForOpen();
        await calendar.openDay(yesterday);
      });
      await step("2. Tocar «Terminó aquí» en la ficha", async () => {
        await sheet.waitForOpen();
        await sheet.endedHereButton.click();
      });
      await step("3. Verificar: ayer sigue registrado y hoy ya no", async () => {
        expect(await calendar.dayDescription(yesterday)).toContain("menstruación registrada");
        expect(await calendar.dayDescription(today)).not.toContain("menstruación registrada");
      });
      await step("4. Tocar «Deshacer»", async () => {
        await calendar.undo();
      });
      await step("5. Verificar: hoy vuelve a figurar como menstruación registrada", async () => {
        expect(await calendar.dayDescription(today)).toContain("menstruación registrada");
      });
    });
  });

  describe("con una menstruación que empieza hoy", () => {
    beforeEach(async () => {
      await completeOnboarding(today);
    });

    it("[CAL-MES-001] la menstruación guardada en la configuración inicial aparece en el calendario", async () => {
      await step("1. Abrir Calendario", async () => {
        await navigation.goTo("calendar");
        await calendar.waitForOpen();
      });
      await step("2. Verificar: hoy figura como menstruación registrada", async () => {
        expect(await calendar.dayDescription(today)).toContain("menstruación registrada");
      });
    });

    it("[CAL-MES-002] un día con registro diario lo indica en el calendario", async () => {
      await step("1. Registrar «Cólicos» hoy desde Inicio", async () => {
        await home.openDailyLog();
        await log.waitForOpen();
        await log.toggleOption("symptom_cramps");
        await log.goBack();
        await home.waitForOpen();
      });
      await step("2. Abrir Calendario", async () => {
        await navigation.goTo("calendar");
        await calendar.waitForOpen();
      });
      await step("3. Verificar: hoy figura «con registro diario»", async () => {
        expect(await calendar.dayDescription(today)).toContain("con registro diario");
      });
    });

    it("[CAL-MES-003] «Registrar este día» de la ficha abre el registro de ese día", async () => {
      await step("1. Abrir Calendario y tocar hoy", async () => {
        await navigation.goTo("calendar");
        await calendar.waitForOpen();
        await calendar.openDay(today);
      });
      await step("2. Tocar «Registrar este día» en la ficha", async () => {
        await sheet.waitForOpen();
        await sheet.logButton.click();
      });
      await step("3. Verificar: se abre el registro de hoy", async () => {
        await log.waitForOpen();
        await expect(log.dateTitle).toHaveText("Hoy");
      });
    });

    it("[CAL-MES-004] en modo edición, tocar un día pasado marca una menstruación nueva", async () => {
      const pastDay = plusDays(today, -12);
      await step("1. Abrir Calendario", async () => {
        await navigation.goTo("calendar");
        await calendar.waitForOpen();
      });
      await step(`2. Tocar «Editar menstruaciones» y luego un día vacío de hace 12 días (${pastDay})`, async () => {
        await calendar.editDay(pastDay);
      });
      await step("3. Verificar: aparece «Deshacer» y el día figura como menstruación registrada", async () => {
        await calendar.undoButton.waitForDisplayed();
        expect(await calendar.dayDescription(pastDay)).toContain("menstruación registrada");
      });
    });

    it("[CAL-MES-006] «Borrar menstruación» la quita del calendario", async () => {
      await step("1. Abrir Calendario y tocar hoy", async () => {
        await navigation.goTo("calendar");
        await calendar.waitForOpen();
        await calendar.openDay(today);
      });
      await step("2. Tocar «Borrar menstruación» en la ficha", async () => {
        await sheet.waitForOpen();
        await sheet.deleteButton.click();
      });
      await step("3. Verificar: hoy ya no figura como menstruación registrada", async () => {
        await calendar.undoButton.waitForDisplayed();
        expect(await calendar.dayDescription(today)).not.toContain("menstruación registrada");
      });
    });
  });
});
