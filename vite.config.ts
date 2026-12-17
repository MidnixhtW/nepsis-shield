import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import { version } from "./package.json";

// The heading and body faces (Latin, upright) start downloading with the page instead of after the stylesheet is read,
// so the text does not swap faces late. Their file names carry a hash, so the links are added after the build.
const PRELOAD_FONTS = [/alegreya-latin-wght-normal-[\w-]+\.woff2$/, /atkinson-hyperlegible-next-latin-wght-normal-[\w-]+\.woff2$/];

function preloadFonts(): Plugin {
  return {
    name: "preload-fonts",
    transformIndexHtml: {
      order: "post",
      handler(_html, context) {
        if (!context.bundle) return [];
        const files = Object.keys(context.bundle).filter((file) => PRELOAD_FONTS.some((pattern) => pattern.test(file)));
        return files.map((file) => ({
          tag: "link",
          attrs: { rel: "preload", as: "font", type: "font/woff2", href: `/${file}`, crossorigin: "" },
          injectTo: "head" as const,
        }));
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), preloadFonts()],
  build: {
    rollupOptions: {
      output: {
        // Libraries change far less often than the app, so they get their own long-lived files: a deploy that only
        // touches app code leaves these cached (in the browser and the offline service worker), and they download in
        // parallel with the app code on a first visit.
        manualChunks(id: string) {
          if (!id.includes("node_modules")) return undefined;
          // The select menu and the slider serve only a few screens (Settings, the Bible, the reader), so they stay with
          // those screens' code instead of loading on every page with the shared UI library.
          if (/node_modules[\\/]@radix-ui[\\/]react-(select|slider)[\\/]/.test(id)) return undefined;
          if (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return "vendor-react";
          if (/node_modules[\\/](react-router|@remix-run)[\\/]/.test(id)) return "vendor-router";
          if (/node_modules[\\/](@radix-ui|@floating-ui|react-remove-scroll|react-remove-scroll-bar|react-style-singleton|use-callback-ref|use-sidecar|aria-hidden|get-nonce)[\\/]/.test(id)) return "vendor-ui";
          if (/node_modules[\\/](@tanstack|date-fns|clsx|class-variance-authority|sonner)[\\/]/.test(id)) return "vendor-utils";
          return undefined;
        },
      },
    },
  },
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
