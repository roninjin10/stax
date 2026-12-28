import { run, tsSol } from '@roninjin10/ts-sol'
import { useQuery } from '@tanstack/react-query'

const forgeScript = tsSol`
contract Script {
    function run() external returns (string memory) {
        return "Hello, World!";
    }
}
`

export const App = () => {
  const { data, error, isFetching, isError, refetch } = useQuery(
    ['helloWorldQuery'],
    () => run(forgeScript),
    { enabled: false, retry: false },
  )

  return (
    <div>
      <button type="button" disabled={isFetching} onClick={() => refetch()}>
        {isError ? 'Retry' : 'Click to run tx'}
      </button>
      {isFetching ? (
        <div role="status">Running...</div>
      ) : isError ? (
        <div role="alert">
          {error instanceof Error ? error.message : 'The transaction failed.'}
        </div>
      ) : (
        data && <div role="status">{data}</div>
      )}
    </div>
  )
}
