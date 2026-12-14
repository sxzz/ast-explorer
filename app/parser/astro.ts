import { genGetNodeLocation } from '~/composables/location'
import { getJsdelivrUrl } from '~/parser/utils'
import { astroTemplate } from './template'
import type { LanguageOption, Parser } from './index'
import type * as AstroRs from '@astrojs/compiler-binding'
import type * as Astro from '@astrojs/compiler/types'

// @unocss-include

const astroCompiler: Parser<typeof Astro, Astro.ParseOptions> = {
  id: 'astro-compiler',
  label: '@astrojs/compiler',
  icon: 'i-vscode-icons:file-type-light-astro',
  link: 'https://github.com/withastro/compiler',
  editorLanguage: 'astro',
  options: {
    configurable: true,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: '@astrojs/compiler',
  },
  async load(pkg) {
    // Go's `wasm_exec.js` defines globals such as `fs` and `process`.
    const mod = await pkg.import<typeof Astro>(undefined, { sandbox: true })
    await mod.initialize({ wasmURL: pkg.url('/dist/astro.wasm') })
    return mod
  },
  async parse(code, options) {
    return (await this.parse(code, options)).ast
  },
  getNodeLocation: genGetNodeLocation('positionOffset'),
}

const astroCompilerRs: Parser<typeof AstroRs> = {
  id: 'astro-compiler-rs',
  label: '@astrojs/compiler-rs',
  icon: 'i-vscode-icons:file-type-light-astro',
  link: 'https://github.com/withastro/compiler-rs',
  editorLanguage: 'astro',
  options: {
    configurable: false,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: '@astrojs/compiler-rs',
    // The browser build is published as a separate binding package.
    entry: (_pkgId, version) =>
      getJsdelivrUrl(
        `@astrojs/compiler-binding-wasm32-wasi@${version}`,
        '/astro.wasi-browser.js/+esm',
      ),
  },
  parse(code) {
    const result = this.parseAstroSync(code)
    return { ast: JSON.parse(result.ast), diagnostics: result.diagnostics }
  },
  getNodeLocation: genGetNodeLocation('startEnd'),
}

export const astro: LanguageOption = {
  label: 'Astro',
  icon: 'i-vscode-icons:file-type-light-astro',
  parsers: [astroCompiler, astroCompilerRs],
  codeTemplate: astroTemplate,
}
