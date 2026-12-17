import { test, expect } from "@playwright/test";
import dotenv from "dotenv";
import Ajv from "ajv";
import { Routes } from "../../api/endpoints/routes";
import { DataProvider } from "../../utils/DataReader";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

interface CartProduct {
  productId: number;
  quantity: number;
}

interface Cart {
  id: number;
  userId: number;
  date: string;
  products: CartProduct[];
}

test.describe("Carts API Tests", () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

  test("GET - All carts @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);
    expect(response.status(), "Get all carts should return status 200").toBe(200);

    const carts = await response.json() as Cart[];
    expect(Array.isArray(carts), "Cart response should be an array").toBeTruthy();
    expect(carts.length, "Cart response should not be empty").toBeGreaterThan(0);
  });

  test("GET - Cart by ID @master @sanity @api", async ({ request }) => {
    const cartId = Number(process.env.CART_ID ?? 1);
    const route = Routes.GET_CART_BY_ID.replace("{id}", String(cartId));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Get cart by ID should return status 200").toBe(200);

    const cart = await response.json() as Cart;
    expect(cart.id, "Returned cart ID should match the requested ID").toBe(cartId);
  });

  test("GET - Carts by date range @master @sanity @api", async ({ request }) => {
    const startDate = "2019-12-01";
    const endDate = "2020-12-31";
    const route = Routes.GET_CARTS_BY_DATE_RANGE
      .replace("{startdate}", startDate)
      .replace("{enddate}", endDate);
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Date-range cart request should return status 200").toBe(200);

    const carts = await response.json() as Cart[];
    expect(Array.isArray(carts), "Date-range cart response should be an array").toBeTruthy();
    for (const cart of carts) {
      const cartDate = cart.date.slice(0, 10);
      expect(cartDate >= startDate && cartDate <= endDate,
        "Cart date should fall within the requested range").toBeTruthy();
    }
  });

  test("GET - User carts @master @sanity @api", async ({ request }) => {
    const userId = 1;
    const route = Routes.GET_USER_CART.replace("{userId}", String(userId));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Get user carts should return status 200").toBe(200);

    const carts = await response.json() as Cart[];
    expect(Array.isArray(carts), "User cart response should be an array").toBeTruthy();
    for (const cart of carts) {
      expect(cart.userId, "Every cart should belong to the requested user").toBe(userId);
    }
  });

  test("GET - Carts with limit @master @sanity @api", async ({ request }) => {
    const limit = Number(process.env.CART_LIMIT ?? 5);
    const route = Routes.GET_CARTS_WITH_LIMIT.replace("{limit}", String(limit));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Limited cart request should return status 200").toBe(200);

    const carts = await response.json() as Cart[];
    expect(Array.isArray(carts), "Limited cart response should be an array").toBeTruthy();
    expect(carts).toHaveLength(limit);
  });

  test("GET - Carts sorted ascending @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_CARTS_SORTED.replace("{order}", "asc");
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Ascending cart request should return status 200").toBe(200);

    const carts = await response.json() as Cart[];
    const ids = carts.map((cart) => cart.id);
    expect(ids, "Cart IDs should be in ascending order").toEqual([...ids].sort((a, b) => a - b));
  });

  test("GET - Carts sorted descending @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_CARTS_SORTED.replace("{order}", "desc");
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Descending cart request should return status 200").toBe(200);

    const carts = await response.json() as Cart[];
    const ids = carts.map((cart) => cart.id);
    expect(ids, "Cart IDs should be in descending order").toEqual([...ids].sort((a, b) => b - a));
  });

  test("POST - Create cart @master @regression @api", async ({ request }) => {
    const payload = {
      userId: 1,
      date: "2020-10-10",
      products: [{ productId: 1, quantity: 3 }],
    };
    const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });
    expect(response.status(), "Create cart should return status 201").toBe(201);

    const created = await response.json() as Cart;
    expect(typeof created.id, "Created cart should return an ID").toBe("number");
    expect(created.userId, "Created cart should match submitted user ID").toBe(payload.userId);
  });

  test("PUT - Update cart @master @regression @api", async ({ request }) => {
    const cartId = 1;
    const payload = {
      userId: 1,
      date: "2020-10-10",
      products: [{ productId: 1, quantity: 7 }],
    };
    const route = Routes.UPDATE_CART.replace("{id}", String(cartId));
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });
    expect(response.status(), "Update cart should return status 200").toBe(200);

    const updated = await response.json() as Cart;
    expect(updated.id, "Updated cart ID should match the requested ID").toBe(cartId);
    expect(updated.userId, "Updated cart should match submitted user ID").toBe(payload.userId);
    expect(updated.products[0].quantity, "Updated quantity should match submitted quantity").toBe(7);
  });

  test("DELETE - Cart @master @regression @api", async ({ request }) => {
    const cartId = 1;
    const route = Routes.DELETE_CART.replace("{id}", String(cartId));
    const response = await request.delete(`${BASE_URL}${route}`);
    expect(response.status(), "Delete cart should return status 200").toBe(200);

    const deleted = await response.json();
    expect(deleted, "Delete should return a response object").toBeTruthy();
  });

  test("GET - Cart response schema @master @sanity @api", async ({ request }) => {
    const cartId = 1;
    const route = Routes.GET_CART_BY_ID.replace("{id}", String(cartId));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Cart schema request should return status 200").toBe(200);

    const body = await response.json();
    const schema = DataProvider.readJson("./api/schemas/cart_api_schema.json");
    const ajv = new Ajv({ allErrors: true });
    const validate = ajv.compile(schema);
    expect(validate(body), `Cart schema validation failed: ${JSON.stringify(validate.errors)}`).toBeTruthy();
  });
});

test.describe.serial("Cart CRUD Workflow", () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

  test("POST -> PUT -> DELETE cart workflow @master @regression @api", async ({ request }) => {
    const createPayload = {
      userId: 1,
      date: "2020-10-10",
      products: [{ productId: 1, quantity: 2 }],
    };
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: createPayload });
    expect(createResponse.status(), "Create step should return status 201").toBe(201);

    const created = await createResponse.json() as Cart;
    expect(typeof created.id, "Create step should return a cart ID").toBe("number");
    expect(created.userId, "Create step should return the submitted user ID").toBe(createPayload.userId);

    const updatePayload = {
      userId: created.userId,
      date: "2020-10-11",
      products: [{ productId: 1, quantity: 9 }],
    };
    const updateRoute = Routes.UPDATE_CART.replace("{id}", String(created.id));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
    expect(updateResponse.status(), "Update step should return status 200").toBe(200);

    const updated = await updateResponse.json() as Cart;
    expect(updated.id, "Update should use the created cart ID").toBe(created.id);
    expect(updated.products[0].quantity, "Update step should return the updated quantity").toBe(9);

    const deleteRoute = Routes.DELETE_CART.replace("{id}", String(created.id));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
    expect(deleteResponse.status(), "Delete step should return status 200").toBe(200);
  });
});
