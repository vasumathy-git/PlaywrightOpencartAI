import { Page, Locator } from "@playwright/test";

export class LoginPage {
  private readonly page: Page;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly warningAlert: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByRole("textbox", { name: "E-Mail Address", exact: true });
    this.passwordInput = page.getByRole("textbox", { name: "Password", exact: true });
    this.loginButton = page.getByRole("button", { name: "Login", exact: true });
    this.warningAlert = page.locator(".alert-danger");
  }

  async isDisplayed(): Promise<boolean> {
    return this.emailInput.isVisible();
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email.trim());
    await this.passwordInput.fill(password.trim());
    await this.loginButton.click();
  }

  async getWarningText(): Promise<string> {
    return (await this.warningAlert.textContent())?.trim() ?? "";
  }

  async isAuthenticated(): Promise<boolean> {
    return this.page.locator("#content")
      .getByRole("heading", { name: "My Account", exact: true })
      .isVisible();
  }
}
