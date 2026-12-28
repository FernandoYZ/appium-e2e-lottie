import { $, $$, browser, driver } from "@wdio/globals";
import type { ChainablePromiseElement } from "webdriverio";
import { byTag } from "../support/selectors";

/** Swipes allowed in each direction before giving up on finding an element. */
const MAX_SWIPES = 12;

/** Kept clear at the bottom of the screen, in dp, for the floating tab bar and the system bar. */
const TAB_BAR_CLEARANCE_DP = 133;

/** Kept clear at the top, in dp: a swipe down that starts on the status bar opens the notification shade. */
const STATUS_BAR_CLEARANCE_DP = 48;

/** Android's baseline density, where 1 dp is 1 pixel. */
const BASELINE_DPI = 160;

/** What every screen shares: finding elements by their Lottie test tag. */
export abstract class BaseScreen {
  protected byTag(tag: string) {
    return $(byTag(tag));
  }

  /**
   * Scrolls the screen's list until the tagged element is on screen, then returns it.
   * UiScrollable is not used: with Compose lazy lists it stops after the first swipe (it does
   * not see the list move) and it never searches above the viewport. Instead the list is swiped
   * up to its top and then down, checking for the element after every swipe.
   */
  protected scrollTo(tag: string) {
    return this.scrollToMatch(`new UiSelector().resourceId("${tag}")`);
  }

  /** Like {@link scrollTo}, for elements Lottie gives no test tag: found by their exact text. */
  protected scrollToText(text: string) {
    return this.scrollToMatch(`new UiSelector().text("${text}")`);
  }

  /** Like {@link scrollTo}, for untagged elements found by their accessibility description. */
  protected scrollToDescription(description: string) {
    return this.scrollToMatch(`new UiSelector().description("${description}")`);
  }

  /** `target` is a UiSelector expression, such as `new UiSelector().resourceId("day_2026-12-05")`. */
  protected async scrollToMatch(target: string) {
    const find = () => $(`android=${target}`);
    if (await find().isDisplayed()) return find();
    // Calendario loads earlier months for ever, so going up may stop far above the start: the way
    // down gets as many swipes more, or it would only come back to where it began.
    let swipesUp = 0;
    for (const direction of ["up", "down"] as const) {
      const limit = direction === "up" ? MAX_SWIPES : swipesUp + MAX_SWIPES;
      let previousScreen = "";
      for (let swipe = 0; swipe < limit; swipe++) {
        if (!(await this.swipeList(direction))) break;
        if (direction === "up") swipesUp++;
        if (await find().isDisplayed()) return find();
        // Compose does not report reliably whether a list can scroll further, so the list is
        // considered at its end when a swipe leaves the screen unchanged.
        const screen = await driver.getPageSource();
        if (screen === previousScreen) break;
        previousScreen = screen;
      }
    }
    return find();
  }

  /**
   * Swipes the screen's vertical list by most of its height; false when there is no list.
   * The lists run behind Lottie's floating tab bar, so the gesture keeps to the area above it:
   * a swipe that starts on the bar does not scroll the list.
   */
  private async swipeList(direction: "up" | "down"): Promise<boolean> {
    // A page can hold a smaller scrollable, such as the month pager of «Configuración inicial»: the page is the tallest.
    const lists = await $$("android=new UiSelector().scrollable(true)").getElements();
    const rects = await Promise.all([...lists].map((list) => driver.getElementRect(list.elementId)));
    if (rects.length === 0) return false;
    const { x, y, width, height } = rects.reduce((tallest, rect) => (rect.height > tallest.height ? rect : tallest));
    const { height: screenHeight } = await driver.getWindowSize();
    const scale = Number(await driver.getDisplayDensity()) / BASELINE_DPI;
    const top = Math.max(y, Math.round(STATUS_BAR_CLEARANCE_DP * scale));
    const bottom = Math.min(y + height, screenHeight - Math.round(TAB_BAR_CLEARANCE_DP * scale));
    await driver.execute("mobile: scrollGesture", {
      left: x, top, width, height: Math.max(bottom - top, 1), direction, percent: 0.6,
    });
    return true;
  }

  /**
   * Waits until a screen left behind is gone. During the change both screens are in the tree for a
   * moment, and Inicio and Calendario give their days the same tags (`day_2026-12-26`).
   */
  protected async waitUntilGone(tag: string) {
    await this.byTag(tag).waitForExist({ reverse: true });
  }

  /** Waits until an element is on screen and its position holds still, i.e. no animation moves it. */
  protected async waitUntilStill(element: ChainablePromiseElement) {
    await element.waitForDisplayed();
    let previous = "";
    await browser.waitUntil(
      async () => {
        const { x, y } = await element.getLocation();
        const current = `${x},${y}`;
        const still = current === previous;
        previous = current;
        return still;
      },
      { interval: 250, timeoutMsg: "the element kept moving" },
    );
  }

  /**
   * Compose reports a selected chip or level as checked (Role.Checkbox / RadioButton),
   * so "selected" in Lottie is the "checked" attribute in UiAutomator.
   */
  protected async isChecked(tag: string): Promise<boolean> {
    return (await this.byTag(tag).getAttribute("checked")) === "true";
  }
}
