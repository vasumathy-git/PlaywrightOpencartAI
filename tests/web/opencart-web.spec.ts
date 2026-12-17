/**
 * Test Case: OpenCart web flows
 *
 * Tags: @master @sanity @regression @web
 */

import { test, expect } from "../../fixtures/pageFixtures";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { Helper } from "../../utils/helper";

test("User registration flow @master @sanity @regression @web", async ({ homePage, registrationPage }) => {
  await test.step("1) Open registration page", async () => {
    await homePage.open();
    await homePage.openRegister();
    expect(await registrationPage.isDisplayed()).toBeTruthy();
  });

  await test.step("2) Register a unique customer", async () => {
    const password = RandomDataUtil.getPassword(12);
    await registrationPage.register({
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email: `opencart_${Date.now()}@example.com`,
      telephone: "1234567890",
      password,
    });
  });

  await test.step("3) Verify registration success", async () => {
    expect(await registrationPage.isSuccessDisplayed()).toBeTruthy();
  });
});

test("Valid login flow @master @sanity @regression @web", async ({ homePage, loginPage, myAccountPage }) => {
  const { email, password } = Helper.getLoginDetails();

  await test.step("1) Open login page", async () => {
    await homePage.open();
    await homePage.openLogin();
    expect(await loginPage.isDisplayed()).toBeTruthy();
  });

  await test.step("2) Login with valid credentials", async () => {
    await loginPage.login(email, password);
  });

  await test.step("3) Verify authenticated account", async () => {
    expect(await myAccountPage.isDisplayed()).toBeTruthy();
  });
});

test("Invalid login flow @master @sanity @regression @web", async ({ homePage, loginPage }) => {
  await test.step("1) Open login page", async () => {
    await homePage.open();
    await homePage.openLogin();
  });

  await test.step("2) Submit invalid credentials", async () => {
    await loginPage.login(`invalid_${Date.now()}@example.com`, "DefinitelyInvalid123!");
  });

  await test.step("3) Verify login failure", async () => {
    expect(await loginPage.getWarningText()).toContain("Warning:");
  });
});

test("Logout flow @master @sanity @regression @web", async ({
  homePage,
  loginPage,
  myAccountPage,
  logoutPage,
}) => {
  const { email, password } = Helper.getLoginDetails();

  await test.step("1) Login", async () => {
    await homePage.open();
    await homePage.openLogin();
    await loginPage.login(email, password);
    expect(await myAccountPage.isDisplayed()).toBeTruthy();
  });

  await test.step("2) Logout", async () => {
    await myAccountPage.logout();
  });

  await test.step("3) Verify logout page", async () => {
    expect(await logoutPage.isDisplayed()).toBeTruthy();
    await logoutPage.continue();
  });
});

test("Product search flow @master @sanity @regression @web", async ({ homePage, searchPage }) => {
  const { productName } = Helper.getProductDetails();

  await test.step("1) Search for product", async () => {
    await homePage.open();
    await homePage.search(productName);
  });

  await test.step("2) Verify search result", async () => {
    expect(await searchPage.isDisplayed()).toBeTruthy();
    expect(await searchPage.hasProduct(productName)).toBeTruthy();
  });
});

test("Add product to cart @master @sanity @regression @web", async ({ homePage, searchPage, productPage, cartPage }) => {
  const { productName, productQuantity } = Helper.getProductDetails();

  await test.step("1) Open product", async () => {
    await homePage.open();
    await homePage.search(productName);
    await searchPage.openProduct(productName);
    expect(await productPage.isDisplayed(productName)).toBeTruthy();
  });

  await test.step("2) Add product to cart", async () => {
    await productPage.addToCart(productQuantity);
  });

  await test.step("3) Verify cart", async () => {
    await homePage.openCart();
    expect(await cartPage.isDisplayed()).toBeTruthy();
    expect(await cartPage.getQuantity(productName)).toBe(productQuantity);
  });
});

test("End-to-end shopping flow @master @sanity @regression @end-to-end @web", async ({
  homePage,
  registrationPage,
  loginPage,
  myAccountPage,
  searchPage,
  productPage,
  cartPage,
}) => {
  const { productName, productQuantity, totalPrice } = Helper.getProductDetails();
  const password = RandomDataUtil.getPassword(12);
  const email = `opencart_e2e_${Date.now()}@example.com`;

  await test.step("1) Register customer", async () => {
    await homePage.open();
    await homePage.openRegister();
    await registrationPage.register({
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email,
      telephone: "1234567890",
      password,
    });
    expect(await registrationPage.isSuccessDisplayed()).toBeTruthy();
  });

  await test.step("2) Logout and login again", async () => {
    await myAccountPage.logout();
    await homePage.openLogin();
    await loginPage.login(email, password);
    expect(await myAccountPage.isDisplayed()).toBeTruthy();
  });

  await test.step("3) Search and add product", async () => {
    await homePage.search(productName);
    await searchPage.openProduct(productName);
    expect(await productPage.isDisplayed(productName)).toBeTruthy();
    await productPage.addToCart(productQuantity);
  });

  await test.step("4) Verify cart price and quantity", async () => {
    await homePage.openCart();
    expect(await cartPage.isDisplayed()).toBeTruthy();
    expect(await cartPage.getQuantity(productName)).toBe(productQuantity);
    expect(await cartPage.getUnitPrice(productName)).toBe(totalPrice);
    expect(await cartPage.getTotalPrice()).toBe(totalPrice);
  });
});
 