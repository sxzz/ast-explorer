import { expect, test } from '@playwright/test'
import { utoa } from '../app/utils/url'

test.describe('navbar dropdowns', () => {
  test('stay open after a selection', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'JavaScript', exact: true }).hover()
    const menu = page.getByRole('menu')
    await menu.getByRole('menuitem', { name: 'Rust', exact: true }).click()

    await expect(
      page.getByRole('button', { name: 'Rust', exact: true }),
    ).toBeVisible()
    await expect(menu).toBeVisible()
  })

  test('open one at a time', async ({ page }) => {
    await page.goto('/')
    // Opened from the keyboard, the menu has no pointer close delay and only
    // closes when another one opens.
    await page.getByRole('button', { name: 'JavaScript', exact: true }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('menuitem', { name: 'Rust' })).toBeVisible()

    await page
      .getByRole('button', { name: '@babel/parser', exact: true })
      .hover()
    await expect(
      page.getByRole('menuitem', { name: 'Oxc', exact: true }),
    ).toBeVisible()
    await expect(page.getByRole('menuitem', { name: 'Rust' })).toBeHidden()
  })
})

test.describe('sandbox', () => {
  for (const [language, parser] of [
    ['javascript', 'go-fast'],
    ['astro', 'astro-compiler'],
  ]) {
    test(`${parser} keeps Go's globals out of the page`, async ({ page }) => {
      await page.goto(`/#${utoa(JSON.stringify({ l: language, p: parser }))}`)
      const output = page.getByTestId('output')
      await expect(output).toHaveAttribute('aria-busy', 'false')
      await expect(output.locator('pre')).toHaveCount(0)

      const leaked = await page.evaluate(() =>
        ['Go', 'fs'].filter((name) => name in globalThis),
      )
      expect(leaked).toEqual([])
    })
  }
})
