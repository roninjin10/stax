import { once } from 'node:events'
import type { Duplex } from 'node:stream'
import { PassThrough } from 'node:stream'
import { stripVTControlCharacters } from 'node:util'

import { render } from 'ink'
import * as React from 'react'
import { describe, expect, it } from 'vitest'

import { App } from './App'
import type { Screen } from './constants'

function renderApp(screen: Screen) {
  const stdin: Duplex = Object.assign(new PassThrough(), {
    isTTY: true,
    setRawMode: () => undefined,
  })
  const stdout: Duplex = new PassThrough()
  const { unmount } = render(<App initalScreen={screen} />, {
    stdin: stdin as NodeJS.ReadStream,
    stdout: stdout as NodeJS.WriteStream,
    debug: true, // Write each frame immediately, including in CI.
  })
  return {
    read: () => stripVTControlCharacters(stdout.read()?.toString() ?? ''),
    async press(key: string) {
      // Ink resumes stdin when the new screen subscribes to keyboard input.
      await once(stdin, 'resume')
      stdin.write(key)
    },
    unmount,
  }
}

describe('App', () => {
  it.each<[Screen, string]>([
    ['forge', 'Forge'],
    ['cast', 'Cast'],
    ['anvil', 'Anvil'],
    ['chisel', 'Chisel'],
    ['docs', 'Docs'],
  ])('starts on the requested %s screen', (screen, title) => {
    const app = renderApp(screen)
    try {
      expect(app.read().split('\n')[0]).toBe(title)
    } finally {
      app.unmount()
    }
  })

  it('opens docs from the menu and returns to the menu', async () => {
    const app = renderApp('main')
    try {
      expect(app.read()).toContain('Press d for links to docs')
      await app.press('d')
      expect(app.read()).toContain('Press m to return to main screen')
      await app.press('m')
      expect(app.read()).toContain('Welcome to Smithy for Forge')
    } finally {
      app.unmount()
    }
  })
})
