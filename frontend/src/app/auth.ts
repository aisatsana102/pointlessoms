import { Component, inject, Input } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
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
    @if (register) {
      <label
        >First name<input
          required
          pattern=".*\\S.*"
          maxlength="50"
          name="firstName"
          [(ngModel)]="firstName"
      /></label>
      <label
        >Last name<input
          required
          pattern=".*\\S.*"
          maxlength="50"
          name="lastName"
          [(ngModel)]="lastName"
      /></label>
      <p>Use at least 12 characters for your password.</p>
    }
    <label
      >Email<input
        required
        email
        type="email"
        maxlength="254"
        name="email"
        [(ngModel)]="email"
    /></label>
    <label
      >Password<input
        required
        type="password"
        [minlength]="register ? 12 : 1"
        [autocomplete]="register ? 'new-password' : 'current-password'"
        name="password"
        [(ngModel)]="password"
    /></label>
    <p role="alert">{{ error }}</p>
    <p role="status">{{ success }}</p>
    <button [disabled]="form.invalid || pending || !!success">
      {{ pending ? "Please wait…" : register ? "Create account" : "Sign in" }}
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
  </form>`,
})
export class Auth {
  @Input() register = false;
  s = inject(Store);
  http = inject(HttpClient);
  url = inject(ActivatedRoute).snapshot.queryParams["returnUrl"] ?? "";
  firstName = "";
  lastName = "";
  password = "";
  email = "";
  error = "";
  success = "";
  pending = false;
  submit() {
    if (this.pending || this.success) return;
    this.error = "";
    const email = this.email.toLowerCase().trim();
    if (this.register) {
      this.pending = true;
      this.http
        .post<void>("/api/v1/auth/register", {
          firstName: this.firstName.trim(),
          lastName: this.lastName.trim(),
          email,
          password: this.password,
        })
        .subscribe({
          next: () => {
            this.pending = false;
            this.password = "";
            this.success = "Account created successfully. You can now sign in.";
          },
          error: (response: HttpErrorResponse) => {
            this.pending = false;
            this.error =
              response.status === 409
                ? "Email already registered."
                : response.status === 400
                  ? "Check your details and use a password of at least 12 characters."
                  : "Registration failed. Please try again and check that the backend is running.";
          },
        });
      return;
    }
    this.pending = true;
    this.s.login(email, this.password, this.url).subscribe({
      next: () => {
        this.pending = false;
        this.password = "";
      },
      error: (response: HttpErrorResponse) => {
        this.pending = false;
        this.error =
          response.status === 401
            ? "Invalid email or password, or account unavailable."
            : "Sign-in failed. Please try again and check that the backend is running.";
      },
    });
  }
}
@Component({ imports: [Auth], template: "<demo-auth/>" })
export class LoginComponent {}
@Component({ imports: [Auth], template: '<demo-auth [register]="true"/>' })
export class RegisterComponent {}
