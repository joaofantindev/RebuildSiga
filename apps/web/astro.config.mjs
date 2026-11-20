import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  server: { port: 4321 },
  vite: {
    define: {
      'process.env.API_READ_URL': JSON.stringify(
        process.env.API_READ_URL ?? 'http://localhost:8000',
      ),
    },
  },
});
