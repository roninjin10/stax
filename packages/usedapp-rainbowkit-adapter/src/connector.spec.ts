import { providers } from 'ethers'
import { expect, it, vi } from 'vitest'

import { UseDappConnector } from './connector'

const account = '0x1234'

it('activates with the selected chain, account and ready provider', async () => {
  const provider = new providers.StaticJsonRpcProvider(undefined, 10)
  const getProvider = vi.fn(async () => provider)
  const connector = new UseDappConnector(10, account, getProvider)
  await expect(connector.activate()).resolves.toEqual({
    account,
    chainId: 10,
    provider,
  })
  await expect(connector.getAccount()).resolves.toBe(account)
  await expect(connector.getChainId()).resolves.toBe(10)
  await expect(connector.deactivate()).resolves.toBeUndefined()
  expect(getProvider).toHaveBeenCalledOnce()
})

it('reports provider rejection instead of activating a partial account', async () => {
  const connector = new UseDappConnector(10, account, async () => {
    throw new Error('provider unavailable')
  })
  await expect(connector.activate()).rejects.toThrow('provider unavailable')
})
