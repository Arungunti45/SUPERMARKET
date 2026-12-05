import path from 'path'
import { fileURLToPath } from 'url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, path.resolve(__dirname, '..'), 'VITE_')
  const localEnv = loadEnv(mode, __dirname, 'VITE_')
  const merged = { ...rootEnv, ...localEnv }

  return {
    plugins: [react()],
    optimizeDeps: {
      include: ['recharts'],
    },
    define: Object.fromEntries(
      Object.entries(merged).map(([k, v]) => [`import.meta.env.${k}`, JSON.stringify(v)])
    ),
  }
})


