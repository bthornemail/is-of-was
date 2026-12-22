import { defineConfig } from "vite";
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  // root: "src/client", // Root for Vite
  // publicDir: 'src/client/public',
  // publicDir: 'src/public',
  build: {
    outDir: "../../dist/client", //"build"//"packages/client/dist"//"../../dist/client", // Output directory
  },
  server: {
    proxy: {
      "/api": "http://localhost:3000", // Proxy API requests to the server
    },
  },
  plugins: [tsconfigPaths()], // Automatically reads `tsconfig.json` paths
  resolve: {
    alias: {
      "@shared": "/home/main/Programs/boxglot" //"/src/shared", // Use shared code
    },
  },
});
