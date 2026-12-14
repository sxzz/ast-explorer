import { genGetNodeLocation } from '~/composables/location'
import { treeSitterBash } from '~/parser/tree-sitter'
import { shellTemplate } from './template'
import type { LanguageOption } from './index'
import type * as Unbash from 'unbash'
import type { Parser } from '~/parser'

const unbash: Parser<typeof Unbash> = {
  id: 'unbash',
  label: 'unbash',
  // @unocss-include
  icon: 'i-vscode-icons:file-type-shell',
  link: 'https://github.com/webpro-nl/unbash',
  editorLanguage: 'bash',
  options: {
    configurable: false,
    defaultValue: {},
    editorLanguage: 'json',
    defaultValueType: 'json5',
  },
  package: {
    name: 'unbash',
  },
  parse(code) {
    return this.parse(code)
  },
  getNodeLocation: genGetNodeLocation('unbash'),
}

export const shell: LanguageOption = {
  label: 'Shell',
  // @unocss-include
  icon: 'i-vscode-icons:file-type-shell',
  parsers: [unbash, treeSitterBash],
  codeTemplate: shellTemplate,
}
