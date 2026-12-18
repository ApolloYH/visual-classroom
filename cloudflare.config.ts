import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "visual-classroom",
    entrypoint,
    compatibilityDate: "2026-12-18",
    domains: ["learn.yh521.top"],
    workersDev: false,
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        id: "365655aa-a5d4-448a-a16e-dc96ef43252a",
        name: "visual-classroom-db",
      }),
    },
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
  },
});
