import { bootstrapApplication } from "@angular/platform-browser";
import { Component } from "@angular/core";
import {
  provideRouter,
  RouterOutlet,
  withInMemoryScrolling,
} from "@angular/router";
import { routes } from "./app/app.routes";

@Component({
  selector: "app-root",
  imports: [RouterOutlet],
  template: "<router-outlet />",
})
class App {}
bootstrapApplication(App, {
  providers: [
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: "top" }),
    ),
  ],
}).catch(console.error);
