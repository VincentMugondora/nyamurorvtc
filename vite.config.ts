import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import { PAGE_SEO, SITE_URL, type Page } from './src/seo'

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Generates static HTML entrypoints for each public route (e.g. dist/courses/index.html)
 * with route-specific title, meta description, canonical URL, Open Graph, and Twitter tags
 * so search crawlers and social link previews read accurate metadata without running JS.
 */
function perRouteSeoHtml(): Plugin {
  let outDir = 'dist'
  return {
    name: 'per-route-seo-html',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const indexPath = path.resolve(outDir, 'index.html')
      if (!fs.existsSync(indexPath)) return

      const baseHtml = fs.readFileSync(indexPath, 'utf8')
      const routes = (Object.keys(PAGE_SEO) as Page[]).filter((page) => page !== 'home')

      for (const page of routes) {
        const seo = PAGE_SEO[page]
        const canonicalUrl = `${SITE_URL}${seo.path}`
        let html = baseHtml
        html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`)
        html = html.replace(
          /<meta name="description" content="[^"]*"\s*\/>/,
          `<meta name="description" content="${escapeAttr(seo.description)}" />`,
        )
        html = html.replace(
          /<link rel="canonical" href="[^"]*"\s*\/>/,
          `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
        )
        html = html.replace(
          /<meta property="og:url" content="[^"]*"\s*\/>/,
          `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
        )
        html = html.replace(
          /<meta property="og:title" content="[^"]*"\s*\/>/,
          `<meta property="og:title" content="${escapeAttr(seo.title)}" />`,
        )
        html = html.replace(
          /<meta property="og:description" content="[^"]*"\s*\/>/,
          `<meta property="og:description" content="${escapeAttr(seo.description)}" />`,
        )
        html = html.replace(
          /<meta property="og:image" content="[^"]*"\s*\/>/,
          `<meta property="og:image" content="${escapeAttr(seo.ogImage)}" />`,
        )
        html = html.replace(
          /<meta property="og:image:alt" content="[^"]*"\s*\/>/,
          `<meta property="og:image:alt" content="${escapeAttr(seo.ogImageAlt)}" />`,
        )
        html = html.replace(
          /<meta name="twitter:title" content="[^"]*"\s*\/>/,
          `<meta name="twitter:title" content="${escapeAttr(seo.title)}" />`,
        )
        html = html.replace(
          /<meta name="twitter:description" content="[^"]*"\s*\/>/,
          `<meta name="twitter:description" content="${escapeAttr(seo.description)}" />`,
        )
        html = html.replace(
          /<meta name="twitter:image" content="[^"]*"\s*\/>/,
          `<meta name="twitter:image" content="${escapeAttr(seo.ogImage)}" />`,
        )

        const routeDir = path.resolve(outDir, page)
        fs.mkdirSync(routeDir, { recursive: true })
        fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf8')
      }
    },
  }
}

// Vite config — https://vitejs.dev/config/
export default defineConfig({
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    perRouteSeoHtml(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: parseInt(process.env.PORT || '8443'),
  },
  preview: {
    host: '0.0.0.0',
    port: parseInt(process.env.PORT || '8443'),
  },
})
