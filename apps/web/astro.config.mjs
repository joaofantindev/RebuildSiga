/** @type {import('astro').AstroUserConfig} */
export default {
  output: 'static',
  server: { port: 4321 },
  vite: {
    envPrefix: ['PUBLIC_', 'API_'],
  },
};
