import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // local dev: `npm run dev` (Vite :5173) + `node server.mjs` (API :3000)
    proxy: { "/api": "http://localhost:3000" },
  },
});
