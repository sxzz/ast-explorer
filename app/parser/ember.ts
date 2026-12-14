import { getNodeLocation } from '~/composables/location'
import { getJsdelivrUrl } from '~/parser/utils'
import { emberTemplate, emberTsTemplate } from './template'
import type { ImportMap, LanguageOption, Parser } from './index'
import type { ParseOptions } from 'ember-estree'
import type * as EmberESTree from 'ember-estree'

// @unocss-include

// esm.sh can't build oxc-parser's wasm binding for the browser, so load the
// prebuilt browser bundle from jsdelivr instead (same as the Oxc parser).
const importMap: ImportMap = {
  imports: {
    'oxc-parser': getJsdelivrUrl(
      '@oxc-parser/binding-wasm32-wasip1',
      '/browser-bundle.js',
    ),
  },
}

export const emberEstreeGJS: Parser<typeof EmberESTree, ParseOptions> = {
  id: 'ember-estree-gjs',
  label: 'ember-estree (GJS)',
  icon: 'i-vscode-icons:file-type-ember',
  link: 'https://github.com/emberjs/ember.js',
  options: {
    configurable: false,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: 'ember-estree',
    entry: (pkgId) =>
      `https://esm.sh/${pkgId}?target=esnext&exports=parse&external=oxc-parser`,
    importMap,
  },
  parse(code, options) {
    const result = this.parse(code, {
      ...options,
      filePath: 'ast-explorer.gjs',
      templateOnly: false,
    })

    return (result as { program: EmberESTree.ASTNode }).program ?? result
  },
  editorLanguage: 'glimmer-js',
  getNodeLocation,
}

export const emberEstreeGTS: Parser<typeof EmberESTree, ParseOptions> = {
  id: 'ember-estree-gts',
  label: 'ember-estree (GTS)',
  icon: 'i-vscode-icons:file-type-ember',
  link: 'https://github.com/emberjs/ember.js',
  options: {
    configurable: false,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: 'ember-estree',
    entry: (pkgId) =>
      `https://esm.sh/${pkgId}?target=esnext&exports=parse&external=oxc-parser`,
    importMap,
  },
  parse(code, options) {
    const result = this.parse(code, {
      ...options,
      filePath: 'ast-explorer.gts',
      templateOnly: false,
    })

    return (result as { program: EmberESTree.ASTNode }).program ?? result
  },
  editorLanguage: 'glimmer-ts',
  codeTemplate: emberTsTemplate,
  getNodeLocation,
}

export const ember: LanguageOption = {
  label: 'Ember',
  icon: 'i-vscode-icons:file-type-ember',
  parsers: [emberEstreeGJS, emberEstreeGTS],
  codeTemplate: emberTemplate,
}
