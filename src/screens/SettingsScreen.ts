import { browser } from "@wdio/globals";
import { BaseScreen } from "./BaseScreen";

/** "Ajustes": reminders, cycle, privacy, backup and erasing the data. */
export class SettingsScreen extends BaseScreen {
  async waitForOpen() {
    await this.byTag("settings_screen").waitForDisplayed();
  }

  /** «Borrar todos los datos» opens a confirmation dialog with «Borrar» and «Cancelar». */
  async askToEraseAllData() {
    await (await this.scrollTo("settings_erase")).click();
    await this.byTag("erase_dialog_body").waitForDisplayed();
  }

  async confirmErase() {
    await this.tapDialogButton("erase_dialog_confirm");
  }

  async cancelErase() {
    await this.tapDialogButton("erase_dialog_cancel");
  }

  /** «Ocultar contenido sexual»: Home's «Sexo» becomes «Síntomas» (when no contraceptive is set). */
  async toggleHideSexualContent() {
    await (await this.scrollTo("settings_hide_sexual")).click();
  }

  /** «Avisar de versiones nuevas»: the monthly check, on by default. */
  async toggleUpdateCheck() {
    await (await this.scrollTo("settings_update_check")).click();
  }

  async isUpdateCheckOn(): Promise<boolean> {
    await this.scrollTo("settings_update_check");
    return this.isChecked("settings_update_check");
  }

  /** The «Anticonceptivo» row of «Recordatorios»: opens «Método anticonceptivo». */
  async openContraception() {
    await (await this.scrollTo("settings_contraception")).click();
  }

  /** The row's second line: «Añadir», or the method and its data, such as «Implante · 5 años · 09:00». */
  async contraceptionSummary(): Promise<string> {
    return (await this.scrollTo("settings_contraception_summary")).getText();
  }

  /** «Duración de la menstruación»: its row opens the field in a dialog. */
  async periodLengthField() {
    await (await this.scrollTo("settings_period_row")).click();
    await this.byTag("settings_period_length").waitForDisplayed();
    return this.byTag("settings_period_length");
  }

  /** The line under «Duración de la menstruación»: its error, if any, then the value in use. */
  get periodLengthHelp() {
    return this.byTag("settings_period_length_support");
  }

  /** «Guardar» of the cycle length dialog. */
  cycleSaveButton() {
    return this.byTag("settings_cycle_save");
  }

  /** «Exportar copia» first asks for a password (at least 8 characters, typed twice). */
  async openExport() {
    await (await this.scrollTo("settings_export")).click();
    await this.exportPassword.waitForDisplayed();
  }

  get exportPassword() {
    return this.byTag("export_password");
  }

  get exportPasswordRepeat() {
    return this.byTag("export_password_repeat");
  }

  /** The export dialog's error: too short, or the two passwords differ. */
  get exportPasswordError() {
    return this.byTag("export_password_error");
  }

  async continueExport() {
    await this.tapDialogButton("export_dialog_continue");
  }

  /** «Exportar copia» with a valid password: its dialog closes and the system picker opens to save the file. */
  async startExport(password: string) {
    await this.openExport();
    await this.exportPassword.setValue(password);
    await this.exportPasswordRepeat.setValue(password);
    await this.continueExport();
  }

  /** «Importar copia» first opens the system picker; the password dialog comes after a file is chosen. */
  async startImport() {
    await (await this.scrollTo("settings_import")).click();
  }

  get importPassword() {
    return this.byTag("import_password");
  }

  /** «La contraseña no es correcta o el archivo no es una copia de Lottie.», inside the import dialog. */
  get importError() {
    return this.byTag("import_wrong_password");
  }

  /** «Importar» of the import dialog: replaces every current datum with the copy's. */
  async confirmImport() {
    await this.tapDialogButton("import_dialog_confirm");
  }

  /**
   * The backup card's result line: «Copia exportada.», «Copia importada.» or the file error. It shows
   * up under «Importar copia», which is often the last row on screen, so the list is scrolled to it.
   */
  async backupMessage(): Promise<string> {
    let text = "";
    await browser.waitUntil(
      async () => {
        const message = await this.scrollTo("settings_backup_message");
        if (!(await message.isDisplayed())) return false;
        text = await message.getText();
        return true;
      },
      // One pass over the whole list takes longer than the default wait on a small, slow screen.
      { timeout: 60_000, timeoutMsg: "the backup card shows no result" },
    );
    return text;
  }

  /**
   * Taps a dialog button once the dialog has finished its entrance animation: a tap while it
   * still scales in can land outside it, which just closes it.
   */
  private async tapDialogButton(tag: string) {
    const button = this.byTag(tag);
    await this.waitUntilStill(button);
    await button.click();
  }
}
