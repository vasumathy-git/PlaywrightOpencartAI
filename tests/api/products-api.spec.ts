import { test, expect } from "@playwright/test";
import dotenv from "dotenv";
import Ajv from "ajv";
import { Routes } from "../../api/endpoints/routes";
import { DataProvider } from "../../utils/DataReader";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  image: string;
  description?: string;
  rating?: { rate: number; count: number };
}

test.describe("Products API Tests", () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

  test("GET - All products @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);
    expect(response.status(), "Get all products should return status 200").toBe(200);

    const products = await response.json() as Product[];
    expect(Array.isArray(products), "Product response should be an array").toBeTruthy();
    expect(products.length, "Product response should not be empty").toBeGreaterThan(0);

    for (const product of products) {
      expect(typeof product.id, "Product id should be a number").toBe("number");
      expect(typeof product.title, "Product title should be a string").toBe("string");
      expect(typeof product.price, "Product price should be a number").toBe("number");
      expect(typeof product.category, "Product category should be a string").toBe("string");
      expect(typeof product.image, "Product image should be a string").toBe("string");
    }
  });

  test("GET - Product by ID @master @sanity @api", async ({ request }) => {
    const productId = Number(process.env.PRODUCT_ID ?? 1);
    const route = Routes.GET_PRODUCT_BY_ID.replace("{id}", String(productId));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Get product by ID should return status 200").toBe(200);

    const product = await response.json() as Product;
    expect(product.id, "Returned product ID should match the requested ID").toBe(productId);
    expect(typeof product.title, "Product title should be a string").toBe("string");
    expect(typeof product.price, "Product price should be a number").toBe("number");
    expect(typeof product.category, "Product category should be a string").toBe("string");
    expect(typeof product.image, "Product image should be a string").toBe("string");
  });

  test("GET - Products with limit @master @sanity @api", async ({ request }) => {
    const limit = Number(process.env.PRODUCT_LIMIT ?? 5);
    const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace("{limit}", String(limit));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Limited product request should return status 200").toBe(200);

    const products = await response.json() as Product[];
    expect(Array.isArray(products), "Limited product response should be an array").toBeTruthy();
    expect(products).toHaveLength(limit);
  });

  test("GET - Products sorted ascending @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_PRODUCTS_SORTED.replace("{order}", "asc");
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Ascending product request should return status 200").toBe(200);

    const products = await response.json() as Product[];
    const ids = products.map((product) => product.id);
    expect(ids, "Product IDs should be in ascending order").toEqual([...ids].sort((a, b) => a - b));
  });

  test("GET - Products sorted descending @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_PRODUCTS_SORTED.replace("{order}", "desc");
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Descending product request should return status 200").toBe(200);

    const products = await response.json() as Product[];
    const ids = products.map((product) => product.id);
    expect(ids, "Product IDs should be in descending order").toEqual([...ids].sort((a, b) => b - a));
  });

  test("GET - All product categories @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);
    expect(response.status(), "Get categories should return status 200").toBe(200);

    const categories = await response.json() as string[];
    expect(Array.isArray(categories), "Category response should be an array").toBeTruthy();
    expect(categories.length, "Category list should not be empty").toBeGreaterThan(0);
  });

  test("GET - Products by category @master @sanity @api", async ({ request }) => {
    const category = "electronics";
    const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace("{category}", category);
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Category filter should return status 200").toBe(200);

    const products = await response.json() as Product[];
    expect(Array.isArray(products), "Category product response should be an array").toBeTruthy();
    expect(products.length, "Category product list should not be empty").toBeGreaterThan(0);
    for (const product of products) {
      expect(product.category, "Every product should belong to the requested category").toBe(category);
    }
  });

  test("POST - Create product @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateProductPayload();
    const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });
    expect(response.status(), "Create product should return status 201").toBe(201);

    const created = await response.json() as Product;
    expect(typeof created.id, "Created product should return an ID").toBe("number");
    expect(created.title, "Created title should match submitted title").toBe(payload.title);
    expect(created.price, "Created price should match submitted price").toBe(payload.price);
  });

  test("PUT - Update product @master @regression @api", async ({ request }) => {
    const productId = 1;
    const payload = {
      title: "Updated API Test Product",
      price: 99.99,
      description: "Updated product description",
      image: "https://example.com/updated-product.jpg",
      category: "electronics",
    };
    const route = Routes.UPDATE_PRODUCT.replace("{id}", String(productId));
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });
    expect(response.status(), "Update product should return status 200").toBe(200);

    const updated = await response.json() as Product;
    expect(updated.id, "Updated product ID should match the requested ID").toBe(productId);
    expect(updated.title, "Updated title should match submitted title").toBe(payload.title);
    expect(updated.price, "Updated price should match submitted price").toBe(payload.price);
  });

  test("DELETE - Product @master @regression @api", async ({ request }) => {
    const productId = 1;
    const route = Routes.DELETE_PRODUCT.replace("{id}", String(productId));
    const response = await request.delete(`${BASE_URL}${route}`);
    expect(response.status(), "Delete product should return status 200").toBe(200);

    const deleted = await response.json();
    expect(deleted, "Delete should return a response object").toBeTruthy();
  });

  test("GET - Product response schema @master @sanity @api", async ({ request }) => {
    const productId = 1;
    const route = Routes.GET_PRODUCT_BY_ID.replace("{id}", String(productId));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), "Product schema request should return status 200").toBe(200);

    const body = await response.json();
    const schema = DataProvider.readJson("./api/schemas/product_api_schema.json");
    const ajv = new Ajv({ allErrors: true });
    const validate = ajv.compile(schema);
    expect(validate(body), `Product schema validation failed: ${JSON.stringify(validate.errors)}`).toBeTruthy();
  });
});

test.describe.serial("Product CRUD Workflow", () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

  test("POST -> PUT -> DELETE product workflow @master @regression @api", async ({ request }) => {
    const createPayload = RandomDataUtil.generateProductPayload();
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: createPayload });
    expect(createResponse.status(), "Create step should return status 201").toBe(201);

    const created = await createResponse.json() as Product;
    expect(typeof created.id, "Create step should return a product ID").toBe("number");

    const updatePayload = {
      title: "Workflow Updated Product",
      price: 125.5,
      description: "Updated by product CRUD workflow",
      image: "https://example.com/workflow-product.jpg",
      category: "electronics",
    };
    const updateRoute = Routes.UPDATE_PRODUCT.replace("{id}", String(created.id));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
    expect(updateResponse.status(), "Update step should return status 200").toBe(200);

    const updated = await updateResponse.json() as Product;
    expect(updated.id, "Update should use the created product ID").toBe(created.id);
    expect(updated.title, "Update step should return the updated title").toBe(updatePayload.title);
    expect(updated.price, "Update step should return the updated price").toBe(updatePayload.price);

    const deleteRoute = Routes.DELETE_PRODUCT.replace("{id}", String(created.id));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
    expect(deleteResponse.status(), "Delete step should return status 200").toBe(200);
  });
});
