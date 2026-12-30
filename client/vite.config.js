import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // The page calls /api on its own address, and Vite passes those calls to the server.
  server: { proxy: { "/api": "http://127.0.0.1:3000" } },
});
