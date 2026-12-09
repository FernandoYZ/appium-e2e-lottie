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

  async waitForOpen() {
    await this.ring.waitForDisplayed();
  }

  /** "Registrar día" opens the daily log of the day selected in the week strip (today by default). */
  async openDailyLog() {
    await this.logDayButton.click();
  }
}
