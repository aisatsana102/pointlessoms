import { Routes } from "@angular/router";
import { CatalogueComponent, ProductComponent } from "../../shop";
export const CATALOGUE_ROUTES: Routes = [
  { path: "", component: CatalogueComponent },
  { path: ":id", component: ProductComponent },
];
