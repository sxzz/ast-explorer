import { genGetNodeLocation } from '~/composables/location'
import type { Parser } from '..'
import type * as EsprimaNext from 'esprima-next'

export const esprimaNext: Parser<typeof EsprimaNext, EsprimaNext.Config> = {
  id: 'esprima-next',
  label: 'esprima-next',
  // @unocss-include
  icon: 'i-vscode-icons:file-type-js-official',
  link: 'https://github.com/node-projects/esprima-next',
  options: {
    configurable: true,
    defaultValue: {
      sourceType: 'module',
      range: true,
    },
    editorLanguage: 'json',
  },
  package: {
    name: 'esprima-next',
    entry: '/dist/esprima.min.js',
  },
  parse(code, options) {
    return this.parse(code, { ...options })
  },
  editorLanguage: 'javascript',
  getNodeLocation: genGetNodeLocation('range'),
}
