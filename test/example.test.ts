import {describe, expect, test} from 'bun:test'

describe('Example Tests', () => {
	test('should pass', () => {
		expect(true).toBe(true)
	})

	test('should handle async', async () => {
		const result = await Promise.resolve('hello')
		expect(result).toBe('hello')
	})
})
