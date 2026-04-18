/* import React from 'react'; */
import {render} from 'ink-testing-library'
import App from './source/app.js'
import test from 'ava'

test('greet unknown user', t => {
	const {lastFrame} = render(
		<App
			name={undefined}
			yes={false}
		/>,
	)

	t.true(lastFrame()?.includes('Welcome to create-bunfig'))
})

test('greet user with a name', t => {
	const {lastFrame} = render(
		<App
			name="Jane"
			yes={false}
		/>,
	)

	t.true(lastFrame()?.includes('Welcome to create-bunfig'))
})
