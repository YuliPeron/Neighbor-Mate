import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path'
import base44 from '@base44/vite-plugin'

export default defineConfig({
  plugins: [react(), base44()],
  resolve: {
    alias: {
      // כאן אנחנו מגדירים ש-@ שווה לנתיב של תיקיית src
      "@": path.resolve(__dirname, "./src"),
    },
  },
})