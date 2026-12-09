import { BaseScreen } from "./BaseScreen";

/** First screen after a fresh install. */
export class WelcomeScreen extends BaseScreen {
  get startButton() {
    return this.byTag("welcome_start_button");
  }

  async waitForOpen() {
    await this.startButton.waitForDisplayed();
  }

  async start() {
    await this.startButton.click();
  }
}
