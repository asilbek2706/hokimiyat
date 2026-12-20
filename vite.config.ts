import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      "@": fileURLToPath(
        new URL("./src", import.meta.url),
      ),
    },
  },

  server: {
    port: 5173,
    strictPort: true,

    proxy: {
      "/api": {
        target: "https://api-hokimyat.agropulse.uz",
        changeOrigin: true,
        secure: true,
      },
    },
  },

  preview: {
    port: 4173,
  },

  build: {
    sourcemap: false,
  },
});
