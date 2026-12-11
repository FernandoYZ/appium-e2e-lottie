import { $ } from "@wdio/globals";
import { BaseScreen } from "./BaseScreen";

/**
 * "Historial": the "Ciclo medio" and "Menstruación media" tiles, then one row per cycle.
 * Lottie gives this screen no test tags, so it is driven by texts and accessibility labels.
 */
export class HistoryScreen extends BaseScreen {
  get cycleTileTitle() {
    return $('android=new UiSelector().text("Ciclo medio")');
  }

  async waitForOpen() {
    await this.cycleTileTitle.waitForDisplayed();
  }

  /** What TalkBack reads for the cycle tile, such as "Duración media del ciclo: 28 días". */
  async cycleAverage(): Promise<string> {
    return this.tileDescription("Duración media del ciclo");
  }

  /** What TalkBack reads for the period tile, such as "Duración media de la menstruación: 6 días". */
  async periodAverage(): Promise<string> {
    return this.tileDescription("Duración media de la menstruación");
  }

  /** The ⓘ of the cycle tile, shown when there is no average: it explains why. */
  async openCycleInfo(): Promise<string> {
    await $("~Sobre el ciclo medio").click();
    const text = $('android=new UiSelector().textStartsWith("Duración media del ciclo")');
    await text.waitForDisplayed();
    return text.getText();
  }

  /** A cycle row, found by the start of what TalkBack reads for it ("Ciclo actual: …"). */
  async openCycle(descriptionStart: string) {
    await $(`android=new UiSelector().descriptionStartsWith("${descriptionStart}")`).click();
  }

  /** «Registrar hoy» in the summary a cycle row opens (Lottie's CycleSummaryScreen, also untagged). */
  get summaryLogTodayButton() {
    return $('android=new UiSelector().text("Registrar hoy")');
  }

  private async tileDescription(start: string): Promise<string> {
    const tile = $(`android=new UiSelector().descriptionStartsWith("${start}")`);
    await tile.waitForDisplayed();
    return (await tile.getAttribute("content-desc")) ?? "";
  }
}
