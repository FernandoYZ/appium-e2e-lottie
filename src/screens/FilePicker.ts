import { $, $$, driver } from "@wdio/globals";

/** Android's key code for Enter, which runs the picker's search. */
const ENTER = 66;

/**
 * Android's own file picker (DocumentsUI), which Lottie opens to export and import copies. Its ids
 * are matched without the package, which differs by vendor: `com.google.android.documentsui` on
 * the Galaxy S25, `com.android.documentsui` on AOSP emulators. Texts are not used: they follow the
 * phone's language.
 */
export class FilePicker {
  private byId(id: string) {
    return $(`android=new UiSelector().resourceIdMatches(".*:id/${id}")`);
  }

  /** The file name to save as; the picker fills in the name Lottie suggests. */
  private get saveName() {
    return $('android=new UiSelector().className("android.widget.EditText").resourceIdMatches(".*:id/title")');
  }

  /** Saves where the picker opens (the last folder used), under a name the test chooses. */
  async saveAs(fileName: string) {
    await this.saveName.waitForDisplayed();
    await this.saveName.setValue(fileName);
    await this.byId("button1").click();
  }

  /**
   * Opens a file by searching its name. The picker starts on «Recientes», which shows the phone
   * owner's own files; searching right away keeps them off the screen (and off failure screenshots).
   */
  async open(fileName: string) {
    await this.byId("option_menu_search").waitForDisplayed();
    await this.byId("option_menu_search").click();
    await this.byId("search_src_text").setValue(fileName);
    await driver.pressKeyCode(ENTER);
    // A file saved through the picker can be listed twice, once per storage that indexes it.
    const file = $$(`android=new UiSelector().resourceIdMatches(".*:id/title").text("${fileName}")`)[0];
    await file.waitForDisplayed();
    await file.click();
  }
}
