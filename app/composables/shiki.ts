import { computed, shallowRef } from 'vue'
import { isDark } from '~/state/theme'
import type { HighlighterCore, ThemeRegistration } from 'shiki/core'
import type { MonacoLanguage } from '~/parser'

export const shikiTheme = computed(() =>
  isDark.value ? 'vitesse-dark' : 'vitesse-light',
)

export const highlighter = shallowRef<HighlighterCore>()

let highlighterModule:
  | Promise<typeof import('~/monaco/highlighter')>
  | undefined
function importHighlighter() {
  return (highlighterModule ||= import('~/monaco/highlighter'))
}

let highlighterPromise: Promise<HighlighterCore> | undefined
export function loadHighlighter(): Promise<HighlighterCore> {
  return (highlighterPromise ||= importHighlighter().then(
    ({ createHighlighter }) => (highlighter.value = createHighlighter()),
  ))
}

export async function loadGrammar(language: MonacoLanguage): Promise<void> {
  const [{ loadGrammar }, highlighter] = await Promise.all([
    importHighlighter(),
    loadHighlighter(),
  ])
  await loadGrammar(highlighter, language)
}

// The AST tree takes its colors from the editor theme's token rules, exposed
// as CSS variables, instead of tokenizing every key and value with Shiki.
const AST_TOKEN_SCOPES: Record<string, string> = {
  '--c-ast-key': 'variable',
  '--c-ast-type': 'entity.name.function',
  '--c-ast-string': 'string',
  '--c-ast-number': 'constant.numeric',
  '--c-ast-boolean': 'constant.language.boolean',
  '--c-ast-nullish': 'constant.language.null',
  '--c-ast-regexp': 'string.regexp',
  '--c-ast-keyword': 'storage.type.function',
  '--c-ast-function': 'entity.name.function',
}

const editorThemes = shallowRef<typeof import('~/monaco/theme')>()
let editorThemesPromise: Promise<unknown> | undefined

const astTokenColors = computed(() => {
  if (!editorThemes.value) return
  const { themeDark, themeLight } = editorThemes.value
  const theme = isDark.value ? themeDark : themeLight
  return Object.fromEntries(
    Object.entries(AST_TOKEN_SCOPES).map(([name, scope]) => [
      name,
      resolveScopeColor(theme, scope) || theme.fg,
    ]),
  )
})

export function useAstTokenColors() {
  // Loaded lazily to keep the theme JSON out of the entry chunk
  editorThemesPromise ||= import('~/monaco/theme').then(
    (mod) => (editorThemes.value = mod),
  )
  return astTokenColors
}

// Simplified TextMate matching: a selector matches the scope itself and its
// sub-scopes, and the longest selector wins. Descendant selectors are skipped.
function resolveScopeColor(theme: ThemeRegistration, scope: string) {
  let color: string | undefined
  let specificity = -1
  for (const rule of theme.tokenColors || []) {
    const foreground = rule.settings.foreground
    if (!foreground || !rule.scope) continue
    const selectors =
      typeof rule.scope === 'string' ? rule.scope.split(',') : rule.scope
    for (const raw of selectors) {
      const selector = raw.trim()
      if (
        selector.length > specificity &&
        (scope === selector || scope.startsWith(`${selector}.`))
      ) {
        color = foreground
        specificity = selector.length
      }
    }
  }
  return color
}
