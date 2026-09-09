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
		--yes, -y            Skip all interactions and create a default bunfig.toml
		--env                Set NODE_ENV (development, staging, production)
		--test-template      Create a test template file
		--test-parallel      Enable parallel test execution

	Examples
	  $ create-bunfig
	  $ create-bunfig --yes
	  $ create-bunfig --env=production --test-template
	  $ create-bunfig -y --env=staging --test-parallel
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
			testParallel: {
				type: 'boolean',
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
		testParallel={cli.flags.testParallel}
	/>,
)
