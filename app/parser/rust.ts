import {
  defineNodeLocation,
  genGetNodeLocation,
  getOffset,
} from '~/composables/location'
import { loadWasmBindgen } from '~/parser/package'
import { treeSitterRust } from '~/parser/tree-sitter'
import { code } from '~/state/editor'
import { rustTemplate } from './template'
import type { LanguageOption, Parser } from './index'
import type * as JinxRust from 'jinx-rust'

// @unocss-include

const syn: Parser<any, any> = {
  id: 'syn',
  label: 'syn',
  icon: 'i-vscode-icons:file-type-rust',
  link: 'https://docs.rs/syn',
  editorLanguage: 'rust',
  options: {
    configurable: true,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: 'astexplorer-syn',
    entry: '/astexplorer_syn.min.js',
  },
  load: loadWasmBindgen,
  nodeTitle: '_type',
  parse(code, options) {
    return this.parseFile(code, { ...options })
  },

  getNodeLocation: defineNodeLocation((get) => {
    if (!get(['_type'])) return

    const startLine = get(['span', 'start', 'line'])
    const startColumn = get(['span', 'start', 'column'])
    const endLine = get(['span', 'end', 'line'])
    const endColumn = get(['span', 'end', 'column'])
    if (
      typeof startLine !== 'number' ||
      typeof startColumn !== 'number' ||
      typeof endLine !== 'number' ||
      typeof endColumn !== 'number'
    )
      return

    const start = getOffset(code.value, startLine, startColumn)
    const end = getOffset(code.value, endLine, endColumn)
    return [start, end]
  }),
}

// jinx-rust
const jinxRust: Parser<typeof JinxRust, JinxRust.rs.ParserOptions> = {
  id: 'jinx-rust',
  label: 'jinx-rust',
  icon: 'i-vscode-icons:file-type-rust',
  link: 'https://github.com/jinxdash/jinx-rust',
  editorLanguage: 'rust',
  options: {
    configurable: true,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: 'jinx-rust',
    entry: '/dist/index.min.js',
  },
  parse(code, options) {
    return this.rs.parseFile(code, { ...options }).toJSON()
  },
  valueHint(key, value) {
    if (key === 'nodeType') {
      return `NodeType.${this.NodeType[value]}`
    }
    if (key === 'kind') {
      return `LiteralKind.${this.LiteralKind[value]}`
    }
  },
  getNodeLocation: genGetNodeLocation('jinxRust'),
}

export const rust: LanguageOption = {
  label: 'Rust',
  icon: 'i-vscode-icons:file-type-rust',
  parsers: [syn, jinxRust, treeSitterRust],
  codeTemplate: rustTemplate,
}
