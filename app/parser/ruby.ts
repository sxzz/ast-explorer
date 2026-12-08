import { getJsonValue, getValue } from '~/composables/location'
import {
  getJsdelivrUrl,
  getModuleVersion,
  importJsdelivr,
  importModule,
} from '~/parser/utils'
import { isUrl } from '~/state/url'
import { rubyTemplate } from './template'
import type { LanguageOption, Parser } from './index'

interface Prism {
  version: string
  parse: (source: string | Uint8Array, options: unknown) => unknown
}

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

const prism: Parser<Prism> = {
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
  pkgName: '@ruby/prism',
  getModuleUrl: (pkgId) => getJsdelivrUrl(pkgId, '/src/parsePrism.js'),
  version: getModuleVersion,
  async init(url, pkgId) {
    const { version } = await fetch(new URL('../package.json', url)).then((r) =>
      r.json(),
    )
    // The JS deserializer and WASM binary must be from the same release.
    const moduleUrl = isUrl(pkgId)
      ? url
      : getJsdelivrUrl(`@ruby/prism@${version}`, '/src/parsePrism.js')
    const [{ parsePrism }, { WASI }, wasm] = await Promise.all([
      importModule(moduleUrl),
      importJsdelivr('@bjorn3/browser_wasi_shim@0.4.2', '/dist/index.js'),
      WebAssembly.compileStreaming(fetch(new URL('prism.wasm', moduleUrl))),
    ])
    const wasi = new WASI([], [], [])
    const instance = await WebAssembly.instantiate(wasm, {
      wasi_snapshot_preview1: wasi.wasiImport,
    })
    wasi.initialize(instance)
    return { version, parse: parsePrism.bind(null, instance.exports) }
  },
  parse(code, options) {
    const bytes = new TextEncoder().encode(code)
    // Prism 2.0 changed the input from a string to a byte array.
    const source = Number.parseInt(this.version) < 2 ? code : bytes
    const result = this.parse(source, options)
    editorOffsets = getEditorOffsets(bytes, code.length)
    return result
  },
  nodeTitle: (node) => node?.toJSON?.().type,
  getNodeLocation(node, ast) {
    if (ast ? node.type !== 'Object' : typeof node !== 'object') return
    const get = ast ? getJsonValue : getValue
    const start = get(node, ['location', 'startOffset'])
    const length = get(node, ['location', 'length'])
    if (typeof start !== 'number' || typeof length !== 'number') return
    const end = start + length
    return editorOffsets
      ? [editorOffsets[start]!, editorOffsets[end]!]
      : [start, end]
  },
}

export const ruby: LanguageOption = {
  label: 'Ruby',
  icon: prism.icon,
  parsers: [prism],
  codeTemplate: rubyTemplate,
}
