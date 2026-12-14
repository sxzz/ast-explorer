import { genGetNodeLocation } from '~/composables/location'
import { loadWasmBindgen } from '~/parser/package'
import { detectMonacoLanguage } from '~/parser/utils'
import type { Parser } from '..'
import type * as Swc from '@swc/wasm-web'

function adjustSwcOffsetOfAst(obj: unknown, startOffset: number) {
  if (Array.isArray(obj)) {
    obj.forEach((item) => adjustSwcOffsetOfAst(item, startOffset))
  } else if (isRecord(obj)) {
    Object.entries(obj).forEach(([key, value]) => {
      if (key === 'span' && value && isSpan(value)) {
        const span = value
        span.start -= startOffset
        span.end -= startOffset
      } else {
        adjustSwcOffsetOfAst(obj[key], startOffset)
      }
    })
  }
}
function isRecord(obj: unknown): obj is Record<string, unknown> {
  return typeof obj === 'object' && obj !== null
}

function isSpan(obj: unknown): obj is { start: number; end: number } {
  return (
    typeof obj === 'object' && obj !== null && 'start' in obj && 'end' in obj
  )
}

export const swc: Parser<typeof Swc, Swc.ParseOptions> = {
  id: 'swc',
  label: 'SWC',
  // @unocss-include
  icon: 'i-vscode-icons:file-type-swc',
  link: 'https://swc.rs/docs/usage/core#parse',
  options: {
    configurable: true,
    defaultValue: {
      syntax: 'ecmascript',
      jsx: false,
      decorators: false,
      importAssertions: false,
    },
    editorLanguage: 'json',
  },
  // The entry was renamed from `wasm-web.js` to `wasm.js`; `/+esm` finds both.
  package: {
    name: '@swc/wasm-web',
  },
  load: loadWasmBindgen,
  async parse(code, options) {
    const result = await this.parse(code, { ...(options as any) })
    adjustSwcOffsetOfAst(result, result.span.start)
    return result
  },
  editorLanguage: (options) => detectMonacoLanguage(options?.syntax),
  getNodeLocation: genGetNodeLocation('swc'),
  gui: () => import('./SwcGui.vue'),
}
