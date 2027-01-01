import { TestBed } from "@angular/core/testing";
import { provideHttpClient } from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { provideRouter } from "@angular/router";
import { beforeEach, afterEach, describe, it, expect } from "vitest";
import { Auth, LoginComponent, RegisterComponent } from "./auth";

describe("Auth", () => {
  let auth: Auth;
  let http: HttpTestingController;
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    auth = TestBed.createComponent(Auth).componentInstance;
    http = TestBed.inject(HttpTestingController);
    auth.email = " ADA@Example.COM ";
    auth.password = "long-password-123";
    auth.firstName = " Ada ";
    auth.lastName = " Lovelace ";
  });
  afterEach(() => http.verify());

  it("normalizes registration, suppresses repeat submission and clears password on success", () => {
    auth.register = true;
    auth.submit();
    expect(auth.pending).toBe(true);
    auth.submit();
    const request = http.expectOne("/api/v1/auth/register");
    expect(request.request.body).toEqual({
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      password: "long-password-123",
    });
    request.flush(null);
    expect(auth.pending).toBe(false);
    expect(auth.password).toBe("");
    expect(auth.success).toContain("Account created");
    auth.submit();
    http.expectNone("/api/v1/auth/register");
  });

  it.each([
    [409, "Email already registered"],
    [400, "Check your details"],
    [503, "Registration failed"],
  ])("shows registration error %s", (status, message) => {
    auth.register = true;
    auth.submit();
    http
      .expectOne("/api/v1/auth/register")
      .flush(null, { status, statusText: "Error" });
    expect(auth.error).toContain(message);
    expect(auth.pending).toBe(false);
    expect(auth.success).toBe("");
  });

  it.each([
    [401, "Invalid email or password"],
    [503, "Sign-in failed"],
  ])("shows login error %s and permits retry", (status, message) => {
    auth.submit();
    http
      .expectOne("/api/v1/auth/csrf")
      .flush({ token: "token", headerName: "X-CSRF-TOKEN" });
    http
      .expectOne("/api/v1/auth/login")
      .flush(null, { status, statusText: "Error" });
    expect(auth.error).toContain(message);
    expect(auth.pending).toBe(false);
  });

  it.each([LoginComponent, RegisterComponent])(
    "renders auth wrappers and disables invalid submission",
    async (component) => {
      const fixture = TestBed.createComponent(component);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector("button").disabled).toBe(true);
      expect(fixture.nativeElement.querySelectorAll("input").length).toBe(
        component === RegisterComponent ? 4 : 2,
      );
    },
  );
});
