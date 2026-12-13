import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { unitCss } from "./unit-css";

const unitCssPlugin = (): Plugin => ({
  name: "breakit-unit-css",
  enforce: "pre",
  transform(code, id) {
    if (!id.split("?")[0].endsWith(".u.css")) return null;
    return { code: unitCss(code), map: null };
  },
});

export default defineConfig({ plugins: [unitCssPlugin(), react()], build: { target: "es2022" } });
