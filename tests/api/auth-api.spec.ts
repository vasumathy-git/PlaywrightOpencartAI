import { test, expect } from "@playwright/test";
import dotenv from "dotenv";
import { Routes } from "../../api/endpoints/routes";

dotenv.config();

test.describe("Authentication API Tests", () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

  test("POST - Successful login @master @sanity @api", async ({ request }) => {
    const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      data: {
        username: "johnd",
        password: "m38rmF$",
      },
    });

    expect(response.status(), "Login should return status 201").toBe(201);
    const body = await response.json();
    expect(typeof body.token, "Login token should be a string").toBe("string");
    expect(body.token.length, "Login token should not be empty").toBeGreaterThan(0);
  });

  test("POST - Invalid login @master @sanity @api", async ({ request }) => {
    const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      data: {
        username: "invalid-user",
        password: "invalid-password",
      },
    });

    expect(response.status(), "Invalid login should return status 401").toBe(401);
    const body = await response.text();
    expect(body, "Invalid login should include the authentication error")
      .toBe("username or password is incorrect");
  });
});
