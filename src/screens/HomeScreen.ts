import { $ } from "@wdio/globals";
import { BaseScreen } from "./BaseScreen";

/** "Inicio": the cycle ring, the week strip and the day buttons. */
export class HomeScreen extends BaseScreen {
  get ring() {
    return this.byTag("home_ring");
  }

  get logDayButton() {
    return this.byTag("home_log_day_button");
  }

  get menstruationButton() {
    return this.byTag("home_menstruation_button");
  }

  /** "Deshacer" on the snackbar that follows «Menstruación». */
  get undoButton() {
    return this.byTag("undo_button");
  }

  async waitForOpen() {
    await this.ring.waitForDisplayed();
  }

  /**
   * The line under «Menstruación» that says what a tap will do for the selected day,
   * such as "Empezó hoy", "Terminó hoy" or "Editar".
   */
  menstruationAction(label: string) {
    return $(`android=new UiSelector().text("${label}")`);
  }

  /** A day of the week strip (Monday to Sunday of this week); a tap selects it. */
  async selectDay(isoDate: string) {
    await this.byTag(`day_${isoDate}`).click();
  }

  /** Chooses a level from 1 to 5 on Home's mood scale; it saves to the selected day's log. */
  async chooseMood(level: number) {
    await (await this.scrollTo(`daily_log_mood_level_${level}`)).click();
  }

  /** "Registrar día" opens the daily log of the day selected in the week strip (today by default). */
  async openDailyLog() {
    await this.logDayButton.click();
  }
}
