import { LocatorInfo } from "@interfaces/locator.info.interface";
import { expect, Page, test, TestInfo } from "@playwright/test";
import { PlaywrightActionFactory } from "@utilities/playwright.actions.utils";

export class PlaywrightVerificationFactory {
  private readonly page: Page;
  private readonly testInfo: TestInfo;
  private readonly playwrightActionsFactory: PlaywrightActionFactory;

  /**
   * @param page
   * @param testInfo
   */
  public constructor(page: Page, testInfo: TestInfo) {
    this.page = page;
    this.testInfo = testInfo;
    this.playwrightActionsFactory = new PlaywrightActionFactory(page, testInfo);
  }

  public maskValue(value: string): string {
    return "*".repeat(value.length); // Masks the value with asterisks
  }

  public async expectElementExist(locatorInfo: LocatorInfo): Promise<void> {
    await test.step(`🧪 Verifying if "${locatorInfo.description}" exists`, async (): Promise<void> => {
      const isVisible = await locatorInfo.locator.isVisible();
      if (isVisible) {
        await this.playwrightActionsFactory.embedFullPageScreenshot(
          `✅ "${locatorInfo.description}" exists and is visible - Screenshot`
        );
        await this.testInfo.attach(`✅ "${locatorInfo.description}" exists and is visible`, {
          body: `✅ "${locatorInfo.description}" exists and is visible`,
          contentType: "text/plain",
        });
      } else {
        await this.playwrightActionsFactory.embedFullPageScreenshot(
          `💥 "${locatorInfo.description}" does NOT exist or is not visible - Screenshot`
        );
        await this.testInfo.attach(`💥 "${locatorInfo.description}" does NOT exist or is not visible`, {
          body: `💥 "${locatorInfo.description}" does NOT exist or is not visible`,
          contentType: "text/plain",
        });
      }
      await expect(locatorInfo.locator).toBeVisible();
    });
  }
  

  public async waitForSelector(locatorInfo: LocatorInfo, timeout = 30000): Promise<void> {
    await test.step(`⏳ Waiting for "${locatorInfo.description}" to be visible`, async (): Promise<void> => {
      await locatorInfo.locator.waitFor({ state: "attached", timeout });
      await this.testInfo.attach(`⏳ "${locatorInfo.description}" is visible`, {
        body: `⏳ "${locatorInfo.description}" is visible`,
        contentType: "text/plain",
      });
    });
  }

  public async getText(locatorInfo: LocatorInfo): Promise<null | string> {
    const elementTextContent = await test.step(`🐾 "${locatorInfo.description}" text is obtained`, async (): Promise<
      null | string
    > => {
      return locatorInfo.locator.textContent();
    });
    return elementTextContent;
  }

  public async verifyText(locatorInfo: LocatorInfo, strExpectedText: string, mask = false): Promise<void> {
    const displayedText = mask ? this.maskValue(strExpectedText) : strExpectedText;

    await test.step(`🧪 Verifying if "${locatorInfo.description}" text is displayed`, async (): Promise<void> => {
      const actualText: null | string = await this.getText(locatorInfo);

      if (actualText?.includes(strExpectedText)) {
        await this.playwrightActionsFactory.embedFullPageScreenshot(
          `✅ "${locatorInfo.description}" text is displayed as Expected = "${displayedText}" ;
           Actual = "${actualText}" - Screenshot`
        );
        await this.testInfo.attach(
          `✅ "${locatorInfo.description}" text is displayed as Expected = "${displayedText}" ;
           Actual = "${actualText}"`,
          {
            body: `✅ "${locatorInfo.description}" text is displayed as expected = "${displayedText}" ;
             actual = "${actualText}"`,
            contentType: "text/plain",
          }
        );
      } else {
        await this.playwrightActionsFactory.embedFullPageScreenshot(
          `💥 "${locatorInfo.description}" text is NOT displayed as Expected = "${displayedText}" ;
           Actual = "${actualText}" - Screenshot`
        );
        await this.testInfo.attach(
          `💥 "${locatorInfo.description}" text is NOT displayed as Expected = "${displayedText}" ;
           Actual = "${actualText}"`,
          {
            body: `💥 "${locatorInfo.description}" text is NOT displayed as expected = "${displayedText}" ;
             actual = "${actualText}"`,
            contentType: "text/plain",
          }
        );
      }

      await expect.soft(locatorInfo.locator).toContainText(strExpectedText);
    });
  }
}
