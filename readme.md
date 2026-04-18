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

### `--test-parallel`

Enable parallel test execution in the generated config.

```bash
$ npx create-bunfig --test-parallel
```

### `--help`

Show detailed help information.

```bash
$ npx create-bunfig --help
```

## Interactive Prompts

The CLI guides you through configuring:

1. **Runtime** - Port, host, output directory
2. **Environment** - NODE_ENV selection and custom env variables
3. **Test** - Coverage, parallel execution, watch mode
4. **Test Template** - Optionally scaffold a test file
5. **Install** - Global installation preference

## Generated Configuration

The generated `bunfig.toml` includes:

- `[install]` - Installation settings
- `[test]` - Test runner configuration (coverage, parallel, watch)
- `[dev]` - Development server settings (port, host)
- `[build]` - Build output settings
- `[run]` - Runtime and environment variables

## License

MIT © [Involvex](https://github.com/Involvex)
