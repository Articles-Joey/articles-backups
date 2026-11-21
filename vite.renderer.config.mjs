import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config
// export default defineConfig({});

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            "/api": "http://127.0.0.1:3000",
        },
    },
    resolve: {
        alias: {
            "@": path.resolve(import.meta.dirname, "./src"), // Maps '@' to the 'src' directory
        },
    },
});
