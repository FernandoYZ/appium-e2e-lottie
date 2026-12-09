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

  async goBack() {
    await this.backButton.click();
  }
}

function levelTag(scale: LevelScale, level: number): string {
  return `daily_log_${scale}_level_${level}`;
}
