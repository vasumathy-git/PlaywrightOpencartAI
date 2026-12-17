import path from "path";
import fs from "fs";
import { test, expect } from "../../fixtures/pageFixtures";

type LoginDataRow = {
  testName: string;
  email: string;
  password: string;
  expected: "success" | "failure";
};

const dataPath = path.resolve(process.cwd(), "testdata/opencart_logindata.json");
const loginRows: LoginDataRow[] = JSON.parse(fs.readFileSync(dataPath, "utf8"));

for (const [index, row] of loginRows.entries()) {
  test(`Row ${index + 1}: ${row.testName} - ${row.expected} @master @datadriven @web`, async ({ homePage, loginPage, myAccountPage }) => {
    await test.step("1) Open login page", async () => {
      await homePage.open();
      await homePage.openLogin();
      expect(await loginPage.isDisplayed()).toBeTruthy();
    });

    await test.step("2) Submit row credentials", async () => {
      await loginPage.login(row.email, row.password);
    });

    await test.step("3) Validate result", async () => {
      if (row.expected === "success") {
        expect(await myAccountPage.isDisplayed()).toBeTruthy();
      } else {
        expect(await loginPage.getWarningText()).toContain("Warning:");
      }
    });
  });
}
