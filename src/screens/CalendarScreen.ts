import { BaseScreen } from "./BaseScreen";

/** "Calendario" in its month view: a vertical list of months. */
export class CalendarScreen extends BaseScreen {
  get editButton() {
    return this.byTag("calendar_edit");
  }

  get editDoneButton() {
    return this.byTag("calendar_edit_done");
  }

  /** A day by ISO date ("2026-12-05"). */
  day(isoDate: string) {
    return this.byTag(`day_${isoDate}`);
  }

  async waitForOpen() {
    await this.editButton.waitForDisplayed();
  }

  /**
   * What TalkBack reads for a day: the date plus its state, such as
   * "…, menstruación registrada" or "…, con registro diario".
   */
  async dayDescription(isoDate: string): Promise<string> {
    return (await this.day(isoDate).getAttribute("content-desc")) ?? "";
  }

  /** Outside editing, tapping a day opens its detail sheet. */
  async openDay(isoDate: string) {
    await this.day(isoDate).click();
  }
}
