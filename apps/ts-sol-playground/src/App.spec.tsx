import { run } from '@roninjin10/ts-sol'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { App } from './App'

vi.mock('@roninjin10/ts-sol', () => ({
  run: vi.fn(),
  tsSol: (parts: TemplateStringsArray) => parts.join(''),
}))

afterEach(cleanup)

it('runs only on demand and retries or repeats with one click', async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  let finish!: (result: string) => void
  vi.mocked(run)
    .mockRejectedValueOnce(new Error('Run failed'))
    .mockReturnValueOnce(new Promise((resolve) => (finish = resolve)))
    .mockResolvedValueOnce('Hello again!')

  render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  )
  const button = screen.getByRole('button', { name: 'Click to run tx' })
  expect(screen.queryByRole('status')).toBeNull()
  expect(run).not.toHaveBeenCalled()

  fireEvent.click(button)
  expect((await screen.findByRole('alert')).textContent).toBe('Run failed')
  expect(run).toHaveBeenCalledTimes(1)

  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  await screen.findByText('Running...')
  expect(button.hasAttribute('disabled')).toBe(true)
  finish('Hello, World!')
  await screen.findByText('Hello, World!')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(run).toHaveBeenCalledTimes(2)

  fireEvent.click(button)
  await screen.findByText('Hello again!')
  expect(run).toHaveBeenCalledTimes(3)
})
