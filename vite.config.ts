import path from "path"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Proxy для локальной разработки — решает CORS
  server: {
    proxy: {
      "/api/v1": {
        target: "https://app.tablecrm.com",
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
