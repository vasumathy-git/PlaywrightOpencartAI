import { Page, Locator } from "@playwright/test";

export class LogoutPage {
  private readonly page: Page;
  private readonly heading: Locator;
  private readonly continueLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator("#content").getByRole("heading", { name: "Account Logout", exact: true });
    this.continueLink = page.getByRole("link", { name: "Continue", exact: true });
  }

  async isDisplayed(): Promise<boolean> {
    return this.heading.isVisible();
  }

  async continue(): Promise<void> {
    await this.continueLink.click();
  }
}
