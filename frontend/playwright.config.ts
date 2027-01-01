import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: 1,
  timeout: 90000,
  expect: { timeout: 15000 },
  use: { baseURL: "http://127.0.0.1:4201", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command:
        "mvn --batch-mode --no-transfer-progress spring-boot:run -Dspring-boot.run.testClasspath=all -Dspring-boot.run.profiles=test -Dspring-boot.run.arguments=--spring.config.location=classpath:/application-test.properties",
      cwd: "..",
      url: "http://localhost:8080/api/v1/auth/csrf",
      timeout: 120000,
      reuseExistingServer: false,
      stdout: "pipe",
      stderr: "pipe",
    },
    {
      command: "npm start -- --host 127.0.0.1 --port 4201",
      url: "http://127.0.0.1:4201",
      timeout: 120000,
      reuseExistingServer: false,
      stdout: "pipe",
      stderr: "pipe",
    },
  ],
});
