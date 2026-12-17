import { Page, Locator } from "@playwright/test";

export class SearchPage {
  private readonly page: Page;
  private readonly heading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: /^Search - / });
  }

  async isDisplayed(): Promise<boolean> {
    return this.heading.isVisible();
  }

  async hasProduct(productName: string): Promise<boolean> {
    return this.page
      .getByRole("link", { name: productName, exact: true })
      .count()
      .then((count) => count > 0);
  }

  async openProduct(productName: string): Promise<void> {
    await this.page.getByRole("link", { name: productName, exact: true }).first().click();
  }
}
