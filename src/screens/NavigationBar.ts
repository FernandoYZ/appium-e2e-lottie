import { BaseScreen } from "./BaseScreen";

export type Tab = "home" | "calendar" | "history" | "settings";

/** The bottom bar: Inicio, Calendario, Historial and Ajustes. */
export class NavigationBar extends BaseScreen {
  tab(name: Tab) {
    return this.byTag(`nav_tab_${name}`);
  }

  async goTo(name: Tab) {
    await this.tab(name).click();
  }
}
