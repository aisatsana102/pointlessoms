import { Component, inject } from "@angular/core";
import { RouterLink, RouterOutlet, RouterLinkActive } from "@angular/router";
import { Store } from "./store";

@Component({
  selector: "store-header",
  imports: [RouterLink, RouterLinkActive],
  template: ` <header>
    <nav class="wrap">
      <a routerLink="/" class="logo"><i></i>Pointless</a>
      <a
        routerLink="/"
        routerLinkActive="active"
        [routerLinkActiveOptions]="{ exact: true }"
        >Home</a
      >
      <a routerLink="/products" routerLinkActive="active">Shop</a>
      @if (s.user?.admin) {
        <a routerLink="/admin" routerLinkActive="active">Admin</a>
      }
      <a class="push" routerLink="/account" aria-label="Account"
        ><svg viewBox="0 0 24 24">
          <circle cx="12" cy="7" r="4" />
          <path d="M4 22v-2a8 7 0 0116 0v2" /></svg
        ><span>{{ s.user ? "Account" : "Sign in" }}</span></a
      >
      <a routerLink="/cart" aria-label="Cart"
        ><svg viewBox="0 0 24 24">
          <path d="M4 7h16l1 14H3zM8 10V6a4 4 0 018 0v4" /></svg
        ><span>Cart</span><b>{{ s.count }}</b></a
      >
    </nav>
  </header>`,
})
export class Header {
  s = inject(Store);
}
const shell =
  '<store-header/><main class="wrap"><router-outlet/></main><footer class="wrap">© Pointless Audio · Demo store · AUD</footer>';
@Component({ imports: [Header, RouterOutlet], template: shell })
export class StorefrontLayoutComponent {}
@Component({ imports: [Header, RouterOutlet], template: shell })
export class AuthLayoutComponent {}
@Component({
  imports: [Header, RouterOutlet, RouterLink, RouterLinkActive],
  template: `<store-header />
    <main class="wrap">
      <h1>Store admin</h1>
      <div class="tabs">
        @for (tab of ["Orders", "Inventory", "Customers"]; track tab) {
          <a
            routerLinkActive="active"
            [routerLink]="['/admin', tab.toLowerCase()]"
            >{{ tab }}</a
          >
        }
      </div>
      <router-outlet />
    </main>`,
})
export class AdminLayoutComponent {}
@Component({
  imports: [RouterLink],
  template:
    '<main class="wrap"><h1>Page not found</h1><a routerLink="/" class="btn">Back home</a></main>',
})
export class NotFoundComponent {}
