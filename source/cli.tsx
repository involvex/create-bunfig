#!/usr/bin/env node
/* import React from 'react'; */
import {render} from 'ink'
import meow from 'meow'
import App from './app.js'

const cli = meow(
	`
	Usage
	  $ create-bunfig

	Options
		--yes, -y           Skip all interactions and create a default bunfig.toml
		--env               Set NODE_ENV (development, staging, production)
		--test-template     Create a test template file
		--coverage          Enable test coverage reporting
		--smol              Enable smol mode (reduced memory usage)
		--port              Default port for Bun.serve
		--linker            Install linker strategy (hoisted, isolated)
		--registry          Default npm registry URL

	Examples
	  $ create-bunfig
	  $ create-bunfig --yes
	  $ create-bunfig --yes --coverage --smol
	  $ create-bunfig --yes --port=8080 --linker=isolated
	  $ create-bunfig --env=production --test-template
`,
	{
		importMeta: import.meta,
		flags: {
			yes: {
				type: 'boolean',
				shortFlag: 'y',
			},
			name: {
				type: 'string',
			},
			env: {
				type: 'string',
			},
			testTemplate: {
				type: 'boolean',
			},
			coverage: {
				type: 'boolean',
			},
			smol: {
				type: 'boolean',
			},
			port: {
				type: 'string',
			},
			linker: {
				type: 'string',
			},
			registry: {
				type: 'string',
			},
		},
	},
)

render(
	<App
		name={cli.flags.name}
		yes={cli.flags.yes}
		env={cli.flags.env}
		testTemplate={cli.flags.testTemplate}
		coverage={cli.flags.coverage}
		smol={cli.flags.smol}
		port={cli.flags.port}
		linker={cli.flags.linker}
		registry={cli.flags.registry}
	/>,
)
