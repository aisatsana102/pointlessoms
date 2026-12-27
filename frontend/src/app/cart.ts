import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { CurrencyPipe } from "@angular/common";
import { Store } from "./store";
import { Art } from "./art";
@Component({
  imports: [Art, RouterLink, CurrencyPipe],
  template: ` <h1>Your cart</h1>
    @for (l of s.lines; track l.sku) {
      <div class="row item">
        <a [routerLink]="['/products', l.product.id]"
          ><product-art
            [id]="l.product.id"
            [clay]="l.variant.color === 'Clay'"
          />{{ l.product.name }} · {{ l.variant.color }}</a
        >
        <div class="tabs">
          <button aria-label="Decrease quantity" (click)="s.change(l.sku, -1)">
            −</button
          >{{ l.quantity
          }}<button
            aria-label="Increase quantity"
            [disabled]="l.quantity >= l.variant.stock"
            (click)="s.change(l.sku, 1)"
          >
            +</button
          ><button class="light" (click)="s.change(l.sku, -l.quantity)">
            Remove
          </button>
        </div>
        <strong>{{ l.quantity * l.variant.price | currency }}</strong>
        @if (l.quantity > l.variant.stock) {
          <p>Only {{ l.variant.stock }} available. Adjust quantity.</p>
        }
      </div>
    } @empty {
      <p>Your cart is empty.</p>
    }
    @if (s.count) {
      <h2>Total {{ s.total | currency }}</h2>
    }
    <div class="tabs">
      @if (s.available) {
        <a routerLink="/checkout" class="btn">Checkout →</a>
      }
      <a routerLink="/products">Continue shopping</a>
    </div>`,
})
export class CartComponent {
  s = inject(Store);
}
@Component({
  imports: [RouterLink, FormsModule, CurrencyPipe],
  template: ` <h1>Checkout</h1>
    @if (s.available) {
      <div class="split">
        <form
          class="panel"
          #form="ngForm"
          (ngSubmit)="form.valid && s.place(address.trim())"
        >
          <h2>Delivery</h2>
          <p>{{ s.user?.name }} · {{ s.user?.email }}</p>
          <label
            >Full shipping address<input
              required
              pattern=".*\\S.*"
              name="address"
              [(ngModel)]="address"
              placeholder="Street, city, state and postcode"
          /></label>
          <p>
            Use a fictional address. This demo saves orders on this device. No
            payment will be taken.
          </p>
          <button [disabled]="form.invalid">Place demo order</button>
        </form>
        <div>
          <h2>Summary</h2>
          @for (l of s.lines; track l.sku) {
            <p class="row">
              {{ l.quantity }} × {{ l.product.name }} · {{ l.variant.color }}
              <strong>{{ l.quantity * l.variant.price | currency }}</strong>
            </p>
          }
          <p>Free shipping</p>
          <h2>Total {{ s.total | currency }}</h2>
        </div>
      </div>
    }
    <a routerLink="/cart">← Back to cart</a>`,
})
export class CheckoutComponent {
  s = inject(Store);
  address = "";
}
