import { Page, Locator } from "@playwright/test";

export class MyAccountPage {
  private readonly page: Page;
  private readonly heading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator("#content").getByRole("heading", { name: "My Account", exact: true });
  }

  async isDisplayed(): Promise<boolean> {
    return this.heading.isVisible();
  }

  async logout(): Promise<void> {
    await this.page.getByRole("link", { name: "Logout", exact: true }).first().click();
  }
}
