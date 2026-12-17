import { Page, Locator } from "@playwright/test";

export class ProductPage {
  private readonly page: Page;
  private readonly heading: Locator;
  private readonly quantityInput: Locator;
  private readonly addToCartButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { level: 1 });
    this.quantityInput = page.getByRole("textbox", { name: "Qty", exact: true });
    this.addToCartButton = page.getByRole("button", { name: "Add to Cart", exact: true });
  }

  async isDisplayed(productName: string): Promise<boolean> {
    return this.page
      .getByRole("heading", { name: productName, exact: true })
      .isVisible();
  }

  async addToCart(quantity: string): Promise<void> {
    await this.quantityInput.fill(quantity);
    await this.addToCartButton.click();
    await this.page.getByText(/Success: You have added/i).waitFor();
  }

  async getPrice(): Promise<string> {
    return (await this.page.getByRole("heading", { level: 2 }).first().textContent())?.trim() ?? "";
  }
}
