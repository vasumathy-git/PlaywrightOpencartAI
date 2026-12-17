import { test, expect } from "@playwright/test";
import dotenv from "dotenv";
import Ajv from "ajv";
import { Routes } from "../../api/endpoints/routes";
import { DataProvider } from "../../utils/DataReader";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

interface User {
  id: number;
  email: string;
  username: string;
  password?: string;
  name?: { firstname: string; lastname: string };
  address?: unknown;
  phone?: string;
}

test.describe("Users API Tests", () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

  test("GET - All users @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
    expect(response.status(), "Get all users should return status 200").toBe(200);

    const users = await response.json() as User[];
    expect(Array.isArray(users), "User response should be an array").toBeTruthy();
    expect(users.length, "User response should not be empty").toBeGreaterThan(0);
  });

  test("GET - User by ID @master @sanity @api", async ({ request }) => {
    const userId = Number(process.env.USER_ID ?? 1);
    const route = Routes.GET_USER_BY_ID.replace("{id}", String(userId));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Get user by ID should return status 200").toBe(200);

    const user = await response.json() as User;
    expect(user.id, "Returned user ID should match the requested ID").toBe(userId);
  });

  test("GET - Users with limit @master @sanity @api", async ({ request }) => {
    const limit = Number(process.env.USER_LIMIT ?? 5);
    const route = Routes.GET_USERS_WITH_LIMIT.replace("{limit}", String(limit));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Limited user request should return status 200").toBe(200);

    const users = await response.json() as User[];
    expect(Array.isArray(users), "Limited user response should be an array").toBeTruthy();
    expect(users).toHaveLength(limit);
  });

  test("GET - Users sorted ascending @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_USERS_SORTED.replace("{order}", "asc");
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Ascending user request should return status 200").toBe(200);

    const users = await response.json() as User[];
    const ids = users.map((user) => user.id);
    expect(ids, "User IDs should be in ascending order").toEqual([...ids].sort((a, b) => a - b));
  });

  test("GET - Users sorted descending @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_USERS_SORTED.replace("{order}", "desc");
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Descending user request should return status 200").toBe(200);

    const users = await response.json() as User[];
    const ids = users.map((user) => user.id);
    expect(ids, "User IDs should be in descending order").toEqual([...ids].sort((a, b) => b - a));
  });

  test("POST - Create user @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateUserPayload();
    const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });
    expect(response.status(), "Create user should return status 201").toBe(201);

    const created = await response.json() as User;
    expect(typeof created.id, "Created user should return an ID").toBe("number");
  });

  test("PUT - Update user @master @regression @api", async ({ request }) => {
    const userId = 1;
    const payload = RandomDataUtil.generateUserUpdatePayload();
    const route = Routes.UPDATE_USER.replace("{id}", String(userId));
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });
    expect(response.status(), "Update user should return status 200").toBe(200);

    const updated = await response.json() as User;
    expect(updated.email, "Updated email should match submitted email").toBe(payload.email);
    expect(updated.username, "Updated username should match submitted username").toBe(payload.username);
  });

  test("DELETE - User @master @regression @api", async ({ request }) => {
    const userId = 1;
    const route = Routes.DELETE_USER.replace("{id}", String(userId));
    const response = await request.delete(`${BASE_URL}${route}`);
    expect(response.status(), "Delete user should return status 200").toBe(200);

    const deleted = await response.json();
    expect(deleted, "Delete should return a response object").toBeTruthy();
  });

  test("GET - User response schema @master @sanity @api", async ({ request }) => {
    const userId = 1;
    const route = Routes.GET_USER_BY_ID.replace("{id}", String(userId));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "User schema request should return status 200").toBe(200);

    const body = await response.json();
    const schema = DataProvider.readJson("./api/schemas/user_api_schema.json");
    const ajv = new Ajv({ allErrors: true });
    const validate = ajv.compile(schema);
    expect(validate(body), `User schema validation failed: ${JSON.stringify(validate.errors)}`).toBeTruthy();
  });
});

test.describe.serial("User CRUD Workflow", () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

  test("POST -> PUT -> DELETE user workflow @master @regression @api", async ({ request }) => {
    const createPayload = RandomDataUtil.generateUserPayload();
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: createPayload });
    expect(createResponse.status(), "Create step should return status 201").toBe(201);

    const created = await createResponse.json() as User;
    expect(typeof created.id, "Create step should return a user ID").toBe("number");

    const updatePayload = RandomDataUtil.generateUserUpdatePayload();
    const updateRoute = Routes.UPDATE_USER.replace("{id}", String(created.id));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
    expect(updateResponse.status(), "Update step should return status 200").toBe(200);

    const updated = await updateResponse.json() as User;
    expect(updated.email, "Update step should return the updated email").toBe(updatePayload.email);
    expect(updated.username, "Update step should return the updated username").toBe(updatePayload.username);

    const deleteRoute = Routes.DELETE_USER.replace("{id}", String(created.id));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
    expect(deleteResponse.status(), "Delete step should return status 200").toBe(200);
  });
});
