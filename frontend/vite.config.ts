import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type ProxyOptions, type UserConfig } from 'vite';

const config: UserConfig & { test: { environment: string; include: string[] } } = {
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@toolnest/shared': fileURLToPath(new URL('../shared/src/index.ts', import.meta.url)),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api/v1': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
        configure(proxy) {
          // Development proxy calls the local API; let its no-Origin server request pass CORS.
          proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'));
        },
      } satisfies ProxyOptions,
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
};

export default defineConfig(config);
