import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
    plugins: [vue()],
    server: {
        proxy: {
            "/users": {
                target: "http://localhost:4000",
                changeOrigin: true,
            },
            "/products": {
                target: "http://localhost:4000",
                changeOrigin: true,
            },
            "/cart": {
                target: "http://localhost:4000",
                changeOrigin: true,
            },
            "/orders": {
                target: "http://localhost:4000",
                changeOrigin: true,
            },
            "/examples": {
                target: "http://localhost:4000",
                changeOrigin: true,
            },
        },
    },
});
