import fs from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const pkg = JSON.parse(
  fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { version: string };

export default defineConfig({
  base: process.env.PREVIEW_BASE_PATH ?? "/",
  root: import.meta.dirname,
  define: {
    __UI_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5174,
  },
});
