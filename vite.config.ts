import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, type PluginOption } from 'vite';

export default defineConfig(() => {
  const plugins: PluginOption[] = [react(), tailwindcss()];

  if (process.env.ANALYZE === 'true') {
    plugins.push(
      visualizer({
        filename: 'docs/bundle-stats.html',
        gzipSize: true,
        brotliSize: true,
        template: 'treemap',
      }) as PluginOption
    );
  }

  return {
    plugins,
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, 'src'),
        '@shared': path.resolve(import.meta.dirname, 'shared'),
      },
    },
    build: {
      modulePreload: {
        resolveDependencies(_filename, deps) {
          return deps.filter(
            (dep) =>
              !dep.includes('vendor-forms') &&
              !dep.includes('vendor-three') &&
              !dep.includes('vendor-r3f') &&
              !dep.includes('Abacus3DScene') &&
              !dep.includes('RubiksCube3DScene') &&
              !dep.includes('AdminPortalPage') &&
              !dep.includes('TeacherPortalPage') &&
              !dep.includes('StudentPortalPage') &&
              !dep.includes('ParentPortalPage')
          );
        },
      },
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router')
            ) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/@tanstack/react-query')) {
              return 'vendor-query';
            }
            if (id.includes('/three/')) {
              return 'vendor-three';
            }
            if (
              id.includes('node_modules/@react-three/') ||
              id.includes('node_modules/react-reconciler/')
            ) {
              return 'vendor-r3f';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
        },
      },
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
