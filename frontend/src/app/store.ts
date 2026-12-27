import { inject, Injectable } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";

export interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  variants: { sku: string; color: string; price: number; stock: number }[];
}
interface User {
  name: string;
  email: string;
  admin: boolean;
}
interface Line {
  sku: string;
  quantity: number;
}
interface Order {
  id: number;
  email: string;
  address: string;
  status: string;
  tracking: string;
  total: number;
  items: (Line & { name: string; price: number })[];
}

function product(
  id: number,
  name: string,
  category: string,
  description: string,
  price: number,
): Product {
  return {
    id,
    name,
    category,
    description,
    variants: ["Graphite", "Clay"].map((color, i) => ({
      color,
      sku: "PA-0" + id + "-" + color[0],
      price: price + i * 10,
      stock: 12,
    })),
  };
}
const seed = [
  product(
    1,
    "Studio One",
    "Speakers",
    "A matched pair of powered bookshelf speakers with warm bass and crisp stereo detail. Includes a desktop remote and connecting cable.",
    349,
  ),
  product(
    2,
    "Loop Pro",
    "Headphones",
    "Wireless over-ear headphones with soft memory foam cushions, active noise cancellation and up to 40 hours of playtime.",
    199,
  ),
  product(
    3,
    "Orbit 33",
    "Turntables",
    "A belt-driven turntable with two speeds, a built-in phono preamp and a precision aluminium tonearm.",
    429,
  ),
  product(
    4,
    "Pocket Mini",
    "Speakers",
    "A compact Bluetooth speaker with a woven grille and a rechargeable battery for up to 12 hours of listening.",
    89,
  ),
];
function read<T>(key: string, fallback: T): T {
  return JSON.parse(localStorage.getItem("pa-" + key) ?? "null") ?? fallback;
}
@Injectable({ providedIn: "root" })
export class Store {
  router = inject(Router);
  products = read("products", seed);
  orders = read<Order[]>("orders", []);
  users = read<User[]>("users", [
    { name: "Store admin", email: "admin@example.com", admin: true },
  ]);
  user = this.users.find(
    (u) => u.email === sessionStorage.getItem("pa-session"),
  );
  cart = read<Line[]>("cart", []);
  save() {
    for (const [key, data] of Object.entries({
      products: this.products,
      orders: this.orders,
      users: this.users,
      cart: this.cart,
    }))
      localStorage.setItem("pa-" + key, JSON.stringify(data));
  }
  login(user: User, url: string) {
    this.user = user;
    sessionStorage.setItem("pa-session", user.email);
    this.router.navigateByUrl(
      url.startsWith("/") && !url.startsWith("//")
        ? url
        : user.admin
          ? "/admin"
          : "/account",
    );
  }
  logout() {
    this.user = undefined;
    sessionStorage.removeItem("pa-session");
    this.router.navigateByUrl("/");
  }
  get count() {
    return this.cart.reduce((a, b) => a + b.quantity, 0);
  }
  get lines() {
    return this.cart.map((line) => {
      const product = this.products.find((p) =>
        p.variants.some((v) => v.sku === line.sku),
      )!;
      const variant = product.variants.find((v) => v.sku === line.sku)!;
      return { ...line, product, variant };
    });
  }
  get total() {
    return this.lines.reduce((sum, l) => sum + l.quantity * l.variant.price, 0);
  }
  get available() {
    return (
      this.count > 0 && this.lines.every((l) => l.quantity <= l.variant.stock)
    );
  }
  change(sku: string, delta: number) {
    const line = this.cart.find((l) => l.sku === sku);
    if (line) line.quantity += delta;
    else if (delta > 0) this.cart.push({ sku, quantity: delta });
    this.cart = this.cart.filter((l) => l.quantity > 0);
    this.save();
  }
  place(address: string) {
    if (!this.available || !this.user) return;
    const order: Order = {
      id: 1001 + this.orders.length,
      email: this.user.email,
      address,
      status: "Processing",
      tracking: "",
      total: this.total,
      items: this.lines.map(({ product, variant, sku, quantity }) => {
        variant.stock -= quantity;
        return {
          sku,
          quantity,
          name: product.name + " · " + variant.color,
          price: variant.price,
        };
      }),
    };
    this.orders.unshift(order);
    this.cart = [];
    this.save();
    this.router.navigate(["/account/orders"], {
      queryParams: { placed: order.id },
    });
  }
}
export const authGuard: CanActivateFn = (_, state) =>
  !!inject(Store).user ||
  inject(Router).createUrlTree(["/login"], {
    queryParams: { returnUrl: state.url },
  });
export const adminGuard: CanActivateFn = () =>
  !!inject(Store).user?.admin || inject(Router).parseUrl("/account");
