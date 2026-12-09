import { $ } from "@wdio/globals";
import { BaseScreen } from "./BaseScreen";

/**
 * "Ajustes": reminders, cycle, privacy, backup and erasing the data. Lottie gives this screen no
 * test tags, so it is driven by texts and accessibility labels.
 */
export class SettingsScreen extends BaseScreen {
  async waitForOpen() {
    await $('android=new UiSelector().text("Ciclo")').waitForDisplayed();
  }

  /** «Borrar todos los datos» opens a confirmation dialog with «Borrar» and «Cancelar». */
  async askToEraseAllData() {
    await (await this.scrollToText("Borrar todos los datos")).click();
    await $('android=new UiSelector().textStartsWith("Se borrarán tus menstruaciones")').waitForDisplayed();
  }

  /**
   * Taps a dialog button once the dialog has finished its entrance animation: a tap while it
   * still scales in can land outside it, which just closes it.
   */
  async confirmDialog(button: "Borrar" | "Cancelar" | "Continuar") {
    const target = $(`android=new UiSelector().text("${button}")`);
    await this.waitUntilStill(target);
    await target.click();
  }

  /** «Ocultar contenido sexual»: Home's «Sexo» becomes «Síntomas» (when no contraceptive is set). */
  async toggleHideSexualContent() {
    await (await this.scrollToText("Ocultar contenido sexual")).click();
  }

  /** The text field under a label, such as «Duración de la menstruación» or «Contraseña». */
  async field(label: string) {
    await this.scrollToText(label);
    return $(`//android.widget.EditText[.//*[@text="${label}"]]`);
  }

  /** A button found by its label, scrolled into view; Compose puts the label in a child of the clickable node. */
  async button(label: string) {
    await this.scrollToText(label);
    return $(`//*[@text="${label}"]/..`);
  }

  /** A message by its start: a field's error shares its text node with the field's help line. */
  message(text: string) {
    return $(`android=new UiSelector().textStartsWith("${text}")`);
  }

  /** «Exportar copia» first asks for a password (at least 8 characters, typed twice). */
  async openExport() {
    await (await this.scrollToText("Exportar copia")).click();
  }
}
