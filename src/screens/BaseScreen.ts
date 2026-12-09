import { $, browser, driver } from "@wdio/globals";
import type { ChainablePromiseElement } from "webdriverio";
import { byTag } from "../support/selectors";

const MAX_SWIPES_TO_TOP = 10;

function scrollIntoView(tag: string): string {
  return `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().resourceId("${tag}"))`;
}

/** What every screen shares: finding elements by their Lottie test tag. */
export abstract class BaseScreen {
  protected byTag(tag: string) {
    return $(byTag(tag));
  }

  /**
   * Scrolls the screen's list until the tagged element is on screen, then returns it.
   * UiScrollable does not find an element that sits above the viewport (on small screens a
   * previous scroll can leave it there), so when the first search fails the list is scrolled
   * back to the top and searched again.
   */
  protected async scrollTo(tag: string) {
    const target = $(scrollIntoView(tag));
    if (await target.isExisting()) return target;
    await this.scrollListToTop();
    return $(scrollIntoView(tag));
  }

  private async scrollListToTop() {
    const list = $("android=new UiSelector().scrollable(true)");
    if (!(await list.isExisting())) return;
    const elementId = await list.elementId;
    for (let swipe = 0; swipe < MAX_SWIPES_TO_TOP; swipe++) {
      const canScrollMore = await driver.execute("mobile: scrollGesture", {
        elementId,
        direction: "up",
        percent: 1.0,
      });
      if (!canScrollMore) return;
    }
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
