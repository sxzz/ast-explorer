import { getNodeLocation } from '~/composables/location'
import { loadWasmBindgen } from '~/parser/package'
import { detectMonacoLanguage } from '~/parser/utils'
import type { Parser } from '../index.ts'
import type * as Swc from '@swc-next/core-browser'

export const swcNext: Parser<typeof Swc, Swc.ParseApiOptions> = {
  id: 'swc-next',
  label: 'SWC Next',
  // @unocss-include
  icon: 'i-vscode-icons:file-type-swc',
  link: 'https://swc.rs/docs/usage/core#parse',
  options: {
    configurable: true,
    defaultValue: {
      lang: 'ts',
    },
    editorLanguage: 'json',
  },
  package: {
    name: '@swc-next/core-browser',
  },
  load: loadWasmBindgen,
  parse(code, options) {
    try {
      const result = this.parseSync(code, { ...options })
      return result
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'message' in error) {
        throw new Error(error.message as string, { cause: error })
      }
      throw error
    }
  },
  editorLanguage: (options) => detectMonacoLanguage(options.lang),
  getNodeLocation,
  gui: () => import('./SwcNextGui.vue'),
}
