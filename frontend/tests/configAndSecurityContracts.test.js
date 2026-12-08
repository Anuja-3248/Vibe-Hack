import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  AI_CATEGORIES,
  AI_DEPARTMENTS,
  AI_PRIORITIES,
} from '../src/services/complaintDomain.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const FRONTEND_DIR = path.resolve(__dirname, '..')
const REPO_ROOT = path.resolve(FRONTEND_DIR, '..')

function collectSourceFiles(dir) {
  const files = []
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) {
      files.push(...collectSourceFiles(full))
    } else if (/\.(js|jsx)$/.test(entry)) {
      files.push(full)
    }
  }
  return files
}

test('vercel.json configures SPA catch-all rewrite for direct route navigation', () => {
  const vercelPath = path.join(FRONTEND_DIR, 'vercel.json')
  const config = JSON.parse(readFileSync(vercelPath, 'utf8'))

  assert.ok(Array.isArray(config.rewrites))
  assert.ok(
    config.rewrites.some(
      (rule) => rule.source === '/(.*)' && rule.destination === '/index.html',
    ),
  )
})

test('AppRoutes enables React.lazy code splitting and preserves role-protected portals', () => {
  const routesSource = readFileSync(
    path.join(FRONTEND_DIR, 'src/routes/AppRoutes.jsx'),
    'utf8',
  )

  assert.match(routesSource, /\blazy\(/)
  assert.match(routesSource, /<Suspense\b/)
  assert.match(routesSource, /allowedRoles=\{?\['student'\]\}?/)
  assert.match(routesSource, /allowedRoles=\{?\['admin'\]\}?/)
  assert.match(routesSource, /allowedRoles=\{?\['maintenance'\]\}?/)
})

test('.gitignore excludes env files, build outputs, and Supabase temp folder', () => {
  const gitignore = readFileSync(path.join(REPO_ROOT, '.gitignore'), 'utf8')
  for (const required of ['.env', '.env.*', '*.local', 'dist', 'supabase/.temp/']) {
    assert.ok(
      gitignore.includes(required),
      `Expected .gitignore to include "${required}"`,
    )
  }
})

test('frontend/src never references server secrets, Gemini keys, or direct Gemini URLs', () => {
  const srcFiles = collectSourceFiles(path.join(FRONTEND_DIR, 'src'))
  assert.ok(srcFiles.length > 20)

  const forbiddenPatterns = [
    /GEMINI_API_KEY/,
    /VITE_GEMINI/,
    /SUPABASE_SERVICE_ROLE_KEY/,
    /generativelanguage\.googleapis\.com/,
    /AIza[0-9A-Za-z_-]{20,}/,
  ]

  for (const file of srcFiles) {
    const content = readFileSync(file, 'utf8')
    for (const pattern of forbiddenPatterns) {
      assert.equal(
        pattern.test(content),
        false,
        `Forbidden secret pattern ${pattern} found in ${path.relative(FRONTEND_DIR, file)}`,
      )
    }
  }
})

test('frontend AI allowlists match the server-side analyze-complaint Edge Function', () => {
  const edgeFn = readFileSync(
    path.join(REPO_ROOT, 'supabase/functions/analyze-complaint/index.ts'),
    'utf8',
  )

  for (const category of AI_CATEGORIES) {
    assert.ok(edgeFn.includes(`'${category}'`), `Missing category "${category}" in Edge Function`)
  }
  for (const priority of AI_PRIORITIES) {
    assert.ok(edgeFn.includes(`'${priority}'`), `Missing priority "${priority}" in Edge Function`)
  }
  for (const dept of AI_DEPARTMENTS) {
    assert.ok(edgeFn.includes(`'${dept}'`), `Missing department "${dept}" in Edge Function`)
  }
})

test('index.html, shared layouts, and interactive UI enforce accessibility & motion guards', () => {
  const html = readFileSync(path.join(FRONTEND_DIR, 'index.html'), 'utf8')
  assert.match(html, /lang="en"/)
  assert.match(html, /name="description"/)
  assert.match(html, /name="viewport"/)

  const layoutFiles = [
    'src/layouts/PublicLayout.jsx',
    'src/layouts/DashboardLayout.jsx',
    'src/layouts/AdminLayout.jsx',
    'src/layouts/StaffLayout.jsx',
  ]
  for (const relPath of layoutFiles) {
    const content = readFileSync(path.join(FRONTEND_DIR, relPath), 'utf8')
    assert.match(content, /<SkipLink\b/, `${relPath} missing <SkipLink />`)
    assert.match(content, /id="main-content"/, `${relPath} missing main-content landmark`)
  }

  const motionComponents = [
    'src/components/ui/Tilt.jsx',
    'src/components/ui/Spotlight.jsx',
    'src/components/ui/ShineBorder.jsx',
    'src/components/ui/DirectionAwareHover.jsx',
    'src/components/ui/Magnetic.jsx',
  ]
  for (const relPath of motionComponents) {
    const content = readFileSync(path.join(FRONTEND_DIR, relPath), 'utf8')
    assert.match(
      content,
      /usePrefersReducedMotion/,
      `${relPath} must check usePrefersReducedMotion`,
    )
  }

  const pointerComponents = [
    'src/components/ui/Tilt.jsx',
    'src/components/ui/Spotlight.jsx',
    'src/components/ui/DirectionAwareHover.jsx',
    'src/components/ui/Magnetic.jsx',
  ]
  for (const relPath of pointerComponents) {
    const content = readFileSync(path.join(FRONTEND_DIR, relPath), 'utf8')
    assert.match(
      content,
      /useFinePointer/,
      `${relPath} must guard touch devices with useFinePointer`,
    )
  }

  const spinner = readFileSync(
    path.join(FRONTEND_DIR, 'src/components/common/LoadingSpinner.jsx'),
    'utf8',
  )
  assert.match(spinner, /role="status"/)
  assert.match(spinner, /aria-live="polite"/)

  const alertBanner = readFileSync(
    path.join(FRONTEND_DIR, 'src/components/common/AlertBanner.jsx'),
    'utf8',
  )
  assert.match(alertBanner, /role=\{variant === 'error' \? 'alert' : 'status'\}/)
})
