# Tests

Requires Java 27, Maven, and Node.js 22 or newer supported by Angular 20.

```sh
npm ci --prefix frontend
mvn verify
npm test --prefix frontend
(cd frontend && npx playwright install chromium)
npm run test:e2e --prefix frontend
```

`mvn test` runs backend unit tests only. `mvn verify` also runs `*IT` suites
through Failsafe. `npm run test:watch --prefix frontend` watches frontend tests.

## Coverage

| Layer | Scope |
| --- | --- |
| Backend unit | User state and lifecycle callbacks, all roles, DTO validation, response mapping, exceptions, registration service, controller delegation, user details and lookup, password encoder |
| Backend integration | Full application context, repository lookups, generated IDs, constraints, lifecycle callbacks, optimistic version increments, registration persistence and real password encoding |
| Backend HTTP end-to-end | Real embedded server, registration, duplicate and invalid requests, CSRF, session login/profile/logout, bad credentials, disabled/locked accounts, anonymous/customer/admin authorization |
| Frontend unit and integration | Store cart/order behavior and persistence, HTTP authentication sequencing and failures, guards, auth forms and wrappers, artwork, product grid, home/catalogue/product views, cart/checkout, account/orders, layouts, admin orders/inventory/customers, lazy routing and missing pages |
| Browser end-to-end | Real Angular and Spring servers: registration, invalid and valid login, variant selection, cart quantity and reload persistence, checkout/order history, logout, protected route return destinations, catalogue filtering and missing pages |

The main application classes are exercised through context startup and browser
bootstrap. Records, enums, configuration and layout classes are covered through
the behavior that uses them; each class does not need a separate suite at every layer.

## Isolation and limits

Backend tests use H2 in PostgreSQL compatibility mode with Hibernate-generated
schemas. Explicit test datasource settings override development configuration;
they never connect to the configured development PostgreSQL database. Transactional integration tests roll back their data; HTTP
tests use unique emails and a separate in-memory database. These tests do not
validate `database/schema.sql` or PostgreSQL-specific migration behavior.

Frontend tests use Angular TestBed, Vitest and jsdom with the real router and
mock HTTP responses. Browser tests use Chromium and real HTTP authentication;
there are no mocked API routes. Each browser test has its own cookies and local
storage. Product, inventory and order data remain the application's existing
browser-local demo data.

Playwright starts and stops both servers automatically. Ports 8080 and 4201
must be available; existing servers are deliberately not reused. Its backend
runs with `spring-boot.run.testClasspath=all`, the `test` profile, and an
explicit `spring.config.location=classpath:/application-test.properties`.
This excludes development configuration and fails startup if the test resource
is missing, rather than falling back to PostgreSQL.
Both servers pipe their output to Playwright so CI includes startup failures.
Browser traces are retained in `frontend/test-results/` on failure.

Catalogue and admin/inventory API controllers do not exist yet. HTTP tests
check that permitted requests reach a 404 and forbidden requests return 401/403;
they do not imply those APIs have been implemented.

Reports: `target/surefire-reports/` and `target/failsafe-reports/`.
CI runs all three test commands and uploads reports and browser failure traces.
