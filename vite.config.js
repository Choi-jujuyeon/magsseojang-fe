import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: Number(process.env.PORT) || 5173,
    proxy: Object.fromEntries(
      // 백엔드(Spring Boot, localhost:8080)로 프록시.
      // axios baseURL은 비워두고(같은 오리진) 아래 prefix만 백엔드로 넘긴다.
      ["/auth", "/user", "/me", "/friends", "/presence", "/talismans"].map(
        (prefix) => [prefix, { target: "http://localhost:8080", changeOrigin: true }]
      )
    ),
  },
});
