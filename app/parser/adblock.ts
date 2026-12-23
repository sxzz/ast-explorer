import { genGetNodeLocation } from '~/composables/location'
import { adblockTemplate } from './template'
import type { LanguageOption, Parser } from './index'
import type * as AgTree from '@adguard/agtree'

const agtree: Parser<typeof AgTree, AgTree.ParserOptions> = {
  id: 'agtree',
  label: '@adguard/agtree',
  // @unocss-include
  icon: 'i-ri:file-shield-line',
  link: 'https://github.com/AdguardTeam/tsurlfilter/tree/master/packages/agtree',
  editorLanguage: 'text',
  options: {
    configurable: true,
    defaultValue: {
      tolerant: true,
      isLocIncluded: true,
      parseAbpSpecificRules: true,
      parseUboSpecificRules: true,
      includeRaws: true,
      ignoreComments: false,
      parseHostRules: false,
      parseHtmlFilteringRuleBodies: false,
    },
    editorLanguage: 'json',
  },
  package: {
    name: '@adguard/agtree',
  },
  parse(code, options) {
    return this.FilterListParser.parse(code, {
      ...this.defaultParserOptions,
      ...options,
    })
  },
  getNodeLocation: genGetNodeLocation('startEnd'),
}

export const adblock: LanguageOption = {
  label: 'Adblock Filter List',
  // @unocss-include
  icon: 'i-ri:file-shield-line',
  parsers: [agtree],
  codeTemplate: adblockTemplate,
}
