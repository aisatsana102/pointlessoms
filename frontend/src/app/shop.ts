import { Component, inject, Input } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { CurrencyPipe } from "@angular/common";
import { Product, Store } from "./store";
import { Art } from "./art";
@Component({
  selector: "product-grid",
  imports: [RouterLink, Art, CurrencyPipe],
  template: ` <section class="grid">
    @for (p of products; track p.id) {
      <a [routerLink]="['/products', p.id]"
        ><product-art [id]="p.id" />
        <div class="row">
          <strong>{{ p.name }}</strong
          >{{ p.variants[0].price | currency }}
        </div>
        <small
          >{{ p.category }} ·
          {{ p.variants.some(inStock) ? "2 finishes" : "Sold out" }}</small
        ></a
      >
    } @empty {
      <p>No matching products.</p>
    }
  </section>`,
})
export class Grid {
  @Input() products: Product[] = [];
  inStock = (v: { stock: number }) => v.stock > 0;
}
@Component({
  imports: [Grid, RouterLink, Art],
  template: ` <section class="hero">
      <div>
        <small>POINTLESS AUDIO / STUDIO ONE</small>
        <h1>Room for<br />sound<span>.</span></h1>
        <p>Compact stereo speakers for everyday listening.</p>
        <a class="btn" routerLink="/products/1">Explore Studio One　↗</a>
      </div>
      <product-art />
    </section>
    <div class="row">
      <h2>Featured gear</h2>
      <a routerLink="/products">Shop all　→</a>
    </div>
    <product-grid [products]="s.products" />`,
})
export class HomeComponent {
  s = inject(Store);
}
@Component({
  imports: [Grid, FormsModule],
  template: ` <h1>Shop all</h1>
    <div class="tabs">
      <input
        type="search"
        placeholder="Search products"
        aria-label="Search products"
        [(ngModel)]="q"
      /><select aria-label="Category" [(ngModel)]="category">
        @for (c of categories; track c) {
          <option>{{ c }}</option>
        }
      </select>
    </div>
    <product-grid [products]="filtered" />`,
})
export class CatalogueComponent {
  s = inject(Store);
  q = "";
  category = "All categories";
  categories = [
    this.category,
    ...new Set(this.s.products.map((p) => p.category)),
  ];
  get filtered() {
    return this.s.products.filter(
      (p) =>
        (this.category === this.categories[0] ||
          this.category === p.category) &&
        p.name.toLowerCase().includes(this.q.trim().toLowerCase()),
    );
  }
}
@Component({
  imports: [RouterLink, Art, CurrencyPipe],
  template: ` <a routerLink="/products">← Shop all</a>
    @if (product; as p) {
      <div class="split">
        <product-art [id]="p.id" [clay]="index === 1" />
        <section>
          <small>{{ p.category }}</small>
          <h1>{{ p.name }}</h1>
          <p>{{ p.description }}</p>
          @let v = p.variants[index];
          <h2>{{ v.price | currency }}</h2>
          <div class="tabs">
            @for (option of p.variants; track option.sku) {
              <button
                class="light"
                [class.active]="index === $index"
                (click)="index = $index"
              >
                {{ option.color }}
              </button>
            }
          </div>
          <button
            [disabled]="!v.stock || limit(v.sku, v.stock)"
            (click)="s.change(v.sku, 1); added = true"
          >
            {{
              !v.stock
                ? "Sold out"
                : limit(v.sku, v.stock)
                  ? "All available units in cart"
                  : "Add to cart"
            }}
          </button>
          @if (added) {
            <p role="status">
              Added to cart. <a routerLink="/cart">View cart →</a>
            </p>
          }
        </section>
      </div>
    } @else {
      <h1>Product unavailable</h1>
    }`,
})
export class ProductComponent {
  s = inject(Store);
  index = 0;
  added = false;
  id = Number(inject(ActivatedRoute).snapshot.params["id"]);
  product = this.s.products.find((p) => p.id === this.id);
  limit(sku: string, stock: number) {
    return this.s.cart.some((l) => l.sku === sku && l.quantity >= stock);
  }
}
