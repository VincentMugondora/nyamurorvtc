# nyamurorvtc

Official website for Nyamururo Vocational Training Centre (https://nyamurorovtc.co.zw) in Gokwe North, Zimbabwe.

- Designed by: Munyaradzi Mamu
- Developed by: [Zimnovate](https://zimnovate.co.zw), [vincentmugondora.com](https://vincentmugondora.com)

## Stack

- React 19, TypeScript 5.7+, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`)
- Deployed on Vercel with serverless form handling (`api/submit.js`) and SPA routing (`vercel.json`)

## Project Structure

- `index.html` - HTML shell with SEO metadata, Open Graph/Twitter tags, and JSON-LD structured data
- `src/main.tsx` - React entrypoint; imports `src/index.css` and mounts `src/App.tsx` into `#root`
- `src/App.tsx` - Primary application component, clean URL routing, and pages
- `src/seo.ts` - Per-page dynamic SEO metadata (title, description, canonical, Open Graph, Twitter)
- `src/index.css` - Global styles and Tailwind CSS v4 import
- `public/robots.txt` & `public/sitemap.xml` - Search engine crawling and sitemap files
- `vite.config.ts` - Vite configuration with React, Tailwind CSS v4, and `@` alias for `src`
- `vercel.json` - SPA rewrites and HTTP headers
- `package.json` - Project dependencies and scripts (`dev`, `build`, `preview`, `format`)
- `.mise.toml` - Toolchain versions for Node.js and pnpm

## Code Quality

- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.
