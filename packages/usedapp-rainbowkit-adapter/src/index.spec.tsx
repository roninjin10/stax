import { act, cleanup, render, waitFor } from '@testing-library/react'
import type { AbstractConnector } from '@web3-react/abstract-connector'
import { afterEach, assert, beforeEach, describe, expect, it, vi } from 'vitest'

import { UseDappRainbowKitAdapter } from './index'

const activate = vi.fn<[AbstractConnector], void>()
const deactivate = vi.fn()
const wallet = {
  address: '0x0000000000000000000000000000000000000001',
  chain: { id: 10 },
  connector: { getProvider: vi.fn(), disconnect: vi.fn() },
}
let connection: Partial<typeof wallet>

vi.mock('@usedapp/core', () => ({
  useEthers: () => ({ activate, deactivate }),
}))

vi.mock('wagmi', () => ({
  useAccount: () => ({
    address: connection.address,
    connector: connection.connector,
  }),
  useNetwork: () => ({ chain: connection.chain }),
}))

beforeEach(() => {
  vi.resetAllMocks()
  connection = { ...wallet }
  wallet.connector.getProvider.mockResolvedValue({ ready: Promise.resolve() })
})

afterEach(cleanup)

describe('UseDappRainbowKitAdapter', () => {
  it('renders nothing and waits for the wagmi provider before activating useDapp', async () => {
    let markReady!: () => void
    const ready = new Promise<void>((resolve) => {
      markReady = resolve
    })
    const provider = { ready }
    const providerPromise = Promise.resolve(provider)
    wallet.connector.getProvider.mockReturnValue(providerPromise)

    const { container } = render(<UseDappRainbowKitAdapter />)
    expect(container).toHaveProperty('firstChild', null)
    await act(async () => {
      await providerPromise
    })
    expect(activate).not.toHaveBeenCalled()

    markReady()
    await waitFor(() => expect(activate).toHaveBeenCalledTimes(1))
    expect(deactivate).not.toHaveBeenCalled()

    const connector = activate.mock.calls[0]?.[0]
    assert(connector)
    expect(await connector.getChainId()).toBe(wallet.chain.id)
    expect(await connector.getAccount()).toBe(wallet.address)
    expect(await connector.activate()).toEqual({
      account: wallet.address,
      chainId: wallet.chain.id,
      provider,
    })

    connector.deactivate()
    expect(wallet.connector.disconnect).not.toHaveBeenCalled()
  })

  it.each(['address', 'chain', 'connector'])(
    'deactivates useDapp when the wagmi %s disappears',
    async (missing) => {
      const { rerender } = render(<UseDappRainbowKitAdapter />)
      await waitFor(() => expect(activate).toHaveBeenCalledTimes(1))

      connection = { ...wallet, [missing]: undefined }
      rerender(<UseDappRainbowKitAdapter />)

      expect(deactivate).toHaveBeenCalledTimes(1)
      expect(wallet.connector.getProvider).toHaveBeenCalledTimes(1)
      expect(wallet.connector.disconnect).not.toHaveBeenCalled()
    },
  )
})
