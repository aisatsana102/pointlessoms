import { Component, inject, Input } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { Store } from "./store";
@Component({
  selector: "demo-auth",
  imports: [FormsModule, RouterLink],
  template: ` <form
    class="panel narrow"
    #form="ngForm"
    (ngSubmit)="form.valid && submit()"
  >
    <h1>{{ register ? "Register" : "Sign in" }}</h1>
    <p>
      Local demo only. Use fictional details. Anyone can sign in with a saved
      email.
    </p>
    @if (register) {
      <label
        >Name<input required pattern=".*\\S.*" name="name" [(ngModel)]="name"
      /></label>
    }
    <label
      >Email<input required email type="email" name="email" [(ngModel)]="email"
    /></label>
    <p role="alert">{{ error }}</p>
    <button [disabled]="form.invalid">
      {{ register ? "Create account" : "Sign in" }}
    </button>
    <p>
      <a
        [routerLink]="register ? '/login' : '/register'"
        queryParamsHandling="preserve"
        >{{
          register ? "Already registered? Sign in" : "Create an account →"
        }}</a
      >
    </p>
    @if (!register) {
      <button type="button" class="light" (click)="s.login(s.users[0], url)">
        Try admin demo
      </button>
    }
  </form>`,
})
export class Auth {
  @Input() register = false;
  s = inject(Store);
  url = inject(ActivatedRoute).snapshot.queryParams["returnUrl"] ?? "";
  name = "";
  email = "";
  error = "";
  submit() {
    const email = this.email.toLowerCase().trim();
    let user = this.s.users.find((u) => u.email === email);
    if (this.register) {
      if (user) {
        this.error = "Email already registered.";
        return;
      }
      user = { email, name: this.name.trim(), admin: false };
      this.s.users.push(user);
      this.s.save();
    }
    if (user) this.s.login(user, this.url);
    else this.error = "Create an account first.";
  }
}
@Component({ imports: [Auth], template: "<demo-auth/>" })
export class LoginComponent {}
@Component({ imports: [Auth], template: '<demo-auth [register]="true"/>' })
export class RegisterComponent {}
