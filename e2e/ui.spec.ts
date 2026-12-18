import { expect, test, type Page } from '@playwright/test'
import { atou, utoa } from '../app/utils/url'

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

test.describe('language switch', () => {
  const state = async (page: Page) =>
    JSON.parse(atou((await page.evaluate(() => location.hash)).slice(1)))

  test('keeps the code the user typed', async ({ page }) => {
    const userCode = 'const answer = 42'
    await page.goto(
      `/#${utoa(JSON.stringify({ l: 'javascript', c: userCode }))}`,
    )

    await page.getByRole('button', { name: 'JavaScript', exact: true }).hover()
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Rust', exact: true })
      .click()

    await expect(
      page.getByRole('button', { name: 'Rust', exact: true }),
    ).toBeVisible()
    await expect.poll(async () => (await state(page)).l).toBe('rust')
    await expect.poll(async () => (await state(page)).c).toBe(userCode)
  })

  test('replaces an untouched example with the new language one', async ({
    page,
  }) => {
    await page.goto('/')

    await page.getByRole('button', { name: 'JavaScript', exact: true }).hover()
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Rust', exact: true })
      .click()

    await expect(
      page.getByRole('button', { name: 'Rust', exact: true }),
    ).toBeVisible()
    // The example equals the new template, so the hash drops the code.
    await expect.poll(async () => (await state(page)).c).toBe('')
  })
})
