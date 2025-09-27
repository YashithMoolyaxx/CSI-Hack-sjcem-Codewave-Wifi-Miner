import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
  // Preview config is used when running `vite preview` (e.g., on Render Web Service)
  // It must bind to the external interface and the port that Render provides via $PORT
  preview: {
    host: true, // listen on all addresses
    port: Number(process.env.PORT) || 10000,
    // Allow your Render hostname to pass host checks
    allowedHosts: ["csi-hack-codewave-wifi-miner.onrender.com"],
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
