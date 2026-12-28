# .github/workflows

Workflows that are run in CI

## CI

All CI scripts can be [`run as a workflow trigger`](https://github.com/roninjin10/server-boilerplate/actions)

### lint.yml

Runs prettier and eslint

### publish-dry.yml

Runs npm publish without actually publishing to check that publishing will still work

### tests.yml

Runs test script

### typecheck.yml

Runs the typechecker. Since build is done (faster) with babel typechecker must be run as a seperate lint step.

## CD

### docker.yml

Builds Docker images on pull requests, main pushes and releases. To publish both images to Docker Hub, run this workflow manually on `main` with `publish` enabled.

### publish.yml

Publishes package to npm on release
