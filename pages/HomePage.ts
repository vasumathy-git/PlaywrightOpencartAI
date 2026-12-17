import { Page, Locator } from "@playwright/test";

export class HomePage {
  private readonly page: Page;
  private readonly myAccountLink: Locator;
  private readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.myAccountLink = page.getByRole("link", { name: /My Account/ }).first();
    this.searchInput = page.getByRole("textbox", { name: "Search", exact: true });
  }

  async open(): Promise<void> {
    const baseUrl = process.env.WEB_APP_URL;
    if (!baseUrl) {
      throw new Error("Missing WEB_APP_URL in .env");
    }
    await this.page.goto(baseUrl);
  }

  async openRegister(): Promise<void> {
    const baseUrl = process.env.WEB_APP_URL;
    if (!baseUrl) {
      throw new Error("Missing WEB_APP_URL in .env");
    }
    await this.page.goto(`${baseUrl}index.php?route=account/register`);
  }

  async openLogin(): Promise<void> {
    const baseUrl = process.env.WEB_APP_URL;
    if (!baseUrl) {
      throw new Error("Missing WEB_APP_URL in .env");
    }
    await this.page.goto(`${baseUrl}index.php?route=account/login`);
  }

  async search(productName: string): Promise<void> {
    await this.searchInput.fill(productName);
    await this.searchInput.press("Enter");
  }

  async openCart(): Promise<void> {
    const baseUrl = process.env.WEB_APP_URL;
    if (!baseUrl) {
      throw new Error("Missing WEB_APP_URL in .env");
    }
    await this.page.goto(`${baseUrl}index.php?route=checkout/cart`);
  }
}
