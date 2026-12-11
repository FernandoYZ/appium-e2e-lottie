import { BaseScreen } from "./BaseScreen";

/** "Historial": the "Ciclo medio" and "Menstruación media" tiles, then one row per cycle. */
export class HistoryScreen extends BaseScreen {
  async waitForOpen() {
    await this.byTag("history_list").waitForDisplayed();
  }

  /** What TalkBack reads for the cycle tile, such as "Duración media del ciclo: 28 días". */
  async cycleAverage(): Promise<string> {
    return this.description("history_tile_cycle");
  }

  /** What TalkBack reads for the period tile, such as "Duración media de la menstruación: 6 días". */
  async periodAverage(): Promise<string> {
    return this.description("history_tile_period");
  }

  /** The ⓘ of the cycle tile, shown when there is no average: it explains why. */
  async openCycleInfo(): Promise<string> {
    await this.byTag("history_tile_cycle_info").click();
    const text = this.byTag("history_tile_cycle_info_text");
    await text.waitForDisplayed();
    return text.getText();
  }

  /** The row of the cycle that starts on an ISO date; it opens that cycle's summary. */
  async openCycle(start: string) {
    await (await this.scrollTo(`history_cycle_${start}`)).click();
  }

  /** «Registrar hoy» in the summary of the current cycle while it has no logged day. */
  get summaryLogTodayButton() {
    return this.byTag("summary_log_today");
  }

  private async description(tag: string): Promise<string> {
    const tile = this.byTag(tag);
    await tile.waitForDisplayed();
    return (await tile.getAttribute("content-desc")) ?? "";
  }
}
