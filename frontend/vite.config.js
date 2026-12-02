import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command }) => {
  // Ensure `vite build` always bundles production React even if NODE_ENV=development is set in hosting env vars
  if (command === 'build') {
    process.env.NODE_ENV = 'production';
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    define: command === 'build'
      ? { 'process.env.NODE_ENV': JSON.stringify('production') }
      : undefined,
    server: {
      port: 5173,
      host: true,
      hmr: {
        clientPort: 5173,
      },
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true
        }
      }
    }
  };
});

