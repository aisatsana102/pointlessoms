import { Component, inject } from "@angular/core";
import { Routes } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { Store } from "../../store";
import { OrdersComponent } from "../../orders";
@Component({
  imports: [OrdersComponent],
  template: '<order-list [admin]="true"/>',
})
class AdminOrdersComponent {}
@Component({
  imports: [FormsModule],
  template: ` <h2>Inventory</h2>
    @for (p of s.products; track p.id) {
      @for (v of p.variants; track v.sku) {
        <form class="row item" (ngSubmit)="update(v, price.value, stock.value)">
          <div>
            <strong>{{ p.name }} · {{ v.color }}</strong
            ><br />{{ v.sku }}
          </div>
          <label
            >Price ($)<input
              #price
              required
              type="number"
              min="0.01"
              step=".01"
              [value]="v.price"
              (input)="saved = ''"
          /></label>
          <label
            >Available<input
              #stock
              required
              type="number"
              min="0"
              step="1"
              [value]="v.stock"
              (input)="saved = ''"
          /></label>
          <button [disabled]="!price.validity.valid || !stock.validity.valid">
            {{ saved === v.sku ? "Saved" : "Save" }}
          </button>
        </form>
      }
    }`,
})
class InventoryComponent {
  s = inject(Store);
  saved = "";
  update(
    v: { sku: string; stock: number; price: number },
    price: string,
    stock: string,
  ) {
    v.price = Number(price);
    v.stock = Number(stock);
    this.s.save();
    this.saved = v.sku;
  }
}
@Component({
  template: `<h2>Customers</h2>
    @for (u of customers; track u.email) {
      <div class="row item">
        {{ u.name }}<span>{{ u.email }}</span>
      </div>
    } @empty {
      <p>No customers registered.</p>
    }`,
})
class CustomersComponent {
  customers = inject(Store).users.filter((u) => !u.admin);
}
export const ADMIN_ROUTES: Routes = [
  { path: "", redirectTo: "orders", pathMatch: "full" },
  { path: "orders", component: AdminOrdersComponent },
  { path: "inventory", component: InventoryComponent },
  { path: "customers", component: CustomersComponent },
];
