/**
 * bunfig.toml generator.
 *
 * Every emitted key is documented in Bun's official bunfig docs
 * (docs/bunfig.md, https://bun.sh/docs/runtime/bunfig) so the generated
 * file is always valid. Options left at their default value are omitted,
 * and advanced options are included as commented examples.
 */

export type LogLevel = 'debug' | 'warn' | 'error'
export type Linker = 'hoisted' | 'isolated'
export type Shell = 'bun' | 'system'
export type Prefer = 'online' | 'offline' | 'latest'
export type AutoInstallMode = 'auto' | 'force' | 'disable' | 'fallback'
export type CoverageReporter = 'text' | 'lcov'

const defaultRegistry = 'https://registry.npmjs.org'
const defaultCoverageDir = 'coverage'
const platformDefaultShell: Shell =
	process.platform === 'win32' ? 'bun' : 'system'

export type BunfigConfig = {
	// Runtime (top-level fields)
	smol: boolean
	telemetry: boolean
	logLevel: LogLevel | undefined
	envLoadingDisabled: boolean
	consoleDepth: number | undefined
	jsxImportSource: string | undefined
	jsxFactory: string | undefined
	jsxFragment: string | undefined
	preload: string[]

	// [serve]
	port: number | undefined

	// [test]
	testRoot: string
	testPreload: string[]
	coverage: boolean
	coverageThreshold: number | undefined
	coverageReporter: CoverageReporter[]
	coverageDir: string
	coverageSkipTestFiles: boolean
	coveragePathIgnorePatterns: string[]
	randomize: boolean
	seed: number | undefined
	rerunEach: number
	retry: number
	onlyFailures: boolean
	pathIgnorePatterns: string[]
	junitPath: string | undefined

	// [install]
	exact: boolean
	registry: string
	optional: boolean
	dev: boolean
	peer: boolean
	production: boolean
	frozenLockfile: boolean
	saveTextLockfile: boolean
	offline: boolean
	prefer: Prefer
	auto: AutoInstallMode
	linker: Linker
	minimumReleaseAge: number | undefined

	// [run]
	shell: Shell
	aliasNode: boolean
	silent: boolean
	elideLines: number
	noOrphans: boolean
}

export const defaultBunfigConfig: BunfigConfig = {
	smol: false,
	telemetry: true,
	logLevel: undefined,
	envLoadingDisabled: false,
	consoleDepth: undefined,
	jsxImportSource: undefined,
	jsxFactory: undefined,
	jsxFragment: undefined,
	preload: [],
	port: undefined,
	testRoot: '.',
	testPreload: [],
	coverage: false,
	coverageThreshold: undefined,
	coverageReporter: [],
	coverageDir: defaultCoverageDir,
	coverageSkipTestFiles: false,
	coveragePathIgnorePatterns: [],
	randomize: false,
	seed: undefined,
	rerunEach: 0,
	retry: 0,
	onlyFailures: false,
	pathIgnorePatterns: [],
	junitPath: undefined,
	exact: false,
	registry: defaultRegistry,
	optional: true,
	dev: true,
	peer: true,
	production: false,
	frozenLockfile: false,
	saveTextLockfile: true,
	offline: false,
	prefer: 'online',
	auto: 'auto',
	linker: 'hoisted',
	minimumReleaseAge: undefined,
	shell: platformDefaultShell,
	aliasNode: false,
	silent: false,
	elideLines: 0,
	noOrphans: false,
}

function quote(value: string): string {
	return `"${value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`
}

function tomlArray(items: string[]): string {
	return `[${items.map(item => quote(item)).join(', ')}]`
}

function buildTestSection(config: BunfigConfig): string[] {
	const lines: string[] = []

	if (config.testRoot !== '.') {
		lines.push(`root = ${quote(config.testRoot)}`)
	}

	if (config.testPreload.length > 0) {
		lines.push(`preload = ${tomlArray(config.testPreload)}`)
	}

	if (config.pathIgnorePatterns.length > 0) {
		lines.push(`pathIgnorePatterns = ${tomlArray(config.pathIgnorePatterns)}`)
	}

	if (config.coverage) {
		lines.push('coverage = true')

		if (config.coverageThreshold !== undefined) {
			lines.push(`coverageThreshold = ${config.coverageThreshold}`)
		}

		const isDefaultReporter =
			config.coverageReporter.length === 1 &&
			config.coverageReporter[0] === 'text'
		if (config.coverageReporter.length > 0 && !isDefaultReporter) {
			lines.push(`coverageReporter = ${tomlArray(config.coverageReporter)}`)
		}

		if (config.coverageDir !== defaultCoverageDir) {
			lines.push(`coverageDir = ${quote(config.coverageDir)}`)
		}

		if (config.coverageSkipTestFiles) {
			lines.push('coverageSkipTestFiles = true')
		}

		if (config.coveragePathIgnorePatterns.length > 0) {
			lines.push(
				`coveragePathIgnorePatterns = ${tomlArray(config.coveragePathIgnorePatterns)}`,
			)
		}
	}

	if (config.randomize) {
		lines.push('randomize = true')

		if (config.seed !== undefined) {
			lines.push(`seed = ${config.seed}`)
		}
	}

	if (config.rerunEach > 0) {
		lines.push(`rerunEach = ${config.rerunEach}`)
	}

	if (config.retry > 0) {
		lines.push(`retry = ${config.retry}`)
	}

	if (config.onlyFailures) {
		lines.push('onlyFailures = true')
	}

	if (config.junitPath !== undefined) {
		lines.push('[test.reporter]', `junit = ${quote(config.junitPath)}`)
	}

	if (lines.length === 0) {
		return []
	}

	return ['[test]', ...lines]
}

function buildInstallSection(config: BunfigConfig): string[] {
	const lines: string[] = []

	if (config.exact) {
		lines.push('# Save exact versions instead of caret ranges', 'exact = true')
	}

	if (config.registry !== defaultRegistry) {
		lines.push(`registry = ${quote(config.registry)}`)
	}

	if (!config.optional) {
		lines.push('optional = false')
	}

	if (!config.dev) {
		lines.push('dev = false')
	}

	if (!config.peer) {
		lines.push('peer = false')
	}

	if (config.production) {
		lines.push(
			'# Production mode: skip devDependencies and freeze the lockfile',
			'production = true',
		)
	}

	if (config.frozenLockfile) {
		lines.push('frozenLockfile = true')
	}

	if (!config.saveTextLockfile) {
		lines.push(
			'# Generate a binary bun.lockb instead of the text-based bun.lock',
			'saveTextLockfile = false',
		)
	}

	if (config.offline) {
		lines.push(
			'# Never touch the network; only resolve from the local cache',
			'offline = true',
		)
	}

	if (config.prefer !== 'online') {
		lines.push(`prefer = ${quote(config.prefer)}`)
	}

	if (config.auto !== 'auto') {
		lines.push(`auto = ${quote(config.auto)}`)
	}

	if (config.linker === 'isolated') {
		lines.push(
			'# Isolated installs: link dependencies inside each package installation',
			'linker = "isolated"',
		)
	}

	if (config.minimumReleaseAge !== undefined) {
		lines.push(
			'# Only install package versions published at least this many seconds ago',
			`minimumReleaseAge = ${config.minimumReleaseAge}`,
		)
	}

	if (lines.length === 0) {
		return []
	}

	return ['[install]', ...lines]
}

function buildRunSection(config: BunfigConfig): string[] {
	const lines: string[] = []

	if (config.shell !== platformDefaultShell) {
		lines.push(`shell = ${quote(config.shell)}`)
	}

	if (config.aliasNode) {
		lines.push(
			'# Alias node to bun for all bun run commands (same as bun --bun)',
			'bun = true',
		)
	}

	if (config.silent) {
		lines.push('# Suppress printing the command being run', 'silent = true')
	}

	if (config.elideLines > 0) {
		lines.push(
			'# Truncate filtered output to its last N lines',
			`elide-lines = ${config.elideLines}`,
		)
	}

	if (config.noOrphans) {
		lines.push(
			'# Kill descendant processes when the parent process goes away',
			'noOrphans = true',
		)
	}

	if (lines.length === 0) {
		return []
	}

	return ['[run]', ...lines]
}

export function generateBunfigToml(config: BunfigConfig): string {
	const lines: string[] = []

	lines.push(
		'# bunfig.toml generated by create-bunfig',
		'# https://bun.sh/docs/runtime/bunfig',
		'',
	)

	// Runtime (top-level fields).
	if (config.smol) {
		lines.push(
			'# Reduce memory usage at the cost of performance',
			'smol = true',
			'',
		)
	}

	if (!config.telemetry) {
		lines.push(
			'# Disable telemetry (anonymous crash reports); same as DO_NOT_TRACK=1',
			'telemetry = false',
			'',
		)
	}

	if (config.logLevel !== undefined) {
		lines.push(`logLevel = ${quote(config.logLevel)}`, '')
	}

	if (config.envLoadingDisabled) {
		lines.push('# Disable automatic .env file loading', 'env = false', '')
	}

	if (config.consoleDepth !== undefined) {
		lines.push('[console]', `depth = ${config.consoleDepth}`, '')
	}

	if (config.jsxImportSource !== undefined) {
		lines.push('# JSX handling')

		if (config.jsxFactory !== undefined) {
			lines.push(`jsxFactory = ${quote(config.jsxFactory)}`)
		}

		if (config.jsxFragment !== undefined) {
			lines.push(`jsxFragment = ${quote(config.jsxFragment)}`)
		}

		lines.push(`jsxImportSource = ${quote(config.jsxImportSource)}`, '')
	}

	if (config.preload.length > 0) {
		lines.push(
			'# Scripts to run before `bun run`-ing a file or script',
			`preload = ${tomlArray(config.preload)}`,
			'',
		)
	}

	if (config.port !== undefined) {
		lines.push('[serve]', `port = ${config.port}`, '')
	}

	const testSection = buildTestSection(config)
	if (testSection.length > 0) {
		lines.push(...testSection, '')
	}

	const installSection = buildInstallSection(config)
	if (installSection.length > 0) {
		lines.push(...installSection, '')
	}

	const runSection = buildRunSection(config)
	if (runSection.length > 0) {
		lines.push(...runSection, '')
	}

	// Advanced options as commented examples.
	lines.push(
		'# Advanced options (uncomment to use)',
		'#',
		'# [define]',
		'# "process.env.NODE_ENV" = \'"production"\'',
		'',
		'# [loader]',
		'# ".bagel" = "tsx"',
		'',
		'# [install.scopes]',
		'# myorg = { token = "$npm_token", url = "https://registry.myorg.com/" }',
		'',
	)

	return `${lines.join('\n').trimEnd()}\n`
}
