import { bootstrapApplication } from "@angular/platform-browser";
import { Component, inject, provideAppInitializer } from "@angular/core";
import { provideHttpClient } from "@angular/common/http";
import {
  provideRouter,
  RouterOutlet,
  withInMemoryScrolling,
} from "@angular/router";
import { catchError, firstValueFrom, of } from "rxjs";
import { Store } from "./app/store";
import { routes } from "./app/app.routes";

@Component({
  selector: "app-root",
  imports: [RouterOutlet],
  template: "<router-outlet />",
})
class App {}
bootstrapApplication(App, {
  providers: [
    provideHttpClient(),
    provideAppInitializer(() =>
      firstValueFrom(
        inject(Store)
          .refreshSession()
          .pipe(catchError(() => of(undefined))),
      ),
    ),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: "top" }),
    ),
  ],
}).catch(console.error);
