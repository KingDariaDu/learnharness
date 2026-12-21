import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const out = join(root, 'dist')
mkdirSync(out, { recursive: true })

// Host halves are bundled ESM with no runtime bare imports (Node builtins only).
for (const entry of ['index', 'preset']) {
  await build({
    entryPoints: [join(root, 'src/host/' + entry + '.ts')],
    outfile: join(out, entry + '.js'),
    bundle: true, format: 'esm', platform: 'node', target: 'node22',
    external: ['pdfjs-dist', 'pdfjs-dist/*', '@resvg/resvg-js'],
    sourcemap: false, legalComments: 'inline', logLevel: 'warning',
    loader: { '.md': 'text' }, banner: { js: '/* LearnHarness for DSH — AGPL-3.0-only; see LICENSE/NOTICE.md */' },
  })
}

// Client half: CommonJS factory wrapped in DSH's ModuleLoader registration.
const client = await build({
  entryPoints: [join(root, 'src/client/index.tsx')],
  outfile: join(out, 'client.core.cjs'), bundle: true, write: false,
  format: 'cjs', platform: 'browser', target: 'es2022', jsx: 'automatic',
  external: ['react', 'react/jsx-runtime', 'react-dom'],
  loader: { '.md': 'text' }, logLevel: 'warning', legalComments: 'inline',
})
const code = client.outputFiles[0].text
const wrapped = [
  '/** LearnHarness for DSH — browser bundle (AGPL-3.0-only). */',
  "window.__ModuleLoader__.load({ id: 'learnharness-dsh', factory(require) {",
  'var module = { exports: {} }; var exports = module.exports;',
  code,
  'return module.exports;',
  '} });',
  '',
].join('\n')
writeFileSync(join(out, 'client.js'), wrapped)
console.log('built host index/preset and client')
