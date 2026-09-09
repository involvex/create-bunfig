import {Box, Text, useApp} from 'ink'
import SelectInput from 'ink-select-input'
import Spinner from 'ink-spinner'
import TextInput from 'ink-text-input'
import fs from 'node:fs'
import path from 'node:path'
import {useCallback, useEffect, useState} from 'react'
import {
	defaultBunfigConfig,
	generateBunfigToml,
	type BunfigConfig,
	type Linker,
	type LogLevel,
	type Shell,
} from './generator.js'

type Props = {
	name: string | undefined
	yes: boolean | undefined
	env: string | undefined
	testTemplate: boolean | undefined
	coverage: boolean | undefined
	smol: boolean | undefined
	port: string | undefined
	linker: string | undefined
	registry: string | undefined
}

type JsxPreset = 'none' | 'react' | 'preact'
type ReporterChoice = 'text' | 'lcov'

type Step =
	| 'intro'
	| 'jsx'
	| 'smol'
	| 'telemetry'
	| 'logLevel'
	| 'port'
	| 'coverage'
	| 'coverageReporter'
	| 'coverageThreshold'
	| 'randomize'
	| 'onlyFailures'
	| 'exact'
	| 'linker'
	| 'registry'
	| 'shell'
	| 'silent'
	| 'nodeEnv'
	| 'customEnv1'
	| 'customEnv2'
	| 'customEnv3'
	| 'testTemplate'
	| 'testTemplatePath'
	| 'writing'
	| 'done'

type WizardConfig = {
	jsxPreset: JsxPreset
	smol: boolean
	telemetry: boolean
	logLevel: LogLevel | ''
	port: string
	coverage: boolean
	coverageReporter: ReporterChoice
	coverageThreshold: string
	randomize: boolean
	onlyFailures: boolean
	exact: boolean
	linker: Linker
	registry: string
	shell: Shell
	silent: boolean
	nodeEnv: string
	envVars: Array<{key: string; value: string}>
	testTemplate: boolean
	testTemplatePath: string
}

const platformDefaultShell: Shell =
	process.platform === 'win32' ? 'bun' : 'system'

const defaultWizardConfig: WizardConfig = {
	jsxPreset: 'react',
	smol: false,
	telemetry: true,
	logLevel: '',
	port: '',
	coverage: false,
	coverageReporter: 'text',
	coverageThreshold: '',
	randomize: false,
	onlyFailures: false,
	exact: false,
	linker: 'hoisted',
	registry: '',
	shell: platformDefaultShell,
	silent: false,
	nodeEnv: '',
	envVars: [],
	testTemplate: false,
	testTemplatePath: './test/example.test.ts',
}

function toBunfigConfig(config: WizardConfig): BunfigConfig {
	const port = Number(config.port)
	const threshold = Number(config.coverageThreshold)

	return {
		...defaultBunfigConfig,
		smol: config.smol,
		telemetry: config.telemetry,
		logLevel: config.logLevel === '' ? undefined : config.logLevel,
		jsxImportSource: config.jsxPreset === 'none' ? undefined : config.jsxPreset,
		jsxFactory: config.jsxPreset === 'preact' ? 'h' : undefined,
		jsxFragment: config.jsxPreset === 'preact' ? 'Fragment' : undefined,
		port: config.port === '' || Number.isNaN(port) ? undefined : port,
		coverage: config.coverage,
		coverageThreshold:
			config.coverage &&
			config.coverageThreshold !== '' &&
			!Number.isNaN(threshold)
				? threshold
				: undefined,
		coverageReporter:
			config.coverage && config.coverageReporter === 'lcov'
				? ['text', 'lcov']
				: [],
		exact: config.exact,
		linker: config.linker,
		registry:
			config.registry === '' ? 'https://registry.npmjs.org' : config.registry,
		shell: config.shell,
		silent: config.silent,
	}
}

function generateTestTemplate(): string {
	return `import {describe, expect, test} from 'bun:test';

describe('Example Tests', () => {
	test('should pass', () => {
		expect(true).toBe(true);
	});

	test('should handle async', async () => {
		const result = await Promise.resolve('hello');
		expect(result).toBe('hello');
	});
});
`
}

function writeEnvFile(config: WizardConfig): void {
	const envVars = [
		...(config.nodeEnv === ''
			? []
			: [{key: 'NODE_ENV', value: config.nodeEnv}]),
		...config.envVars,
	]
	const envPath = path.join(process.cwd(), '.env')
	const existing = fs.existsSync(envPath)
		? fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
		: []
	const existingKeys = new Set(
		existing
			.map(line => line.split('=')[0]?.trim() ?? '')
			.filter(key => key.length > 0 && !key.startsWith('#')),
	)
	const toAppend = envVars
		.filter(variable => !existingKeys.has(variable.key))
		.map(variable => `${variable.key}=${variable.value}`)

	if (toAppend.length === 0) {
		return
	}

	// Bun loads .env files automatically, so env vars belong there, not in bunfig.toml.
	const content = existing.join('\n').trimEnd()
	fs.writeFileSync(
		envPath,
		`${content ? `${content}\n\n` : ''}${toAppend.join('\n')}\n`,
	)
}

function BooleanStep({
	question,
	onSelect,
	skipLabel = 'Skip (leave out of file)',
	yesLabel = 'Enable',
}: {
	question: string
	onSelect: (value: boolean) => void
	skipLabel?: string
	yesLabel?: string
}) {
	return (
		<Box flexDirection="column">
			<Text>{question}</Text>
			<SelectInput
				items={[
					{label: skipLabel, value: false},
					{label: yesLabel, value: true},
				]}
				onSelect={(item: {value: boolean}) => {
					onSelect(item.value)
				}}
			/>
		</Box>
	)
}

function TextStep({
	question,
	value,
	onChange,
	onSubmit,
}: {
	question: string
	value: string
	onChange: (value: string) => void
	onSubmit: (value: string) => void
}) {
	return (
		<Box flexDirection="column">
			<Text>{question}</Text>
			<TextInput
				value={value}
				onChange={onChange}
				onSubmit={onSubmit}
			/>
		</Box>
	)
}

export default function App({
	yes,
	env,
	testTemplate: templateFlag,
	coverage: coverageFlag,
	smol: smolFlag,
	port: portFlag,
	linker: linkerFlag,
	registry: registryFlag,
}: Props) {
	const {exit} = useApp()
	const [step, setStep] = useState<Step>(yes ? 'writing' : 'intro')
	const [config, setConfig] = useState<WizardConfig>(defaultWizardConfig)
	const [customEnvIndex, setCustomEnvIndex] = useState(0)
	const [customEnvInput, setCustomEnvInput] = useState('')

	const createTestTemplate = useCallback((wizard: WizardConfig) => {
		const templateDir = path.dirname(wizard.testTemplatePath)
		if (!fs.existsSync(templateDir)) {
			fs.mkdirSync(templateDir, {recursive: true})
		}

		fs.writeFileSync(wizard.testTemplatePath, generateTestTemplate())
	}, [])

	const writeConfig = useCallback(
		(finalConfig: WizardConfig) => {
			setStep('writing')

			const tomlContent = generateBunfigToml(toBunfigConfig(finalConfig))

			setTimeout(() => {
				fs.writeFileSync(path.join(process.cwd(), 'bunfig.toml'), tomlContent)

				writeEnvFile(finalConfig)

				if (finalConfig.testTemplate) {
					createTestTemplate(finalConfig)
				}

				setStep('done')
				setTimeout(() => {
					exit()
					process.exit(0)
				}, 100)
			}, 1000)
		},
		[createTestTemplate, exit],
	)

	useEffect(() => {
		if (yes) {
			const linker =
				linkerFlag === 'isolated' || linkerFlag === 'hoisted'
					? linkerFlag
					: undefined

			const newConfig: WizardConfig = {
				...defaultWizardConfig,
				nodeEnv:
					env === 'production' || env === 'staging'
						? env
						: defaultWizardConfig.nodeEnv,
				testTemplate: templateFlag ?? defaultWizardConfig.testTemplate,
				coverage: coverageFlag ?? defaultWizardConfig.coverage,
				smol: smolFlag ?? defaultWizardConfig.smol,
				port: portFlag ?? defaultWizardConfig.port,
				linker: linker ?? defaultWizardConfig.linker,
				registry: registryFlag ?? defaultWizardConfig.registry,
			}

			setConfig(newConfig)
			writeConfig(newConfig)
		}
	}, [
		yes,
		env,
		templateFlag,
		coverageFlag,
		smolFlag,
		portFlag,
		linkerFlag,
		registryFlag,
		writeConfig,
	])

	const handleCustomEnvSubmit = (value: string) => {
		if (value.trim()) {
			const [key, ...rest] = value.split('=')
			const envValue = rest.join('=')
			if (key && envValue) {
				const newEnvVars = [
					...config.envVars,
					{key: key.trim(), value: envValue.trim()},
				]
				setConfig({...config, envVars: newEnvVars})
			}
		}

		const nextIndex = customEnvIndex + 1
		setCustomEnvIndex(nextIndex)

		if (nextIndex >= 3) {
			setCustomEnvIndex(0)
			setStep('testTemplate')
		} else {
			setStep(`customEnv${nextIndex + 1}` as Step)
		}
	}

	if (step === 'intro') {
		return (
			<Box flexDirection="column">
				<Text>Welcome to create-bunfig! Let's configure your project.</Text>
				<Text>
					Press <Text color="green">Enter</Text> to start.
				</Text>
				<SelectInput
					items={[{label: 'Start', value: 'start'}]}
					onSelect={() => {
						setStep('jsx')
					}}
				/>
			</Box>
		)
	}

	if (step === 'jsx') {
		return (
			<Box flexDirection="column">
				<Text>Select your JSX runtime:</Text>
				<SelectInput
					items={[
						{label: 'React (default)', value: 'react'},
						{label: 'Preact', value: 'preact'},
						{label: 'Skip (no JSX config in file)', value: 'none'},
					]}
					onSelect={(item: {value: JsxPreset}) => {
						setConfig({...config, jsxPreset: item.value})
						setStep('smol')
					}}
				/>
			</Box>
		)
	}

	if (step === 'smol') {
		return (
			<BooleanStep
				question="Enable smol mode? (reduces memory usage at the cost of performance)"
				onSelect={value => {
					setConfig({...config, smol: value})
					setStep('telemetry')
				}}
			/>
		)
	}

	if (step === 'telemetry') {
		return (
			<Box flexDirection="column">
				<Text>Telemetry (anonymous crash reports):</Text>
				<SelectInput
					items={[
						{label: 'Skip (default: enabled, nothing written)', value: 'skip'},
						{label: 'Disable (write telemetry = false)', value: 'disable'},
					]}
					onSelect={(item: {value: 'skip' | 'disable'}) => {
						setConfig({...config, telemetry: item.value === 'disable'})
						setStep('logLevel')
					}}
				/>
			</Box>
		)
	}

	if (step === 'logLevel') {
		return (
			<Box flexDirection="column">
				<Text>Select the runtime log level:</Text>
				<SelectInput
					items={[
						{label: 'Skip (no override)', value: ''},
						{label: 'debug', value: 'debug'},
						{label: 'warn', value: 'warn'},
						{label: 'error', value: 'error'},
					]}
					onSelect={(item: {value: LogLevel | ''}) => {
						setConfig({...config, logLevel: item.value})
						setStep('port')
					}}
				/>
			</Box>
		)
	}

	if (step === 'port') {
		return (
			<TextStep
				question="Enter the default Bun.serve port (press Enter to skip, e.g. 3000):"
				value={config.port}
				onChange={(value: string) => {
					setConfig({...config, port: value})
				}}
				onSubmit={() => {
					setStep('coverage')
				}}
			/>
		)
	}

	if (step === 'coverage') {
		return (
			<BooleanStep
				question="Enable test coverage reporting by default?"
				onSelect={value => {
					setConfig({...config, coverage: value})

					if (value) {
						setStep('coverageReporter')
					} else {
						setStep('randomize')
					}
				}}
			/>
		)
	}

	if (step === 'coverageReporter') {
		return (
			<Box flexDirection="column">
				<Text>Select the coverage reporter:</Text>
				<SelectInput
					items={[
						{label: 'Skip (text only, default)', value: 'text'},
						{label: 'text + lcov (CI-friendly lcov.info)', value: 'lcov'},
					]}
					onSelect={(item: {value: ReporterChoice}) => {
						setConfig({...config, coverageReporter: item.value})
						setStep('coverageThreshold')
					}}
				/>
			</Box>
		)
	}

	if (step === 'coverageThreshold') {
		return (
			<TextStep
				question="Enter a coverage threshold between 0 and 1 (leave empty to skip, e.g. 0.9):"
				value={config.coverageThreshold}
				onChange={(value: string) => {
					setConfig({...config, coverageThreshold: value})
				}}
				onSubmit={() => {
					setStep('randomize')
				}}
			/>
		)
	}

	if (step === 'randomize') {
		return (
			<BooleanStep
				question="Run tests in random order by default? (catches test interdependencies)"
				onSelect={value => {
					setConfig({...config, randomize: value})
					setStep('onlyFailures')
				}}
			/>
		)
	}

	if (step === 'onlyFailures') {
		return (
			<BooleanStep
				question="Show only failed tests by default? (reduces noise in large suites)"
				onSelect={value => {
					setConfig({...config, onlyFailures: value})
					setStep('exact')
				}}
			/>
		)
	}

	if (step === 'exact') {
		return (
			<BooleanStep
				question="Save exact dependency versions instead of caret ranges?"
				onSelect={value => {
					setConfig({...config, exact: value})
					setStep('linker')
				}}
			/>
		)
	}

	if (step === 'linker') {
		return (
			<Box flexDirection="column">
				<Text>Select the install linker strategy:</Text>
				<SelectInput
					items={[
						{label: 'Skip (default: hoisted)', value: 'hoisted'},
						{label: 'isolated (strict, pnpm-like layout)', value: 'isolated'},
					]}
					onSelect={(item: {value: Linker}) => {
						setConfig({...config, linker: item.value})
						setStep('registry')
					}}
				/>
			</Box>
		)
	}

	if (step === 'registry') {
		return (
			<TextStep
				question="Enter the default npm registry (press Enter to skip):"
				value={config.registry}
				onChange={(value: string) => {
					setConfig({...config, registry: value})
				}}
				onSubmit={() => {
					setStep('shell')
				}}
			/>
		)
	}

	if (step === 'shell') {
		return (
			<Box flexDirection="column">
				<Text>Which shell should bun run use for package.json scripts?</Text>
				<SelectInput
					items={[
						{
							label: `Skip (platform default: ${platformDefaultShell})`,
							value: platformDefaultShell,
						},
						{label: "Bun's shell (fast, cross-platform)", value: 'bun'},
						{label: 'System shell (bash/zsh/...)', value: 'system'},
					]}
					onSelect={(item: {value: Shell}) => {
						setConfig({...config, shell: item.value})
						setStep('silent')
					}}
				/>
			</Box>
		)
	}

	if (step === 'silent') {
		return (
			<BooleanStep
				question="Silence the command echo for bun run?"
				onSelect={value => {
					setConfig({...config, silent: value})
					setStep('nodeEnv')
				}}
			/>
		)
	}

	if (step === 'nodeEnv') {
		return (
			<Box flexDirection="column">
				<Text>Select NODE_ENV for your .env file:</Text>
				<SelectInput
					items={[
						{label: "Skip (don't write .env)", value: ''},
						{label: 'development', value: 'development'},
						{label: 'staging', value: 'staging'},
						{label: 'production', value: 'production'},
					]}
					onSelect={(item: {value: string}) => {
						setConfig({...config, nodeEnv: item.value})
						setStep(item.value === '' ? 'testTemplate' : 'customEnv1')
					}}
				/>
				<Text color="gray">
					Environment variables go to .env (which Bun loads automatically),
					never bunfig.toml.
				</Text>
			</Box>
		)
	}

	if (step === 'customEnv1' || step === 'customEnv2' || step === 'customEnv3') {
		const envNumber = Number(step.charAt(step.length - 1))
		return (
			<Box flexDirection="column">
				<Text>
					Enter custom environment variable {envNumber}/3 (format: KEY=value):
				</Text>
				<Text color="gray">Press Enter to skip remaining</Text>
				<TextInput
					value={customEnvInput}
					onChange={(value: string) => {
						setCustomEnvInput(value)
					}}
					onSubmit={(value: string) => {
						handleCustomEnvSubmit(value)
						setCustomEnvInput('')
					}}
				/>
			</Box>
		)
	}

	if (step === 'testTemplate') {
		return (
			<BooleanStep
				question="Create a test template file?"
				skipLabel="Skip (don't create)"
				yesLabel="Create"
				onSelect={value => {
					setConfig({...config, testTemplate: value})

					if (value) {
						setStep('testTemplatePath')
					} else {
						writeConfig({...config, testTemplate: value})
					}
				}}
			/>
		)
	}

	if (step === 'testTemplatePath') {
		return (
			<TextStep
				question="Enter the test template path (default: ./test/example.test.ts):"
				value={config.testTemplatePath}
				onChange={(value: string) => {
					setConfig({...config, testTemplatePath: value})
				}}
				onSubmit={() => {
					writeConfig(config)
				}}
			/>
		)
	}

	if (step === 'writing') {
		return (
			<Box>
				<Text>
					<Spinner type="dots" /> Writing bunfig.toml...
				</Text>
			</Box>
		)
	}

	if (step === 'done') {
		return (
			<Box flexDirection="column">
				<Text color="green">✔ bunfig.toml created successfully!</Text>
				{config.envVars.length > 0 && (
					<Text color="cyan">✔ Environment variables written to .env</Text>
				)}
				{config.testTemplate && (
					<Text color="cyan">
						✔ Test template created at {config.testTemplatePath}
					</Text>
				)}
			</Box>
		)
	}

	return null
}
