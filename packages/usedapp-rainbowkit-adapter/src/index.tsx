import { useEthers } from '@usedapp/core'
import { useEffect } from 'react'
import { useAccount, useNetwork } from 'wagmi'

import { UseDappConnector } from './connector'

/**
 * Connects RainbowKit to useDapp
 * When rainbowkit connection changes, useDapp is activated with the connection
 * When the rainbow connection goes away, useDapp is deactivated
 */
export const UseDappRainbowKitAdapter: React.FC = () => {
  const { activate, deactivate } = useEthers()

  const { address, connector } = useAccount()
  const { chain } = useNetwork()

  useEffect(() => {
    if (!connector || !address || !chain) {
      deactivate()
      return
    }
    connector.getProvider().then(async (provider) => {
      await provider.ready
      activate(
        new UseDappConnector(
          chain.id,
          address,
          connector.getProvider.bind(connector),
        ),
      )
    })
  }, [connector, chain, address])

  return <></>
}
