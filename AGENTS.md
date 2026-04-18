# create-bunfig

CLI tool that interactively generates `bunfig.toml` for Bun projects.

## Commands

- `bun run dev` - Run CLI from source (no build needed)
- `bun run build` - Compile TypeScript to dist/
- `bun run test` - Run prettier --check, xo, ava
- `bun run prebuild` - Runs format → lint:fix → typecheck (required before build)

## Architecture

- Entry: `source/cli.tsx` → `dist/source/cli.js`
- Main app: `source/app.tsx` (Ink/React terminal UI)
- Tests: `test.tsx` (ava with ts-node/esm)

## Notes

- Uses Ink (React for terminal) - components use .tsx
- Prebuild must pass before build will succeed
- Tests use ava, not bun test
