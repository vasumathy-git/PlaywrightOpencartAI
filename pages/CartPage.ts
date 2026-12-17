import { Page, Locator } from "@playwright/test";

export class CartPage {
  private readonly page: Page;
  private readonly cartHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartHeading = page.getByRole("heading", { name: /^Shopping Cart/ });
  }

  async isDisplayed(): Promise<boolean> {
    return this.cartHeading.isVisible();
  }

  async getProductRow(productName: string): Promise<Locator> {
    return this.page
      .locator("table.table-bordered")
      .filter({ hasText: productName })
      .locator("tbody tr")
      .filter({ hasText: productName });
  }

  async getQuantity(productName: string): Promise<string> {
    const row = await this.getProductRow(productName);
    return (await row.locator('input[name^="quantity"]').inputValue()).trim();
  }

  async getUnitPrice(productName: string): Promise<string> {
    const row = await this.getProductRow(productName);
    return this.normalizePrice((await row.locator("td").nth(4).textContent()) ?? "");
  }

  async getTotalPrice(): Promise<string> {
    const totalsTable = this.page.locator("table.table-bordered").last();
    const totalRow = totalsTable.locator("tr").filter({ hasText: "Total:" });
    return this.normalizePrice((await totalRow.locator("td").last().textContent()) ?? "");
  }

  private normalizePrice(price: string): string {
    return price.trim().replace(/,/g, "");
  }
}
