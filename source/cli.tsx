#!/usr/bin/env node
/* import React from 'react'; */
import {render} from 'ink';
import meow from 'meow';
import App from './app.js';

const cli = meow(
	`
	Usage
	  $ create-bunfig

	Options
		--yes, -y  Skip all interactions and create a default bunfig.toml
		--name     Your name (optional, legacy)

	Examples
	  $ create-bunfig
	  $ create-bunfig --yes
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
		},
	},
);

render(<App name={cli.flags.name} yes={cli.flags.yes} />);
