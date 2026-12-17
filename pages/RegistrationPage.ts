import { Page, Locator } from "@playwright/test";

export interface RegistrationData {
  firstName: string;
  lastName: string;
  email: string;
  telephone: string;
  password: string;
}

export class RegistrationPage {
  private readonly page: Page;
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;
  private readonly telephoneInput: Locator;
  private readonly passwordInput: Locator;
  private readonly passwordConfirmInput: Locator;
  private readonly privacyCheckbox: Locator;
  private readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstNameInput = page.getByPlaceholder("First Name");
    this.lastNameInput = page.getByPlaceholder("Last Name");
    this.emailInput = page.getByPlaceholder("E-Mail");
    this.telephoneInput = page.getByPlaceholder("Telephone");
    this.passwordInput = page.getByPlaceholder("Password", { exact: true });
    this.passwordConfirmInput = page.getByPlaceholder("Password Confirm");
    this.privacyCheckbox = page.getByRole("checkbox").first();
    this.continueButton = page.getByRole("button", { name: "Continue", exact: true });
  }

  async isDisplayed(): Promise<boolean> {
    return this.page.getByRole("heading", { name: "Register Account", exact: true }).isVisible();
  }

  async register(data: RegistrationData): Promise<void> {
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    await this.emailInput.fill(data.email);
    await this.telephoneInput.fill(data.telephone);
    await this.passwordInput.fill(data.password);
    await this.passwordConfirmInput.fill(data.password);
    await this.privacyCheckbox.check();
    await this.continueButton.click();
  }

  async isSuccessDisplayed(): Promise<boolean> {
    return this.page
      .getByRole("heading", { name: "Your Account Has Been Created!", exact: true })
      .isVisible();
  }
}
