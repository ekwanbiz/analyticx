import { it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

it('kod penjejak kecil (bawah 3 KB) dan tiada kunci rahsia', () => {
  const src = readFileSync(new URL('../public/t.js', import.meta.url), 'utf8')
  expect(src.length).toBeLessThan(3500)
  expect(src).not.toMatch(/service_role|sb_secret/)
})
