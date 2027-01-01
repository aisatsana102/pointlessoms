import { TestBed } from "@angular/core/testing";
import { provideHttpClient } from "@angular/common/http";
import { provideHttpClientTesting } from "@angular/common/http/testing";
import { provideRouter, Router } from "@angular/router";
import { RouterTestingHarness } from "@angular/router/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { routes } from "./app.routes";
import { Store } from "./store";
import { Art } from "./art";
import { Grid, CatalogueComponent } from "./shop";
import { OrdersComponent } from "./orders";

describe("Components and routed feature integration", () => {
  let store: Store;
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    store = TestBed.inject(Store);
    store.products = structuredClone(store.products);
  });

  it("renders home, product artwork and navigation with the cart count", async () => {
    store.change(store.products[0].variants[0].sku, 2);
    const harness = await RouterTestingHarness.create("/");
    expect(harness.routeNativeElement?.textContent).toContain("Featured gear");
    expect(
      harness.routeNativeElement?.querySelectorAll("product-grid a").length,
    ).toBe(4);
    expect(
      harness.routeNativeElement?.querySelector('[aria-label="Cart"] b')
        ?.textContent,
    ).toBe("2");
    expect(
      harness.routeNativeElement?.querySelector("footer")?.textContent,
    ).toContain("AUD");
  });

  it.each([1, 2, 3, 4])("renders artwork variant %s in both finishes", (id) => {
    const fixture = TestBed.createComponent(Art);
    fixture.componentRef.setInput("id", id);
    fixture.detectChanges();
    const svg = fixture.nativeElement.querySelector("svg");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.querySelectorAll("g, rect").length).toBeGreaterThan(0);
    fixture.componentRef.setInput("clay", true);
    fixture.detectChanges();
    expect(svg.style.getPropertyValue("--body")).toBe("#ba5839");
  });

  it("filters catalogue by category and case-insensitive trimmed search", () => {
    const catalogue =
      TestBed.createComponent(CatalogueComponent).componentInstance;
    catalogue.category = "Speakers";
    expect(catalogue.filtered.map((p) => p.name)).toEqual([
      "Studio One",
      "Pocket Mini",
    ]);
    catalogue.q = "  STUDIO ";
    expect(catalogue.filtered.map((p) => p.name)).toEqual(["Studio One"]);
    catalogue.q = "missing";
    expect(catalogue.filtered).toEqual([]);
  });

  it("renders sold-out and empty grid states", () => {
    const fixture = TestBed.createComponent(Grid);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("No matching products");
    store.products[0].variants.forEach((v) => (v.stock = 0));
    fixture.componentRef.setInput("products", [store.products[0]]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("Sold out");
  });

  it("selects a finish, adds to cart and enforces stock limits in the product view", async () => {
    const harness = await RouterTestingHarness.create("/products/1");
    const element = harness.routeNativeElement!;
    const button = (name: string) =>
      [...element.querySelectorAll("button")].find(
        (b) => b.textContent?.trim() === name,
      )!;
    button("Clay").click();
    harness.detectChanges();
    button("Add to cart").click();
    harness.detectChanges();
    expect(store.cart[0].sku).toBe(store.products[0].variants[1].sku);
    expect(element.textContent).toContain("Added to cart");
    store.change(store.cart[0].sku, 11);
    harness.detectChanges();
    expect(button("All available units in cart").disabled).toBe(true);
  });

  it("shows unavailable products", async () => {
    const harness = await RouterTestingHarness.create("/products/999");
    expect(harness.routeNativeElement?.textContent).toContain(
      "Product unavailable",
    );
  });

  it("renders cart controls, stock warnings and removal", async () => {
    const harness = await RouterTestingHarness.create("/cart");
    expect(harness.routeNativeElement?.textContent).toContain(
      "Your cart is empty",
    );
    const sku = store.products[0].variants[0].sku;
    store.change(sku, 13);
    harness.detectChanges();
    const element = harness.routeNativeElement!;
    expect(element.textContent).toContain("Only 12 available");
    expect(
      element
        .querySelector('[aria-label="Increase quantity"]')
        ?.hasAttribute("disabled"),
    ).toBe(true);
    (
      element.querySelector(
        '[aria-label="Decrease quantity"]',
      ) as HTMLButtonElement
    ).click();
    harness.detectChanges();
    expect(store.count).toBe(12);
    expect(element.querySelector('a[href="/checkout"]')).not.toBeNull();
    [...element.querySelectorAll("button")]
      .find((b) => b.textContent?.includes("Remove"))!
      .click();
    harness.detectChanges();
    expect(store.count).toBe(0);
  });

  it("redirects anonymous checkout and non-admin admin navigation", async () => {
    await RouterTestingHarness.create("/checkout");
    const router = TestBed.inject(Router);
    expect(router.url).toBe("/login?returnUrl=%2Fcheckout");
    store.user = { name: "Ada", email: "ada@example.com", admin: false };
    await router.navigateByUrl("/admin/inventory");
    expect(router.url).toBe("/account");
  });

  it("validates checkout address and renders the summary", async () => {
    store.user = { name: "Ada", email: "ada@example.com", admin: false };
    store.change(store.products[0].variants[0].sku, 1);
    const harness = await RouterTestingHarness.create("/checkout");
    await harness.fixture.whenStable();
    harness.detectChanges();
    const element = harness.routeNativeElement!;
    expect(element.textContent).toContain("Summary");
    expect(element.querySelector("button")?.disabled).toBe(true);
    const input = element.querySelector("input")!;
    input.value = "123 Example Street";
    input.dispatchEvent(new Event("input"));
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(element.querySelector("button")?.disabled).toBe(false);
  });

  it("shows only owned orders unless an administrator requests all orders", () => {
    store.user = { name: "Ada", email: "ada@example.com", admin: false };
    store.orders = ["ada@example.com", "other@example.com"].map((email, i) => ({
      id: i + 1,
      email,
      address: "Example",
      status: "Processing",
      tracking: "TRACK",
      total: 1,
      items: [],
    }));
    const fixture = TestBed.createComponent(OrdersComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.orders).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain("Tracking · TRACK");
    fixture.componentRef.setInput("admin", true);
    fixture.detectChanges();
    expect(fixture.componentInstance.orders).toHaveLength(1);
    store.user.admin = true;
    fixture.detectChanges();
    expect(fixture.componentInstance.orders).toHaveLength(2);
    expect(fixture.nativeElement.querySelectorAll("select").length).toBe(2);
  });

  it("confirms only orders owned by the current account", async () => {
    store.user = { name: "Ada", email: "ada@example.com", admin: false };
    store.orders = [
      {
        id: 1001,
        email: "ada@example.com",
        address: "Example",
        status: "Processing",
        tracking: "",
        total: 1,
        items: [],
      },
    ];
    const harness = await RouterTestingHarness.create(
      "/account/orders?placed=1001",
    );
    expect(harness.routeNativeElement?.textContent).toContain(
      "Thank you! Order #1001 placed",
    );
  });

  it("renders admin orders, edits inventory and excludes admins from customers", async () => {
    store.user = { name: "Admin", email: "admin@example.com", admin: true };
    store.users = [
      store.user,
      { name: "Ada", email: "ada@example.com", admin: false },
    ];
    const harness = await RouterTestingHarness.create("/admin");
    expect(harness.routeNativeElement?.textContent).toContain("No orders yet");
    expect(
      harness.routeNativeElement?.querySelector('a[href="/admin/customers"]'),
    ).not.toBeNull();
    await harness.navigateByUrl("/admin/inventory");
    const form = harness.routeNativeElement!.querySelector("form")!;
    const inputs = form.querySelectorAll("input");
    inputs[0].value = "123.45";
    inputs[1].value = "5";
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    harness.detectChanges();
    expect(store.products[0].variants[0]).toMatchObject({
      price: 123.45,
      stock: 5,
    });
    expect(form.textContent).toContain("Saved");
    expect(
      JSON.parse(localStorage.getItem("pa-products")!)[0].variants[0].stock,
    ).toBe(5);
    await harness.navigateByUrl("/admin/customers");
    expect(harness.routeNativeElement?.textContent).toContain(
      "ada@example.com",
    );
    expect(harness.routeNativeElement?.textContent).not.toContain(
      "admin@example.com",
    );
  });

  it("renders not-found navigation", async () => {
    const harness = await RouterTestingHarness.create("/missing");
    expect(harness.routeNativeElement?.textContent).toContain("Page not found");
    expect(
      harness.routeNativeElement?.querySelector('a[href="/"]'),
    ).not.toBeNull();
  });
});
