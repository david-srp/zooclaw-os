import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// SINGLEFILE=1 → inline all JS/CSS into one index.html (for page.yesy.site KV hosting).
// Default → normal multi-file build (for Cloudflare Pages, etc.).
const singlefile = process.env.SINGLEFILE === '1'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), ...(singlefile ? [viteSingleFile()] : [])],
})
