# Continuous integration

The GitHub Actions workflow runs on pushes, pull requests, and manual dispatches.
All four jobs run independently in `debian:bookworm` containers on Linux hosts.
The shared setup action installs Maven, Temurin Java 27 (matching `pom.xml`),
Node.js 22, and the locked frontend dependencies.

| Job | Checks |
| --- | --- |
| Build Project | Maven packaging with tests skipped, Angular production build |
| Run Linter | Checkstyle for backend sources and tests, ESLint for frontend TypeScript |
| Run formatter | Spotless for Java whitespace and final newlines, Prettier for frontend files |
| Run tests | JUnit unit tests, database integration and HTTP end-to-end tests; Angular component and router tests; Chromium browser journeys |

Build outputs, JUnit reports, and browser failure traces are uploaded as workflow artifacts.
See [TESTING.md](../TESTING.md) for test scope and isolation details.

Run the same checks locally with Java 27, Maven, and Node.js 22 installed:

```sh
npm ci --prefix frontend
mvn --batch-mode --no-transfer-progress -DskipTests package
npm run build --prefix frontend
mvn --batch-mode --no-transfer-progress checkstyle:check
npm run lint --prefix frontend
mvn --batch-mode --no-transfer-progress spotless:check
npm run format:check --prefix frontend
mvn --batch-mode --no-transfer-progress -DfailIfNoTests=true verify
npm test --prefix frontend
(cd frontend && npx playwright install --with-deps chromium)
npm run test:e2e --prefix frontend
```

To fix formatting, run `mvn spotless:apply` and `npm run format --prefix frontend`.
CI checks formatting without changing files.
