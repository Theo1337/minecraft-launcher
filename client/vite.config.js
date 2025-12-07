import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  base: "./", // Important for Electron to load assets correctly in production build
  build: {
    outDir: "../build", // Output React build files to a 'build' folder in the root
  },
  server: {
    port: 3000, // Ensure this matches the port in main.js
  },
});
