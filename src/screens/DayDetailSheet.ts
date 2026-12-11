import { BaseScreen } from "./BaseScreen";

/** The bottom sheet a calendar day opens: its tags, its log and its actions. */
export class DayDetailSheet extends BaseScreen {
  /** "Registrar este día". */
  get logButton() {
    return this.byTag("day_detail_log");
  }

  /** "Empezó aquí" (marks a menstruation starting that day). */
  get startedHereButton() {
    return this.byTag("day_detail_add");
  }

  /** "Terminó aquí" (moves the end of the menstruation to that day). */
  get endedHereButton() {
    return this.byTag("day_detail_change_end");
  }

  /** "Borrar menstruación": only on a menstruation's first day; no confirmation, "Deshacer" brings it back. */
  get deleteButton() {
    return this.byTag("day_detail_delete");
  }

  async waitForOpen() {
    await this.logButton.waitForDisplayed();
  }
}
