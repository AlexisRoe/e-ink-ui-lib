/// <reference types="vitest/config" />
import { globSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import dts from "vite-plugin-dts";

/** File extension per output format. */
const EXTENSIONS = { es: "js", cjs: "cjs" } as const;

/**
 * Output with one file per source module, so a consumer's bundler drops every component that is not
 * imported. npm leaves out directories called `node_modules`, so bundled dependencies go to `vendor`.
 */
const perModule = (format: keyof typeof EXTENSIONS) => ({
  format,
  preserveModules: true,
  preserveModulesRoot: "src",
  entryFileNames: ({ name }: { name: string }) =>
    `${name.replaceAll("node_modules", "vendor")}.${EXTENSIONS[format]}`,
});

/**
 * Copies the tokens and each component's stylesheet to `dist/css`, for apps that do not want the
 * fonts and the global reset of `style.css`.
 */
const copyStyles: Plugin = {
  name: "copy-styles",
  apply: "build",
  generateBundle(options) {
    if (options.format !== "es") return;

    const components = resolve(import.meta.dirname, "src/components");

    for (const file of globSync("*/{*.component,tokens}.css", { cwd: components })) {
      this.emitFile({
        type: "asset",
        fileName: `css/${basename(file).replace(".component", "")}`,
        source: readFileSync(join(components, file)),
      });
    }
  },
};

export default defineConfig({
  experimental: {
    // Fonts are emitted as files next to dist/index.css instead of base64 data URIs.
    renderBuiltUrl: (filename, { type }) => (type === "asset" ? `./${filename}` : undefined),
  },
  plugins: [
    react(),
    copyStyles,
    dts({
      include: ["src"],
      exclude: ["src/**/*.test.ts", "src/**/*.test.tsx", "src/**/*.stories.tsx"],
      insertTypesEntry: true,
    }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.ts"),
        testing: resolve(import.meta.dirname, "src/testing/index.ts"),
      },
      cssFileName: "index",
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime", "@testing-library/react"],
      output: [perModule("es"), perModule("cjs")],
    },
    sourcemap: true,
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    css: true,
    pool: "vmThreads",
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
    },
  },
});
