import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config
// export default defineConfig({});

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'watch-server-changes',

      configureServer(server) {
        // Watch your backend server directory
        server.watcher.add('./routes/**/*');

        server.watcher.on('change', (file) => {

          console.log(`File changed: ${file}`);

          // Check if the modified file belongs to the server directory
          if (file.includes(`articles-backups\\routes\\`)) {
            console.log(`Server file changed: ${file}`);
            // Send a full page reload event to the browser
            server.hot.send({ type: 'full-reload' });
          }
        });
      },

    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'), // Maps '@' to the 'src' directory
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      // Redirects browser requests from http://127.0.0.1:5173/api to http://127.0.0.1:3000/api
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
