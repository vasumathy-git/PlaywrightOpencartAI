import dotenv from "dotenv";
import { test, expect } from "../../fixtures/pageFixtures";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { executeQuery } from "../../utils/dbClient";

dotenv.config();

interface CustomerRow {
  firstname: string;
  lastname: string;
  email: string;
  status: number;
  date_added: Date | string;
}

test.describe("OpenCart Customer Database Test", () => {
  test("Registered customer matches Admin and oc_customer @master @sanity @db", async ({
    homePage,
    registrationPage,
    adminCustomerPage,
  }) => {
    const customer = {
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email: `opencart_db_${Date.now()}@example.com`,
      telephone: "1234567890",
      password: RandomDataUtil.getPassword(12),
    };

    await test.step("Register customer through frontend", async () => {
      await homePage.open();
      await homePage.openRegister();
      expect(await registrationPage.isDisplayed(), "Registration page should be displayed").toBeTruthy();

      await registrationPage.register(customer);
      expect(
        await registrationPage.isSuccessDisplayed(),
        "Account-created confirmation should be displayed",
      ).toBeTruthy();
    });

    await test.step("Verify customer in Admin Portal", async () => {
      const username = process.env.ADMIN_USERNAME;
      const password = process.env.ADMIN_PASSWORD;
      expect(username, "ADMIN_USERNAME must be configured").toBeTruthy();
      expect(password, "ADMIN_PASSWORD must be configured").toBeTruthy();

      await adminCustomerPage.login(username!, password!);
      const row = await adminCustomerPage.openAndSearch(customer.email);
      await adminCustomerPage.verifyCustomer(row, customer);
    });

    await test.step("Verify exactly one customer in MySQL", async () => {
      const getMatchingCustomers = async () => {
        const [result] = await executeQuery(
          `SELECT firstname, lastname, email, status, date_added
           FROM oc_customer
           WHERE email = ?`,
          [customer.email],
        );
        return result as CustomerRow[];
      };

      await expect
        .poll(async () => (await getMatchingCustomers()).length, {
          message: "Customer should be available in MySQL",
          timeout: 10_000,
        })
        .toBe(1);

      const rows = await getMatchingCustomers();
      const dbCustomer = rows[0];
      expect(dbCustomer.firstname, "Database first name should match registration").toBe(customer.firstName);
      expect(dbCustomer.lastname, "Database last name should match registration").toBe(customer.lastName);
      expect(dbCustomer.email, "Database email should match registration").toBe(customer.email);
      expect(Number(dbCustomer.status), "Database customer status should be Enabled").toBe(1);
      expect(dbCustomer.date_added, "Database date_added should exist").toBeTruthy();
    });
  });
});
