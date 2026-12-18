import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "visual-classroom",
    compatibilityDate: "2026-12-18",
    domains: ["learn.yh521.top"],
    workersDev: false,
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "single-page-application",
    },
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
  },
});
