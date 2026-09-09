# create-bunfig

> Interactively create a `bunfig.toml` configuration file for your Bun projects.

[![npm version](https://badge.fury.io/js/create-bunfig.svg)](https://badge.fury.io/js/create-bunfig)

## Usage

```bash
$ npx create-bunfig
```

This will launch an interactive guide to help you configure your `bunfig.toml`.

## Options

### `--yes`, `-y`

Skip all interactions and generate a default `bunfig.toml` configuration.

```bash
$ npx create-bunfig --yes
```

### `--env`

Set the default NODE_ENV (development, staging, production).

```bash
$ npx create-bunfig --env=production
```

### `--test-template`

Create a test template file at `./test/example.test.ts`.

```bash
$ npx create-bunfig --test-template
```

### `--coverage`

Enable test coverage reporting in the generated config.

```bash
$ npx create-bunfig --coverage
```

### `--smol`

Enable smol mode (reduced memory usage at the cost of performance).

```bash
$ npx create-bunfig --smol
```

### `--port`

Set the default port for `Bun.serve` (`[serve] port`).

```bash
$ npx create-bunfig --port=8080
```

### `--linker`

Set the install linker strategy (`hoisted` or `isolated`).

```bash
$ npx create-bunfig --linker=isolated
```

### `--registry`

Set the default npm registry URL.

```bash
$ npx create-bunfig --registry=https://registry.myorg.com
```

### `--help`

Show detailed help information.

```bash
$ npx create-bunfig --help
```

## Interactive Prompts

The CLI guides you through configuring:

1. **Runtime** - JSX preset, smol mode, telemetry, log level
2. **Serve** - Default `Bun.serve` port
3. **Test** - Coverage, threshold, reporter, randomize, only-failures
4. **Install** - Exact versions, linker strategy, registry
5. **Run** - Shell (Bun/system), silent mode
6. **Environment** - NODE_ENV and custom variables written to `.env`
7. **Test Template** - Optionally scaffold a test file

## Generated Configuration

Every emitted key is valid according to [Bun's bunfig docs](https://bun.sh/docs/runtime/bunfig). Options left at their default are omitted, and advanced options are included as commented examples:

- Top-level runtime options - `smol`, `telemetry`, `logLevel`, `env`, JSX handling, `[console] depth`
- `[serve]` - default port
- `[test]` - coverage, `coverageThreshold`, `coverageReporter`, `randomize`/`seed`, `onlyFailures`, `preload`, `pathIgnorePatterns`
- `[install]` - `exact`, `registry`, `linker`, `minimumReleaseAge`
- `[run]` - `shell`, `bun`, `silent`, `elide-lines`, `noOrphans`

Environment variables are written to a `.env` file (which Bun loads automatically), not to `bunfig.toml`.

## License

MIT © [Involvex](https://github.com/Involvex)
