import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    css: true,
    maxWorkers: 4,
    fakeTimers: {toFake: ['setTimeout','clearTimeout','setInterval','clearInterval','Date']},
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"]
  }
});
