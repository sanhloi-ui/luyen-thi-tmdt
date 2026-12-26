import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base "./" để chạy được cả ở gốc tên miền lẫn thư mục con của GitHub Pages
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
