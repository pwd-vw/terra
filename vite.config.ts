import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { cloudflare } from '@cloudflare/vite-plugin'

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: tag => tag === 'bs4u-footer',
        },
      },
    }),
    cloudflare(),   // handles Worker integration + CF bindings
  ],
})