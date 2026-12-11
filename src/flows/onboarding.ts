import { HomeScreen } from "../screens/HomeScreen";
import { SetupScreen } from "../screens/SetupScreen";
import { WelcomeScreen } from "../screens/WelcomeScreen";
import { deviceToday } from "../support/app";

/**
 * Arrange step for tests that start at Home: from the welcome screen, marks one menstruation
 * starting on each given day (in the past or today, oldest first; Lottie fills 6 days) and saves.
 */
export async function completeOnboarding(firstDay: string, ...laterDays: string[]): Promise<void> {
  const welcome = new WelcomeScreen();
  const setup = new SetupScreen();
  const home = new HomeScreen();

  await welcome.waitForOpen();
  await welcome.start();
  await setup.waitForOpen();
  let shownMonth = (await deviceToday()).slice(0, 7);
  for (const day of [firstDay, ...laterDays]) {
    shownMonth = await setup.showMonthOf(day, shownMonth);
    await setup.markDay(day);
  }
  await setup.save();
  await home.waitForOpen();
}
