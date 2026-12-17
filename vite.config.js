import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' supaya app boleh dibuka dari mana-mana folder (pratonton & Netlify)
export default defineConfig({ base: './', plugins: [react()] })
