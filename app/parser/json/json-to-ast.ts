import { genGetNodeLocation } from '~/composables/location'
import type { Parser } from '../index'
import type parse from 'json-to-ast'

// @unocss-include

export const jsonToAst: Parser<typeof parse, parse.Options> = {
  id: 'json-to-ast',
  label: 'json-to-ast',
  icon: 'i-vscode-icons:file-type-json',
  link: 'https://github.com/vtrushin/json-to-ast',
  editorLanguage: 'json',
  options: {
    configurable: true,
    defaultValue: {
      loc: true,
    },
    editorLanguage: 'json',
  },
  package: {
    name: 'json-to-ast',
    interopDefault: true,
  },
  parse(code, options) {
    return this(code, { ...options })
  },
  getNodeLocation: genGetNodeLocation('locOffset'),
}
