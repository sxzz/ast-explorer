import { sxzz } from '@sxzz/eslint-config'

export default sxzz({
  vue: true,
  pnpm: true,
  // `prettier` stays installed for its types (app/monaco/prettier.ts),
  // which would otherwise make the preset pick Prettier over Oxfmt.
  oxfmt: true,
  baseline: {
    ignoreFeatures: ['top-level-await'],
  },
})
  .append({
    files: ['**/*.md/**'],
    rules: {
      'import/first': 'off',
    },
  })
  .append({
    ignores: ['app/parser/template/**'],
  })
