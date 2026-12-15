// @ts-check
import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");

// Stop early with a clear message if a required value is missing
const requiredEnv = ["BASE_URL", "ADMIN_USERNAME", "ADMIN_PASSWORD"];
const missingEnv = requiredEnv.filter((name) => !process.env[name]);
if (missingEnv.length > 0) {
  throw new Error(
    `Missing env variables: ${missingEnv.join(", ")}. Add them to .env (see .env.example) or to GitHub secrets on CI.`,
  );
}

const sprint = process.env.SPRINT;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,

  // Daily runs: HTML only. With SPRINT set, also save reports/<sprint>/results.json
  reporter: sprint
    ? [["html"], ["json", { outputFile: `reports/${sprint}/results.json` }]]
    : "html",

  use: {
    baseURL: process.env.BASE_URL,
    trace: "on-first-retry",
  },

  projects: [{ name: "api" }],
});
