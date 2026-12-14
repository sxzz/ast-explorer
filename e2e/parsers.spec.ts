import { expect, test, type Page } from '@playwright/test'
import { utoa } from '../app/utils/url'
import { KNOWN_BROKEN, PARSERS } from './parsers'

interface UrlState {
  /** language id */
  l: string
  /** parser id */
  p: string
  /** version override */
  v?: string
}

/** Opens a parser with its code template and default options, then waits for the result. */
async function openParser(page: Page, state: UrlState) {
  await page.goto(`/#${utoa(JSON.stringify(state))}`)
  const output = page.getByTestId('output')
  await expect(output).toHaveAttribute('aria-busy', 'false')
  return output
}

async function expectParsed(page: Page, state: UrlState) {
  const output = await openParser(page, state)
  // `aria-busy` and the error are rendered together, so `count()` needn't wait.
  const error = output.locator('pre')
  const message = (await error.count()) ? await error.textContent() : ''
  expect(message, 'parser error').toBe('')
}

function versionLink(page: Page, pkgName: string) {
  return page.getByRole('link').filter({ hasText: pkgName })
}

test.describe('parses the code template', () => {
  for (const [language, parser] of PARSERS) {
    test(`${language} / ${parser}`, async ({ page }) => {
      test.fail(parser in KNOWN_BROKEN, KNOWN_BROKEN[parser])
      await expectParsed(page, { l: language, p: parser })
    })
  }
})

test.describe('version override', () => {
  test('resolves a range to an exact version', async ({ page }) => {
    await expectParsed(page, { l: 'javascript', p: 'typescript', v: '^5' })
    await expect(versionLink(page, 'typescript')).toContainText(
      /@\s*5\.\d+\.\d+/,
    )
  })

  test('loads an exact version with its own wasm', async ({ page }) => {
    await expectParsed(page, { l: 'ruby', p: 'prism', v: '1.9.0' })
    await expect(versionLink(page, '@ruby/prism')).toContainText('1.9.0')
  })

  test('loads a package root URL', async ({ page }) => {
    const root = 'https://cdn.jsdelivr.net/npm/@ruby/prism@2.1.0/'
    await expectParsed(page, { l: 'ruby', p: 'prism', v: root })
    await expect(versionLink(page, '@ruby/prism')).toContainText(
      `${root}src/parsePrism.js`,
    )
  })

  test('loads an entry file URL', async ({ page }) => {
    await expectParsed(page, {
      l: 'ruby',
      p: 'prism',
      v: 'https://cdn.jsdelivr.net/npm/@ruby/prism@2.0.0/src/parsePrism.js',
    })
  })

  test('rejects a URL when a sibling package must match it', async ({
    page,
  }) => {
    const output = await openParser(page, {
      l: 'javascript',
      p: 'typescript-wasm',
      v: 'https://cdn.jsdelivr.net/npm/typescript@7.1.0/',
    })
    await expect(output.locator('pre')).toContainText(
      'Use a version number or tag instead',
    )
  })
})
