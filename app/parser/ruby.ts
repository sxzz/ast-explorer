import { defineNodeLocation } from '~/composables/location'
import { importJsdelivr } from '~/parser/utils'
import { rubyTemplate } from './template'
import type { LanguageOption, Parser } from './index'
import type * as PrismParse from '@ruby/prism/src/parsePrism.js'

interface Prism {
  version: string | undefined
  parse: (
    source: Uint8Array,
    options: PrismParse.Options,
  ) => ReturnType<typeof PrismParse.parsePrism>
}

const COMMENT_TYPES = ['InlineComment', 'EmbDocComment']

// Prism locations count UTF-8 bytes. Monaco counts UTF-16 code units.
let editorOffsets: Uint32Array | undefined

function getEditorOffsets(bytes: Uint8Array, length: number) {
  if (bytes.length === length) return

  const offsets = new Uint32Array(bytes.length + 1)
  let offset = 0
  for (const [index, byte] of bytes.entries()) {
    offsets[index] = offset
    if ((byte & 0xc0) !== 0x80) offset += byte >= 0xf0 ? 2 : 1
  }
  offsets[bytes.length] = length
  return offsets
}

const prism: Parser<Prism, PrismParse.Options> = {
  id: 'prism',
  label: 'Prism',
  // @unocss-include
  icon: 'i-vscode-icons:file-type-ruby',
  link: 'https://github.com/ruby/prism',
  editorLanguage: 'ruby',
  options: {
    configurable: true,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: '@ruby/prism',
    entry: '/src/parsePrism.js',
  },
  async load(pkg) {
    const [{ parsePrism }, { WASI }, wasm] = await Promise.all([
      pkg.import<typeof PrismParse>(),
      importJsdelivr<typeof import('@bjorn3/browser_wasi_shim')>(
        '@bjorn3/browser_wasi_shim@0.4',
        '/dist/index.js',
      ),
      pkg.wasm('/src/prism.wasm'),
    ])
    const wasi = new WASI([], [], [])
    const instance = await WebAssembly.instantiate(wasm, {
      wasi_snapshot_preview1: wasi.wasiImport,
    })
    wasi.initialize(instance as any)
    return {
      version: pkg.version,
      parse: parsePrism.bind(null, instance.exports),
    }
  },
  parse(code, options) {
    const bytes = new TextEncoder().encode(code)
    // Prism 2.0 changed the input from a string to a byte array.
    const source = Number(this.version?.split('.', 1)[0]) < 2 ? code : bytes
    const result = this.parse(source as Uint8Array, options)
    editorOffsets = getEditorOffsets(bytes, code.length)
    return result
  },
  nodeTitle: (node) => node?.toJSON?.().type,
  valueHint(key, value) {
    // Only comments have a numeric `type`; node types are strings.
    if (key === 'type' && typeof value === 'number') return COMMENT_TYPES[value]
  },
  getNodeLocation: defineNodeLocation((get) => {
    // Nodes, comments and errors wrap their range in `location`, while
    // `*Loc` fields (keywordLoc, openingLoc, ...) are bare locations.
    const prefix = get(['location']) ? ['location'] : []
    const start = get([...prefix, 'startOffset'])
    const length = get([...prefix, 'length'])
    if (typeof start !== 'number' || typeof length !== 'number') return
    const end = start + length
    return editorOffsets
      ? [editorOffsets[start]!, editorOffsets[end]!]
      : [start, end]
  }),
}

export const ruby: LanguageOption = {
  label: 'Ruby',
  icon: prism.icon,
  parsers: [prism],
  codeTemplate: rubyTemplate,
}
