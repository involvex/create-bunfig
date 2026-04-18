import pluginReact from 'eslint-plugin-react'
import {defineConfig} from 'eslint/config'
import tseslint from 'typescript-eslint'
import globals from 'globals'
import js from '@eslint/js'

export default defineConfig([
	{
		ignores: ['dist/', 'node_modules/', 'test/'],
		files: ['**/*.{js,mjs,cjs}'],
		plugins: {js},
		extends: ['js/recommended'],
		languageOptions: {globals: {...globals.node}},
	},
	...tseslint.configs.recommended,
	{
		files: ['**/*.{ts,mts,cts,jsx,tsx}'],
		ignores: ['test/**/*.ts'],
		languageOptions: {
			globals: {...globals.node},
			ecmaVersion: 'latest',
			sourceType: 'module',
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
				allowDefaultProject: ['test/**/*.ts'],
			},
		},
	},
	{
		files: ['**/*.jsx', '**/*.tsx'],
		...pluginReact.configs.flat['recommended'],
		settings: {
			react: {version: 'detect'},
			jsxRuntime: 'automatic',
		},
		rules: {
			'react/react-in-jsx-scope': 'off',
			'react/jsx-uses-react': 'off',
			'@typescript-eslint/no-unused-vars': [
				'error',
				{
					argsIgnorePattern: '^_',
					varsIgnorePattern: '^_',
					caughtErrorsIgnorePattern: '^_',
				},
			],
		},
	},
])
