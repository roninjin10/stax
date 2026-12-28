// @vitest-environment node
import { run, tsSol } from '@roninjin10/ts-sol'
import { expect, it } from 'vitest'

it('executes Forge bytecode and decodes the returned Solidity string', async () => {
  const script = tsSol`
    contract Script {
      function run() external pure returns (string memory) {
        return "Hello, World!";
      }
    }
  `
  expect(await run(script)).toBe('Hello, World!')
})
