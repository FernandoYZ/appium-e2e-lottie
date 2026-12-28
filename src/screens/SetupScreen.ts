import { BaseScreen } from "./BaseScreen";

/** Months since year 0 of an ISO date or "YYYY-MM", to count the months between two dates. */
function monthIndex(isoDate: string): number {
  const [year, month] = isoDate.split("-").map(Number);
  return year * 12 + month;
}

/** "Configuración inicial": the user marks the first day of a past menstruation and saves. */
export class SetupScreen extends BaseScreen {
  get saveButton() {
    return this.byTag("setup_save_button");
  }

  get previousMonthButton() {
    return this.byTag("calendar_previous_month");
  }

  get nextMonthButton() {
    return this.byTag("calendar_next_month");
  }

  /** A day of the month calendar, by ISO date ("2026-12-01"). */
  day(isoDate: string) {
    return this.byTag(`day_${isoDate}`);
  }

  async waitForOpen() {
    await this.saveButton.waitForDisplayed();
  }

  /**
   * Waits for the month to stop sliding (after «Mes anterior») so the tap lands on the day. On a small
   * screen the last weeks of the month start below the fold, so the page is scrolled to the day first.
   */
  async markDay(isoDate: string) {
    await this.scrollTo(`day_${isoDate}`);
    await this.waitUntilStill(this.day(isoDate));
    await this.day(isoDate).click();
  }

  /**
   * Moves with «Mes anterior» / «Mes siguiente» from the month on screen (`shownMonth`, "YYYY-MM")
   * to the month of `isoDate`. Returns the month now on screen.
   */
  async showMonthOf(isoDate: string, shownMonth: string): Promise<string> {
    let months = monthIndex(isoDate) - monthIndex(shownMonth);
    for (; months < 0; months++) await this.previousMonthButton.click();
    for (; months > 0; months--) await this.nextMonthButton.click();
    return isoDate.slice(0, 7);
  }

  async save() {
    await this.saveButton.click();
  }
}
