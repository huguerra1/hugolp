import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './', // funciona em /hugolp/ no GitHub Pages e na raiz local
  plugins: [react(), tailwindcss()],
  // o Three (WebGPU + TSL) fica num pacote à parte, carregado depois do texto
  build: { chunkSizeWarningLimit: 1200 },
})
