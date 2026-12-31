import { execFileSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { content } from './content-plugin.js'

/** "owner/name" of the GitHub repository this folder came from, which the editor at /admin saves to. */
function repository() {
  try {
    const url = execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    return url.trim().match(/github\.com[:/](.+?)(?:\.git)?\/?$/)?.[1] ?? ''
  } catch {
    return ''
  }
}

export default defineConfig({
  plugins: [content(), react()],
  define: { __REPOSITORY__: JSON.stringify(repository()) },
  build: { rolldownOptions: { input: ['index.html', 'admin/index.html'] } },
})
