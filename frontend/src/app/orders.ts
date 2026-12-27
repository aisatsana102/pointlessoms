import { Component, inject, Input } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { CurrencyPipe } from "@angular/common";
import { Store } from "./store";
@Component({
  selector: "order-list",
  imports: [FormsModule, CurrencyPipe],
  template: ` <h2>Orders</h2>
    @for (o of orders; track o.id) {
      <section class="panel">
        <div class="row">
          <strong>#{{ o.id }} · {{ o.status }}</strong
          >{{ o.total | currency }}
        </div>
        <p>{{ o.email }} · {{ o.address }}</p>
        @for (i of o.items; track i.sku) {
          <p>{{ i.quantity }} × {{ i.name }} · {{ i.price | currency }} each</p>
        }
        @if (admin && s.user?.admin) {
          <div class="tabs">
            <select
              aria-label="Order status"
              [(ngModel)]="o.status"
              (ngModelChange)="s.save()"
            >
              @for (
                status of ["Processing", "Shipped", "Delivered"];
                track status
              ) {
                <option>{{ status }}</option>
              }
            </select>
            <input
              placeholder="Tracking number"
              aria-label="Tracking number"
              [(ngModel)]="o.tracking"
              (ngModelChange)="s.save()"
            />
          </div>
        } @else if (o.tracking) {
          <p>Tracking · {{ o.tracking }}</p>
        }
      </section>
    } @empty {
      <p>No orders yet.</p>
    }`,
})
export class OrdersComponent {
  s = inject(Store);
  @Input() admin = false;
  get orders() {
    return this.s.orders.filter(
      (o) =>
        (this.admin && this.s.user?.admin) || o.email === this.s.user?.email,
    );
  }
}
