import { AbstractConnector } from '@web3-react/abstract-connector'
import type { providers } from 'ethers'

export class UseDappConnector extends AbstractConnector {
  constructor(
    private readonly chainId: number,
    private readonly address: string,
    public readonly getProvider: () => Promise<providers.JsonRpcProvider>,
  ) {
    super()
  }

  async deactivate(): Promise<void> {
    // RainbowKit owns the wallet connection, so detaching useDapp must leave it open.
  }

  getChainId = async () => this.chainId
  getAccount = async () => this.address
  activate = async () => {
    const provider = await this.getProvider()
    await provider.ready
    return {
      account: this.address,
      chainId: this.chainId,
      provider,
    }
  }
}
