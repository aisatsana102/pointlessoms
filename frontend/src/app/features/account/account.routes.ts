import { Component, inject } from "@angular/core";
import { ActivatedRoute, Routes, RouterLink } from "@angular/router";
import { Store } from "../../store";
import { OrdersComponent } from "../../orders";
@Component({
  imports: [RouterLink, OrdersComponent],
  template: ` <div class="row">
      <h1>Hi, {{ s.user?.name }}</h1>
      <button class="light" (click)="s.logout()">Sign out</button>
      <p role="alert">{{ s.authError }}</p>
    </div>
    <p>{{ s.user?.email }}</p>
    @if (confirmed) {
      <h2>Thank you! Order #{{ placed }} placed.</h2>
    }
    <order-list /><a routerLink="/products">Continue shopping →</a>`,
})
class AccountComponent {
  s = inject(Store);
  placed = inject(ActivatedRoute).snapshot.queryParams["placed"];
  confirmed = this.s.orders.some(
    (o) => o.id === Number(this.placed) && o.email === this.s.user?.email,
  );
}
export const ACCOUNT_ROUTES: Routes = [
  { path: "", component: AccountComponent },
  { path: "orders", component: AccountComponent },
];
