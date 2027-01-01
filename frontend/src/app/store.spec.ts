import { TestBed } from "@angular/core/testing";
import { provideHttpClient } from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
} from "@angular/router";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Store, authGuard, adminGuard } from "./store";

describe("Store", () => {
  let store: Store;
  let http: HttpTestingController;
  let router: Router;
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    store = TestBed.inject(Store);
    // Seed objects belong to the module; isolate mutable inventory for each test.
    store.products = structuredClone(store.products);
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, "navigateByUrl").mockResolvedValue(true);
    vi.spyOn(router, "navigate").mockResolvedValue(true);
  });
  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it("adds, combines, removes and persists cart lines", () => {
    const sku = store.products[0].variants[0].sku;
    expect(store.available).toBe(false);
    store.change(sku, -1);
    expect(store.count).toBe(0);
    store.change(sku, 1);
    store.change(sku, 2);
    expect(store.cart).toEqual([{ sku, quantity: 3 }]);
    expect(store.total).toBe(3 * 349);
    expect(store.lines[0].product.name).toBe("Studio One");
    expect(store.available).toBe(true);
    expect(JSON.parse(localStorage.getItem("pa-cart")!)).toEqual(store.cart);
    store.change(sku, -3);
    expect(store.cart).toEqual([]);
  });

  it("prevents checkout when stock is insufficient or no user exists", () => {
    const variant = store.products[0].variants[0];
    store.change(variant.sku, variant.stock + 1);
    expect(store.available).toBe(false);
    store.place("123 Example Street");
    expect(store.orders).toEqual([]);
    store.change(variant.sku, -1);
    expect(store.available).toBe(true);
    store.place("123 Example Street");
    expect(store.orders).toEqual([]);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it("places an order, deducts stock, snapshots prices and clears the cart", () => {
    store.user = { name: "Ada", email: "ada@example.com", admin: false };
    const variant = store.products[0].variants[0];
    store.change(variant.sku, 2);
    store.place("123 Example Street");
    expect(store.orders[0]).toMatchObject({
      id: 1001,
      email: "ada@example.com",
      total: 698,
      status: "Processing",
      address: "123 Example Street",
    });
    expect(store.orders[0].items[0]).toMatchObject({
      quantity: 2,
      price: 349,
      name: "Studio One · Graphite",
    });
    expect(variant.stock).toBe(10);
    expect(store.cart).toEqual([]);
    variant.price = 999;
    expect(store.orders[0].total).toBe(698);
    expect(JSON.parse(localStorage.getItem("pa-orders")!)[0].id).toBe(1001);
    expect(router.navigate).toHaveBeenCalledWith(["/account/orders"], {
      queryParams: { placed: 1001 },
    });
  });

  it.each([
    ["/checkout", "CUSTOMER", "/checkout"],
    ["https://evil.example", "CUSTOMER", "/account"],
    ["//evil.example", "ADMIN", "/admin"],
  ])("logs in with CSRF and safely redirects %s", (target, role, expected) => {
    store.login("ada@example.com", "password", target).subscribe();
    http
      .expectOne("/api/v1/auth/csrf")
      .flush({ token: "token", headerName: "X-CSRF-TOKEN" });
    const login = http.expectOne("/api/v1/auth/login");
    expect(login.request.method).toBe("POST");
    expect(login.request.headers.get("X-CSRF-TOKEN")).toBe("token");
    expect(login.request.body.get("email")).toBe("ada@example.com");
    expect(login.request.body.get("password")).toBe("password");
    login.flush(null);
    http.expectOne("/api/v1/auth/me").flush({
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      role,
    });
    expect(store.user?.name).toBe("Ada Lovelace");
    expect(store.user?.admin).toBe(role === "ADMIN");
    expect(router.navigateByUrl).toHaveBeenCalledWith(expected);
  });

  it("propagates login errors without navigating or setting a user", () => {
    const error = vi.fn();
    store.login("ada@example.com", "bad", "").subscribe({ error });
    http
      .expectOne("/api/v1/auth/csrf")
      .flush({ token: "token", headerName: "X-CSRF-TOKEN" });
    http
      .expectOne("/api/v1/auth/login")
      .flush(null, { status: 401, statusText: "Unauthorized" });
    expect(error).toHaveBeenCalledOnce();
    expect(store.user).toBeUndefined();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it.each([true, false])("handles logout success=%s", (success) => {
    store.user = { name: "Ada", email: "ada@example.com", admin: false };
    store.logout();
    http
      .expectOne("/api/v1/auth/csrf")
      .flush({ token: "token", headerName: "X-CSRF-TOKEN" });
    const logout = http.expectOne("/api/v1/auth/logout");
    expect(logout.request.headers.get("X-CSRF-TOKEN")).toBe("token");
    if (success) {
      logout.flush(null);
      expect(store.user).toBeUndefined();
      expect(router.navigateByUrl).toHaveBeenCalledWith("/");
    } else {
      logout.flush(null, { status: 500, statusText: "Error" });
      expect(store.user).toBeDefined();
      expect(store.authError).toContain("Sign-out failed");
    }
  });

  it("guards private routes and preserves the requested destination", () => {
    const auth = () =>
      TestBed.runInInjectionContext(() =>
        authGuard(
          {} as ActivatedRouteSnapshot,
          { url: "/checkout" } as RouterStateSnapshot,
        ),
      );
    const admin = () =>
      TestBed.runInInjectionContext(() =>
        adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
      );
    expect(router.serializeUrl(auth() as ReturnType<Router["parseUrl"]>)).toBe(
      "/login?returnUrl=%2Fcheckout",
    );
    store.user = { name: "Ada", email: "ada@example.com", admin: false };
    expect(auth()).toBe(true);
    expect(router.serializeUrl(admin() as ReturnType<Router["parseUrl"]>)).toBe(
      "/account",
    );
    store.user.admin = true;
    expect(admin()).toBe(true);
  });
});
