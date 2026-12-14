import { genGetNodeLocation } from '~/composables/location'
import type { Parser } from '..'
import type * as GoFast from '@joekav/go-fast'

export const gofast: Parser<typeof GoFast, GoFast.ParseOptions> = {
  id: 'go-fast',
  label: 'go-fAST',
  // @unocss-include
  icon: 'i-vscode-icons:file-type-go',
  link: 'https://github.com/t14raptor/go-fast',
  editorLanguage: 'javascript',
  options: {
    configurable: true,
    defaultValue: {
      resolve: false,
    },
    editorLanguage: 'json',
  },
  package: {
    name: '@joekav/go-fast',
    entry: '/dist/browser.js',
  },
  async load(pkg) {
    // Go's `wasm_exec.js` defines globals such as `fs` and `process`.
    const mod = await pkg.import<typeof GoFast>(undefined, { sandbox: true })
    // @ts-expect-error browser init() requires wasmURL option
    await mod.init({ wasmURL: pkg.url('/dist/go-fast.wasm') })
    return mod
  },
  parse(code, options) {
    // @ts-expect-error types incorrectly show parse as async
    const parsed = this.parse(code, options) as GoFast.ParseResult
    if (this.isParseError(parsed)) {
      throw new Error(parsed.error)
    }
    return parsed
  },
  getNodeLocation: genGetNodeLocation('startEnd'),
  gui: () => import('./GoFastGui.vue'),
}
