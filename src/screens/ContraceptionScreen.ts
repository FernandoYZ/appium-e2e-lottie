import { $, browser } from "@wdio/globals";
import { BaseScreen } from "./BaseScreen";

/** Lottie's methods, by the part of their test tag after "contraception_method_". */
export type ContraceptiveMethod =
  | "combined_pill"
  | "progestin_pill"
  | "patch"
  | "ring"
  | "monthly_injection"
  | "quarterly_injection"
  | "implant"
  | "iud"
  | "custom";

/** Blister types of «Pastilla combinada»: «21+7», «24+4» and «28 continuas». */
export type PillType = "21_7" | "24_4" | "28";

/**
 * «Método anticonceptivo», opened from the «Anticonceptivo» row of Ajustes: up to three steps
 * (Método → Datos → Recordatorio). «Minipíldora» skips Datos. A saved method is removed with
 * «Quitar método anticonceptivo», under the list of the first step.
 */
export class ContraceptionScreen extends BaseScreen {
  async waitForOpen() {
    await this.byTag("contraception_screen").waitForDisplayed();
  }

  /** «Paso 1 de 3». */
  get stepCounter() {
    return this.byTag("contraception_step");
  }

  /** «Método», «Datos» or «Recordatorio». */
  get stepTitle() {
    return this.byTag("contraception_step_title");
  }

  /** «Siguiente», which reads «Guardar» on the last step. */
  get nextButton() {
    return this.byTag("contraception_next");
  }

  /** The text of {@link nextButton}: «Siguiente» or «Guardar». */
  get nextLabel() {
    return this.byTag("contraception_next_label");
  }

  async chooseMethod(method: ContraceptiveMethod) {
    await (await this.scrollTo(`contraception_method_${method}`)).click();
  }

  /** «Quitar método anticonceptivo», then «Quitar» in its confirmation. */
  async removeMethod() {
    await (await this.scrollTo("contraception_remove")).click();
    await this.byTag("contraception_remove_confirm").click();
  }

  async next() {
    await this.nextButton.click();
  }

  /** The label of the date row, which names what the date is: «Fecha de colocación», «Inicio del blíster actual»… */
  get dateLabel() {
    return this.byTag("contraception_date_label");
  }

  /** «Elegir fecha» until a date is chosen, then the date. */
  get dateValue() {
    return this.byTag("contraception_date_value");
  }

  /** Opens the date picker and accepts the day it starts on: today, when no date was chosen yet. */
  async chooseToday() {
    await (await this.scrollTo("contraception_date")).click();
    const accept = this.byTag("contraception_date_ok");
    await this.waitUntilStill(accept);
    await accept.click();
    await accept.waitForDisplayed({ reverse: true });
  }

  /** Opens the date picker and chooses a day of this month or an earlier one (ISO date). */
  async chooseDate(isoDate: string) {
    const [year, month, day] = isoDate.split("-").map(Number);
    const monthName = new Intl.DateTimeFormat("es", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
    // The picker reads each day as «Jueves, 10 de diciembre de 2026».
    const dayCell = $(`android=new UiSelector().textContains(", ${day} de ${monthName} de ${year}")`);
    await (await this.scrollTo("contraception_date")).click();
    const accept = this.byTag("contraception_date_ok");
    await this.waitUntilStill(accept);
    for (let back = 0; back < 12 && !(await dayCell.isExisting()); back++) {
      await $('android=new UiSelector().descriptionContains("mes anterior")').click();
      await this.waitUntilStill(accept);
    }
    await dayCell.click();
    await accept.click();
    await accept.waitForDisplayed({ reverse: true });
  }

  /** «Cada cuántos días» of «Personalizado». */
  get intervalField() {
    return this.byTag("contraception_interval");
  }

  async choosePillType(type: PillType) {
    await (await this.scrollTo(`contraception_pill_${type}`)).click();
  }

  /** «Años de duración» of «Implante» and «DIU»: from 1 to 12. */
  get yearsField() {
    return this.byTag("contraception_years");
  }

  /**
   * Replaces the years already typed. On a slow emulator the new text can arrive before the old one is
   * cleared ("13" and "5" became "135"), so it types again until the field holds the new value.
   */
  async replaceYears(years: string) {
    await browser.waitUntil(
      async () => {
        await this.yearsField.setValue(years);
        return (await this.yearsField.getText()) === years;
      },
      { interval: 500, timeoutMsg: `the years field did not take "${years}"` },
    );
  }

  get yearsError() {
    return this.byTag("contraception_years_error");
  }

  /** The «Activado» row of the reminder step; its checked state is the switch's. */
  get reminderSwitch() {
    return this.byTag("contraception_reminder");
  }

  /** The reminder's time, such as «09:00»; tapping its button (`contraception_reminder_time`) opens the time picker. */
  get reminderTime() {
    return this.byTag("contraception_reminder_time_value");
  }

  async isReminderOn(): Promise<boolean> {
    return this.isChecked("contraception_reminder");
  }
}
