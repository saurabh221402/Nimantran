import { defineConfig } from 'vite';

const server = 'http://localhost:8787';
// The server refuses writes from other origins, so the dev proxy presents itself as the server's own page.
const proxy = { target: server, changeOrigin: true, headers: { origin: server } };

export default defineConfig({
  server: { port: 5173, proxy: { '/api': proxy, '/p': proxy } },
  build: { target: 'es2022', assetsInlineLimit: 0 },
});
