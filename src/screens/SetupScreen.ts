import { BaseScreen } from "./BaseScreen";

/** "Configuración inicial": the user marks the first day of a past menstruation and saves. */
export class SetupScreen extends BaseScreen {
  get saveButton() {
    return this.byTag("setup_save_button");
  }

  get previousMonthButton() {
    return this.byTag("calendar_previous_month");
  }

  /** A day of the month calendar, by ISO date ("2026-12-01"). */
  day(isoDate: string) {
    return this.byTag(`day_${isoDate}`);
  }

  async waitForOpen() {
    await this.saveButton.waitForDisplayed();
  }

  /** Waits for the month to stop sliding (after «Mes anterior») so the tap lands on the day. */
  async markDay(isoDate: string) {
    await this.waitUntilStill(this.day(isoDate));
    await this.day(isoDate).click();
  }

  async save() {
    await this.saveButton.click();
  }
}
