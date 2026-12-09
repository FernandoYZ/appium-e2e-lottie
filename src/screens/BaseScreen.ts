import { $ } from "@wdio/globals";
import { byTag } from "../support/selectors";

/** What every screen shares: finding elements by their Lottie test tag. */
export abstract class BaseScreen {
  protected byTag(tag: string) {
    return $(byTag(tag));
  }

  /** Scrolls the screen's list until the tagged element is on screen, then returns it. */
  protected scrollTo(tag: string) {
    return $(
      `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().resourceId("${tag}"))`,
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
