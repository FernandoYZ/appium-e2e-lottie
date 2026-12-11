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
   * A text of Home's day buttons, scrolled into view: a button title ("Sexo", "Síntomas") or the
   * line under «Menstruación» that says what a tap will do ("Empezó hoy", "Terminó hoy", "Editar").
   */
  buttonText(label: string) {
    return this.scrollToText(label);
  }

  /** «Menstruación»: starts, ends or edits a menstruation on the selected day. */
  async tapMenstruation() {
    await (await this.scrollTo("home_menstruation_button")).click();
  }

  /** A day of the week strip (Monday to Sunday of this week); a tap selects it. */
  async selectDay(isoDate: string) {
    await this.byTag(`day_${isoDate}`).click();
  }

  /** The third day button: «Sexo» by default (or «Síntomas» when sexual content is hidden). */
  get quickLogButton() {
    return this.byTag("home_quick_button");
  }

  /**
   * A line inside the third day button, such as «Anticonceptivo» or its state «Marcar» / «Hecho».
   * The lines have no test tag of their own, so they are found by text inside the tagged button.
   */
  quickLogLine(text: string) {
    return this.quickLogButton.$(`android=new UiSelector().text("${text}")`);
  }

  async openQuickLog() {
    await (await this.scrollTo("home_quick_button")).click();
  }

  /**
   * An option chip of the quick log sheet that «Sexo» or «Síntomas» opens. Those chips have no
   * test tag, so they are found by their label.
   */
  async toggleQuickOption(label: string) {
    await this.quickOptionChip(label).click();
  }

  async isQuickOptionSelected(label: string): Promise<boolean> {
    return (await this.quickOptionChip(label).getAttribute("checked")) === "true";
  }

  /** The chip is the parent of its label's text node. */
  private quickOptionChip(label: string) {
    return $(`//*[@text="${label}"]/..`);
  }

  /** Chooses a level from 1 to 5 on Home's mood scale; it saves to the selected day's log. */
  async chooseMood(level: number) {
    await (await this.scrollTo(`daily_log_mood_level_${level}`)).click();
  }

  /** "Registrar día" opens the daily log of the day selected in the week strip (today by default). */
  async openDailyLog() {
    await (await this.scrollTo("home_log_day_button")).click();
  }
}
