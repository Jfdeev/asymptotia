import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Caminhos relativos para o build funcionar no GitHub Pages e offline.
  base: './',
  build: {
    outDir: 'dist',
    // Phaser sozinho passa de 1 MB; o aviso padrão (500 kB) não é útil aqui.
    chunkSizeWarningLimit: 2000,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
