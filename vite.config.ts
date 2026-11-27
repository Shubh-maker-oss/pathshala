import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: 'automatic'
    }),
    tailwindcss()
  ],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
   css: {
        modules: {
            localsConvention: 'camelCase',
        },
    },
  // This is the key part for showing all errors
  server: {
    hmr: {
      overlay: true
    }
  },

  // Better error reporting for build process
  build: {
    rollupOptions: {
      onwarn(warning: any, warn: any) {
        // Show all warnings
        warn(warning)
      }
    }
  }
})