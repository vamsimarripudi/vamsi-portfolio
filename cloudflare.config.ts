import { defineConfig } from "cf/config";

// Account is intentionally not hardcoded. Use the intended personal Cloudflare account.
// No custom domain, cron trigger, production secret or paid resource is provisioned here.
export default defineConfig({
  worker: {
    name: "vamsi-portfolio-api",
    entrypoint: "./cloudflare/portfolio-worker.mjs",
    compatibilityDate: "2026-12-10",
    workersDev: true,
    observability: { enabled: true, traces: { enabled: true, headSamplingRate: 0.01 } }
  }
});
