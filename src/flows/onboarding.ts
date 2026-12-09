import { HomeScreen } from "../screens/HomeScreen";
import { SetupScreen } from "../screens/SetupScreen";
import { WelcomeScreen } from "../screens/WelcomeScreen";
import { deviceToday } from "../support/app";

/**
 * Arrange step for tests that start at Home: from the welcome screen, marks one menstruation
 * starting on `firstDay` (a day of the current or the previous month, not in the future) and saves.
 */
export async function completeOnboarding(firstDay: string): Promise<void> {
  const welcome = new WelcomeScreen();
  const setup = new SetupScreen();
  const home = new HomeScreen();

  await welcome.waitForOpen();
  await welcome.start();
  await setup.waitForOpen();
  if (firstDay.slice(0, 7) < (await deviceToday()).slice(0, 7)) {
    await setup.previousMonthButton.click();
  }
  await setup.markDay(firstDay);
  await setup.save();
  await home.waitForOpen();
}
