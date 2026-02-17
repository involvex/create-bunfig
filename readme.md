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

### `--help`

Show detailed help information.

```bash
$ npx create-bunfig --help
```

## Generated Configuration

The CLI helps you configure:

- **Runtime**: Default port, JSX factory
- **Test**: Code coverage
- **Install**: Global installation preference

## License

MIT © [Involvex](https://github.com/Involvex)
