import { $ } from "@wdio/globals";
import { BaseScreen } from "./BaseScreen";

export type LevelScale = "mood" | "energy";

/**
 * "Registrar día": a day's log. Every change is saved as it happens; there is no save button.
 * Options are tagged after their Android string resource ("symptom_cramps" → "log_option_symptom_cramps").
 */
export class DailyLogScreen extends BaseScreen {
  get backButton() {
    return this.byTag("daily_log_back");
  }

  /** The day's title: "Hoy" for today, otherwise the long date. */
  get dateTitle() {
    return this.byTag("daily_log_date");
  }

  get previousDayButton() {
    return this.byTag("daily_log_previous_day");
  }

  get nextDayButton() {
    return this.byTag("daily_log_next_day");
  }

  async waitForOpen() {
    await this.dateTitle.waitForDisplayed();
  }

  /** Taps an option chip, such as "symptom_cramps" (Cólicos); a second tap clears it. */
  async toggleOption(resource: string) {
    await (await this.scrollTo(`log_option_${resource}`)).click();
  }

  async isOptionSelected(resource: string): Promise<boolean> {
    await this.scrollTo(`log_option_${resource}`);
    return this.isChecked(`log_option_${resource}`);
  }

  /** Chooses a level from 1 to 5 on the mood or energy scale. */
  async chooseLevel(scale: LevelScale, level: number) {
    await (await this.scrollTo(levelTag(scale, level))).click();
  }

  async isLevelSelected(scale: LevelScale, level: number): Promise<boolean> {
    await this.scrollTo(levelTag(scale, level));
    return this.isChecked(levelTag(scale, level));
  }

  /**
   * Shows a hidden card through «Modificar categorías», such as "Agua" (hidden by default: the log
   * starts with levels, symptoms, mood, flow and the diary). The editor has no test tags, so it is
   * driven by its accessibility labels.
   */
  async showCategory(name: string) {
    await (await this.scrollToText("Modificar categorías")).click();
    await $('android=new UiSelector().text("Ocultas")').waitForDisplayed();
    await (await this.scrollToDescription(`Agregar ${name} al registro`)).click();
    await $('android=new UiSelector().text("Listo")').click();
  }

  /** Water in liters as Lottie shows it, such as "0 L" or "0,25 L" (each «+» adds 0,25 L). */
  async waterAmount(): Promise<string> {
    // Scrolls to the amount itself: the row's buttons can peek in at the bottom while it is still hidden.
    return (await this.scrollToMatch('new UiSelector().textMatches("^[0-9]+(,[0-9]+)? L$")')).getText();
  }

  async waterAddButton() {
    return this.scrollTo("daily_log_water_add");
  }

  async waterRemoveButton() {
    return this.scrollTo("daily_log_water_remove");
  }

  /** "Diario": the title (up to 60 characters) and the text (up to 2000); both save as you type. */
  async noteTitleField() {
    return this.scrollTo("daily_log_note_title");
  }

  async noteField() {
    return this.scrollTo("daily_log_note");
  }

  /** The «Anticonceptivo» card's switch row; the card only shows once a method is saved. */
  get contraceptionSwitch() {
    return this.byTag("daily_log_contraception");
  }

  /** The day's question of the «Anticonceptivo» card, such as «¿Tomaste la pastilla?». */
  async contraceptionQuestion(): Promise<string> {
    return (await this.scrollTo("daily_log_contraception_question")).getText();
  }

  async isContraceptionDone(): Promise<boolean> {
    await this.scrollTo("daily_log_contraception");
    return this.isChecked("daily_log_contraception");
  }

  async goBack() {
    await this.backButton.click();
  }
}

function levelTag(scale: LevelScale, level: number): string {
  return `daily_log_${scale}_level_${level}`;
}
