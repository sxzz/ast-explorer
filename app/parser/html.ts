import { genGetNodeLocation } from '~/composables/location'
import { htmlTemplate } from './template'
import type { LanguageOption, Parser } from './index'
import type * as HtmlEslintParser from '@html-eslint/parser'
import type * as AngularHtmlParser from 'angular-html-parser'
import type * as Htmlparser2 from 'htmlparser2'
import type * as Parse5 from 'parse5'
import type * as Rehype from 'rehype'
import type { Options as RehypeParseOptions } from 'rehype-parse'
import type * as Ultrahtml from 'ultrahtml'

// @unocss-include

const htmlparser2: Parser<typeof Htmlparser2, Htmlparser2.Options> = {
  id: 'htmlparser2',
  label: 'htmlparser2',
  icon: 'i-vscode-icons:file-type-html',
  link: 'https://feedic.com/htmlparser2/',
  editorLanguage: 'html',
  options: {
    configurable: true,
    defaultValue: `return { withStartIndices: true, withEndIndices: true }`,
    editorLanguage: 'javascript',
    defaultValueType: 'javascript',
  },
  package: {
    name: 'htmlparser2',
  },
  parse(code, options) {
    return this.parseDocument(code, options)
  },
  getNodeLocation: genGetNodeLocation('htmlparser2'),
  hideKeys: ['parent', 'prev', 'next'],
}

const rehypeAst: Parser<typeof Rehype, RehypeParseOptions> = {
  id: 'rehype',
  label: 'rehype',
  icon: 'https://avatars.githubusercontent.com/u/25711728',
  link: 'https://github.com/rehypejs/rehype',
  editorLanguage: 'html',
  options: {
    configurable: true,
    defaultValue: {
      fragment: false,
      space: 'html',
      verbose: false,
    },
    editorLanguage: 'json',
  },
  package: {
    name: 'rehype',
  },
  parse(code, options) {
    return this.rehype().data('settings', options).parse(code)
  },
  getNodeLocation: genGetNodeLocation('positionOffset'),
}

const parse5Parser: Parser<
  typeof Parse5,
  Parse5.ParserOptions<Parse5.DefaultTreeAdapterMap>
> = {
  id: 'parse5',
  label: 'parse5',
  icon: 'i-vscode-icons:file-type-html',
  link: 'https://github.com/inikulin/parse5',
  editorLanguage: 'html',
  options: {
    configurable: true,
    defaultValue: {
      sourceCodeLocationInfo: true,
    },
    editorLanguage: 'json',
  },
  package: {
    name: 'parse5',
  },
  parse(code, options) {
    return this.parse(code, options)
  },
  nodeTitle: 'nodeName',
  getNodeLocation: genGetNodeLocation('parse5'),
  hideKeys: ['parentNode'],
}

const htmlEslintParser: Parser<
  typeof HtmlEslintParser,
  HtmlEslintParser.ParserOptions
> = {
  id: 'html-eslint-parser',
  label: '@html-eslint/parser',
  icon: 'https://raw.githubusercontent.com/yeonjuan/html-eslint/main/packages/website/src/assets/logo_180x180.png',
  link: 'https://github.com/yeonjuan/html-eslint',
  editorLanguage: 'html',
  options: {
    configurable: false,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: '@html-eslint/parser',
  },
  parse(code, options) {
    return this.parseForESLint(code, { ...options }).ast
  },
  getNodeLocation: genGetNodeLocation('range'),
}

const ultrahtmlParser: Parser<typeof Ultrahtml> = {
  id: 'ultrahtml-parser',
  label: 'ultrahtml',
  icon: 'i-vscode-icons:file-type-html',
  link: 'https://github.com/natemoo-re/ultrahtml/',
  editorLanguage: 'html',
  options: {
    configurable: false,
    defaultValue: '{}',
    editorLanguage: 'javascript',
  },
  package: {
    name: 'ultrahtml',
    entry: '/dist/index.js',
  },
  parse(code) {
    return this.parse(code)
  },
  valueHint(key, value) {
    if (key !== 'type') return
    switch (value) {
      case this.DOCUMENT_NODE:
        return 'DOCUMENT_NODE'
      case this.ELEMENT_NODE:
        return 'ELEMENT_NODE'
      case this.TEXT_NODE:
        return 'TEXT_NODE'
      case this.COMMENT_NODE:
        return 'COMMENT_NODE'
      case this.DOCTYPE_NODE:
        return 'DOCTYPE_NODE'
      default:
        return `NodeType.${value}`
    }
  },
  getNodeLocation: genGetNodeLocation('ultrahtml'),
  hideKeys: ['parent'],
}

const angularHtmlParserOptionsForHtml: AngularHtmlParser.ParseOptions = {
  canSelfClose: true,
  allowHtmComponentClosingTags: true,
  isTagNameCaseSensitive: false,
}
const angularHtmlParser: Parser<
  typeof AngularHtmlParser,
  AngularHtmlParser.ParseOptions
> = {
  id: 'angular-html-parser/html',
  label: 'angular-html-parser (HTML)',
  icon: 'i-vscode-icons:file-type-html',
  link: 'https://github.com/prettier/angular-html-parser',
  editorLanguage: 'html',
  options: {
    configurable: false,
    defaultValue: {},
    editorLanguage: 'javascript',
  },
  package: {
    name: 'angular-html-parser',
  },
  parse(code) {
    return this.parse(code, angularHtmlParserOptionsForHtml)
  },
  getNodeLocation: genGetNodeLocation('angularHtmlParser'),
  hideKeys: ['file', 'i18n', 'tokens'],
}

export const html: LanguageOption = {
  label: 'HTML',
  icon: 'i-vscode-icons:file-type-html',
  parsers: [
    htmlparser2,
    rehypeAst,
    htmlEslintParser,
    ultrahtmlParser,
    angularHtmlParser,
    parse5Parser,
  ],
  codeTemplate: htmlTemplate,
}
