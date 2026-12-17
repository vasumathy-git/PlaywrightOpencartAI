import dotenv from "dotenv";
import path from "path";
import { test as base, expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { RegistrationPage } from "../pages/RegistrationPage";
import { LoginPage } from "../pages/LoginPage";
import { MyAccountPage } from "../pages/MyAccountPage";
import { SearchPage } from "../pages/SearchPage";
import { ProductPage } from "../pages/ProductPage";
import { CartPage } from "../pages/CartPage";
import { LogoutPage } from "../pages/LogoutPage";
import { AdminCustomerPage } from "../pages/AdminCustomerPage";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

type PageFixtures = {
  homePage: HomePage;
  registrationPage: RegistrationPage;
  loginPage: LoginPage;
  myAccountPage: MyAccountPage;
  searchPage: SearchPage;
  productPage: ProductPage;
  cartPage: CartPage;
  logoutPage: LogoutPage;
  adminCustomerPage: AdminCustomerPage;
};

export const test = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  registrationPage: async ({ page }, use) => use(new RegistrationPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  myAccountPage: async ({ page }, use) => use(new MyAccountPage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  logoutPage: async ({ page }, use) => use(new LogoutPage(page)),
  adminCustomerPage: async ({ page }, use) => use(new AdminCustomerPage(page)),
});

export { expect };
