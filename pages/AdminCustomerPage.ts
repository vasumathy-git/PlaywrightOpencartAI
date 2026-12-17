import { expect, Locator, Page } from "@playwright/test";

export interface AdminCustomerData {
  firstName: string;
  lastName: string;
  email: string;
}

export class AdminCustomerPage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async login(username: string, password: string): Promise<void> {
    await this.page.goto("https://awesomeqa.com/ui/");
    await this.page.getByPlaceholder("Username").fill(username);
    await this.page.getByPlaceholder("Password").fill(password);
    await this.page.getByRole("button", { name: "Login", exact: true }).click();
  }

  async openAndSearch(email: string): Promise<Locator> {
    await this.page.goto(
      "https://awesomeqa.com/ui/",
    );
    await this.page.locator('input[name="filter_email"]').fill(email);
    await this.page.locator("#button-filter").click();
    return this.page.locator("table.table tbody tr").filter({ hasText: email });
  }

  async verifyCustomer(row: Locator, data: AdminCustomerData): Promise<void> {
    await expect(row, "Customer row should exist in Admin customer list").toBeVisible();
    await expect(row, "Customer email should match generated email").toContainText(data.email);
    await expect(row, "Customer name should match generated name")
      .toContainText(`${data.firstName} ${data.lastName}`);

    const status = row.locator("td").last();
    await expect(status, "Customer status should be Enabled").toHaveText("Enabled");

    await row.getByRole("link").last().click();
    await expect(
      this.page.locator('input[name="firstname"]'),
      "Admin first name should match generated first name",
    ).toHaveValue(data.firstName);
    await expect(
      this.page.locator('input[name="lastname"]'),
      "Admin last name should match generated last name",
    ).toHaveValue(data.lastName);
    await expect(
      this.page.locator('input[name="email"]'),
      "Admin email should match generated email",
    ).toHaveValue(data.email);
  }
}
