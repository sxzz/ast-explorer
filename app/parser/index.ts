import { python } from '~/parser/python'
import { yaml } from '~/parser/yaml'
import { adblock } from './adblock'
import { angular } from './angular'
import { astro } from './astro'
import { csharp } from './csharp'
import { css } from './css'
import { ember } from './ember'
import { general } from './general'
import { graphql } from './graphql'
import { html } from './html'
import { java } from './java'
import { javascript } from './javascript'
import { json } from './json'
import { markdown } from './markdown'
import { php } from './php'
import { protobuf } from './protobuf'
import { ruby } from './ruby'
import { rust } from './rust'
import { shell } from './shell'
import { solidity } from './solidity'
import { sql } from './sql'
import { svelte } from './svelte'
import { vue } from './vue'
import { wxml } from './wxml'
import type { PackageContext, ParserPackage } from './package'
import type { AsyncComponentLoader } from 'vue'
import type { JsonNode, Range } from '~/composables/location'

export type MonacoLanguage =
  | 'javascript'
  | 'typescript'
  | 'json'
  | 'html'
  | 'vue'
  | 'svelte'
  | 'glimmer-js'
  | 'glimmer-ts'
  | 'css'
  | 'scss'
  | 'less'
  | 'markdown'
  | 'yaml'
  | 'text'
  | 'sql'
  | 'rust'
  | 'php'
  | 'solidity'
  | 'astro'
  | 'graphql'
  | 'java'
  | 'python'
  | 'ruby'
  | 'protobuf'
  | 'csharp'
  | 'bash'

export interface ImportMap {
  imports: Record<string, string>
  scopes?: Record<string, Record<string, string>>
  integrity?: Record<string, string>
}

export interface Parser<C = unknown, O = unknown> {
  id: string
  label: string
  icon: string
  link?: string
  /** Where the parser is loaded from. Omit it for parsers that load nothing. */
  package?: ParserPackage
  /** Version shown for parsers without a `package`, e.g. "Browser API". */
  versionLabel?: string
  /**
   * Creates the context `parse` and the other hooks are called with. Defaults
   * to importing the package entry. Only called for parsers with a `package`.
   */
  load?: (pkg: PackageContext) => C | Promise<C>
  parse: (this: C, code: string, options: O) => unknown
  options: {
    configurable: boolean
    editorLanguage: MonacoLanguage
  } & (
    | {
        defaultValue: string
        defaultValueType: 'javascript'
      }
    | {
        defaultValue: O
        defaultValueType?: 'json5'
      }
  )
  editorLanguage: MonacoLanguage | ((options: O) => MonacoLanguage)
  getNodeLocation?: {
    (node: JsonNode, ast: true): Range | undefined
    (object: any, ast?: false): Range | undefined
  }
  nodeTitle?: string | ((this: C, value: any) => string | undefined)
  /** Rewrites a value before it is shown in the tree. */
  onValue?: (this: C, node: any) => any
  valueHint?: (
    this: C,
    key: string | number | undefined,
    value: any,
  ) => string | undefined
  hideKeys?: (string | number)[]
  gui?: AsyncComponentLoader
  /**
   * Sample code for parsers whose source dialect differs from the language's
   * default (e.g. TypeScript under JavaScript). Defaults to
   * `LanguageOption.codeTemplate`.
   */
  codeTemplate?: string
}
export interface LanguageOption {
  label: string
  icon: string
  parsers: Parser<any, any>[]
  codeTemplate: string
}

export const LANGUAGES = {
  javascript,
  vue,
  svelte,
  astro,
  angular,
  ember,
  css,
  html,
  json,
  markdown,
  yaml,
  rust,
  sql,
  php,
  java,
  python,
  ruby,
  shell,
  csharp,
  solidity,
  wxml,
  graphql,
  protobuf,
  adblock,
  general,
}
export type Language = keyof typeof LANGUAGES
