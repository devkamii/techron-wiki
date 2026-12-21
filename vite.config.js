import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// relative paths, so it works at devkamii.github.io/techron-wiki/ and anywhere else
export default defineConfig({ base: "./", plugins: [react()], build: { outDir: "docs", assetsInlineLimit: 0, chunkSizeWarningLimit: 1200 } });
