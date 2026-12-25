import { defineConfig } from 'vite';
// Ports sit beside Straits Run's (8795 and 8796) so both games can run at once.
export default defineConfig({ server: { port: 8797, strictPort: true, host: '127.0.0.1' }, build: { target: 'es2022', chunkSizeWarningLimit: 3500 },
  // The shared engine is plain ES modules: served as they are, so every import shares one copy of each module.
  optimizeDeps: { exclude: ['@thebooleanjulian/world'] } });
