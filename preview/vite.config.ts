import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  base: process.env.PREVIEW_BASE_PATH ?? "/",
  root: path.resolve(__dirname),
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5174,
  },
});
