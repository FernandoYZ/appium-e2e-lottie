import { BaseScreen } from "./BaseScreen";

/** "Calendario" in its month view: a vertical list of months. */
export class CalendarScreen extends BaseScreen {
  get editButton() {
    return this.byTag("calendar_edit");
  }

  get editDoneButton() {
    return this.byTag("calendar_edit_done");
  }

  /** "Deshacer" on the snackbar that follows a change to a menstruation. */
  get undoButton() {
    return this.byTag("undo_button");
  }

  /** A day by ISO date ("2026-12-05"), scrolled into view: earlier months sit above. */
  day(isoDate: string) {
    return this.scrollTo(`day_${isoDate}`);
  }

  async waitForOpen() {
    await this.editButton.waitForDisplayed();
    await this.waitUntilGone("home_log_day_button");
  }

  /**
   * What TalkBack reads for a day: the date plus its state, such as
   * "…, menstruación registrada" or "…, con registro diario".
   */
  async dayDescription(isoDate: string): Promise<string> {
    return (await (await this.day(isoDate)).getAttribute("content-desc")) ?? "";
  }

  /**
   * "Editar menstruaciones" mode: tapping an empty past day marks a menstruation from it,
   * tapping a first day deletes it and tapping any other day of it ends it the day before.
   */
  async editDay(isoDate: string) {
    await this.editButton.click();
    await this.editDoneButton.waitForDisplayed();
    await (await this.day(isoDate)).click();
  }

  /** Outside editing, tapping a day opens its detail sheet. */
  async openDay(isoDate: string) {
    await (await this.day(isoDate)).click();
  }

  async undo() {
    await this.undoButton.waitForDisplayed();
    await this.undoButton.click();
  }
}
