import { defineConfig } from "tsup";

export default defineConfig({
  // Keep markdown deps external so bundlers resolve their browser exports.
  onSuccess: "node scripts/generate-third-party-notices.mjs"
});
