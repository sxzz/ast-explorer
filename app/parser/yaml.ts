import { genGetNodeLocation } from '~/composables/location'
import { githubWorkflowTemplate, yamlTemplate } from './template'
import type { LanguageOption, Parser } from './index'
import type * as ActionsWorkflowParser from '@actions/workflow-parser'
import type * as Yaml from 'yaml'
import type * as YamlEslintParser from 'yaml-eslint-parser'
import type * as YamlUnistParser from 'yaml-unist-parser'

const yamlParser: Parser<
  typeof Yaml,
  Yaml.ParseOptions & Yaml.DocumentOptions & Yaml.SchemaOptions
> = {
  id: 'yaml',
  label: 'yaml',
  icon: 'https://raw.githubusercontent.com/eemeli/yaml-docs/5b416c12ce605370bb1df76833d19fd0df51f70c/source/images/logo.png',
  link: 'https://eemeli.org/yaml/',
  editorLanguage: 'yaml',
  options: {
    configurable: false,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: 'yaml',
  },
  parse(code, options) {
    return this.parseAllDocuments(code, { ...options })
  },
  onValue(value) {
    // Remove `toJSON` to display the AST.
    if (value?.toJSON) value.toJSON = undefined
    return value
  },
  getNodeLocation: genGetNodeLocation('range'),
}

const yamlEslintParser: Parser<typeof YamlEslintParser, any> = {
  id: 'yaml-eslint-parser',
  label: 'yaml-eslint-parser',
  icon: 'i-vscode-icons:file-type-yaml',
  link: 'https://github.com/ota-meshi/yaml-eslint-parser',
  editorLanguage: 'yaml',
  options: {
    configurable: false,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: 'yaml-eslint-parser',
  },
  parse(code, options) {
    return this.parseYAML(code, options)
  },
  getNodeLocation: genGetNodeLocation('range'),
  hideKeys: ['parent'],
}

const yamlUnistParser: Parser<
  typeof YamlUnistParser,
  YamlUnistParser.ParseOptions
> = {
  id: 'yaml-unist-parser',
  label: 'yaml-unist-parser',
  icon: 'i-vscode-icons:file-type-yaml',
  link: 'https://github.com/prettier/yaml-unist-parser',
  editorLanguage: 'yaml',
  options: {
    configurable: false,
    defaultValue: {
      uniqueKeys: false,
    },
    editorLanguage: 'json',
  },
  package: {
    name: 'yaml-unist-parser',
  },
  parse(code, options) {
    return this.parse(code, options)
  },
  getNodeLocation: genGetNodeLocation('positionOffset'),
  hideKeys: ['parent'],
}

const actionsWorkflow: Parser<typeof ActionsWorkflowParser> = {
  id: 'actions-workflow',
  label: 'GitHub Workflow',
  icon: 'i-vscode-icons:folder-type-github',
  link: 'https://github.com/actions/languageservices',
  editorLanguage: 'yaml',
  options: {
    configurable: false,
    defaultValue: {},
    editorLanguage: 'json',
  },
  package: {
    name: '@actions/workflow-parser',
  },
  codeTemplate: githubWorkflowTemplate,
  parse(code) {
    return this.parseWorkflow(
      {
        name: 'workflow.yml',
        content: code,
      },
      new this.NoOperationTraceWriter(),
    )
  },
  onValue(value) {
    if (value?.toJSON) value.toJSON = undefined
    if (value?.typeName) value.type = value.typeName()

    return value
  },
}

export const yaml: LanguageOption = {
  label: 'YAML',
  // @unocss-include
  icon: 'i-vscode-icons:file-type-yaml',
  parsers: [yamlParser, yamlEslintParser, yamlUnistParser, actionsWorkflow],
  codeTemplate: yamlTemplate,
}
