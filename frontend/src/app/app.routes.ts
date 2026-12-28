import { Routes } from "@angular/router";
import { authGuard, adminGuard } from "./store";
import {
  AdminLayoutComponent,
  AuthLayoutComponent,
  StorefrontLayoutComponent,
  NotFoundComponent,
} from "./layouts";
import { LoginComponent, RegisterComponent } from "./auth";
import { HomeComponent } from "./shop";
import { CartComponent, CheckoutComponent } from "./cart";
export const routes: Routes = [
  {
    path: "admin",
    component: AdminLayoutComponent,
    canActivate: [authGuard, adminGuard],
    loadChildren: () =>
      import("./features/admin/admin.routes").then((m) => m.ADMIN_ROUTES),
  },
  {
    path: "",
    component: AuthLayoutComponent,
    canMatch: [
      (_, segments) => ["login", "register"].includes(segments[0]?.path),
    ],
    children: [
      {
        path: "login",
        component: LoginComponent,
      },
      {
        path: "register",
        component: RegisterComponent,
      },
    ],
  },
  {
    path: "",
    component: StorefrontLayoutComponent,
    children: [
      {
        path: "",
        component: HomeComponent,
      },
      {
        path: "products",
        loadChildren: () =>
          import("./features/catalogue/catalogue.routes").then(
            (m) => m.CATALOGUE_ROUTES,
          ),
      },
      {
        path: "cart",
        component: CartComponent,
      },
      {
        path: "checkout",
        component: CheckoutComponent,
        canActivate: [authGuard],
      },
      {
        path: "account",
        canActivate: [authGuard],
        loadChildren: () =>
          import("./features/account/account.routes").then(
            (m) => m.ACCOUNT_ROUTES,
          ),
      },
    ],
  },
  {
    path: "**",
    component: NotFoundComponent,
  },
];
