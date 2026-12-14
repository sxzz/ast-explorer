import { genGetNodeLocation } from '~/composables/location'
import { getJsdelivrUrl, importModule } from '~/parser/utils'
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
  },
  async load(pkg) {
    // The browser build is published as a separate binding package.
    const binding = pkg.sibling('@astrojs/compiler-binding-wasm32-wasi')
    const { dependencies = {} }: { dependencies?: Record<string, string> } =
      await fetch(getJsdelivrUrl(binding, '/package.json')).then((r) =>
        r.json(),
      )
    // `@napi-rs/wasm-runtime` accepts several emnapi majors as peers, so CDNs
    // pair it with another one than the binding uses, unless told otherwise.
    const deps = Object.entries(dependencies)
      .filter(([name]) => name.startsWith('@emnapi/'))
      .map(([name, version]) => `${name}@${version}`)
    const getUrl = (file: string) =>
      `https://esm.sh/${binding}/${file}?target=esnext&deps=${deps}`
    return importModule(getUrl('astro.wasi-browser.js'), {
      // Its own URL only works with bundlers: `new URL('<package>/<file>')`.
      patchWorker: () => getUrl('wasi-worker-browser.mjs'),
    })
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
