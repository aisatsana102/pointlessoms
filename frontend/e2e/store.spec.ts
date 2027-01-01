import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("register, sign in, buy a selected finish, reload and sign out", async ({
  page,
}) => {
  const email = `${randomUUID()}@example.com`;
  await page.goto("/register");
  await expect(
    page.getByRole("button", { name: "Create account" }),
  ).toBeDisabled();
  await page.getByLabel("First name").fill("Ada");
  await page.getByLabel("Last name").fill("Lovelace");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("long-password-123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Account created successfully",
  );
  await page.getByRole("link", { name: "Already registered? Sign in" }).click();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("wrong-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Invalid email or password",
  );
  await page.getByLabel("Password", { exact: true }).fill("long-password-123");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(
    page.getByRole("heading", { name: "Hi, Ada Lovelace" }),
  ).toBeVisible();
  await page.goto("/products/1");
  await page.getByRole("button", { name: "Clay", exact: true }).click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "View cart" }).click();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(
    page.getByRole("heading", { name: "Total $718.00" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Total $718.00" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Checkout" }).click();
  await expect(
    page.getByRole("button", { name: "Place demo order" }),
  ).toBeDisabled();
  await page
    .getByLabel("Full shipping address")
    .fill("123 Example Street, Brisbane QLD 4000");
  await page.getByRole("button", { name: "Place demo order" }).click();
  await expect(
    page.getByRole("heading", { name: "Thank you! Order #1001 placed." }),
  ).toBeVisible();
  await expect(page.getByText("2 × Studio One · Clay")).toBeVisible();
  await page.reload();
  await expect(page.getByText("2 × Studio One · Clay")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login\?returnUrl=%2Faccount$/);
});

test("catalogue filters, missing products and persisted cart removal", async ({
  page,
}) => {
  await page.goto("/products");
  await page.getByLabel("Category", { exact: true }).selectOption("Headphones");
  await expect(page.locator("product-grid a")).toHaveCount(1);
  await expect(page.locator("product-grid")).toContainText("Loop Pro");
  await page.getByLabel("Search products").fill("missing");
  await expect(page.getByText("No matching products.")).toBeVisible();
  await page.goto("/products/999");
  await expect(
    page.getByRole("heading", { name: "Product unavailable" }),
  ).toBeVisible();
  await page.goto("/products/2");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "View cart" }).click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await page.reload();
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
  await page.goto("/unknown");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});

test("anonymous checkout preserves its destination through real authentication", async ({
  page,
}) => {
  await page.goto("/products/1");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/login\?returnUrl=%2Fcheckout$/);
  await page.getByRole("link", { name: "Create an account" }).click();
  await page.getByLabel("First name").fill("Grace");
  await page.getByLabel("Last name").fill("Hopper");
  const email = `${randomUUID()}@example.com`;
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("long-password-123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Account created successfully",
  );
  await page.getByRole("link", { name: "Already registered? Sign in" }).click();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("long-password-123");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await page.goto("/admin/inventory");
  await expect(page).toHaveURL(/\/account$/);
});
