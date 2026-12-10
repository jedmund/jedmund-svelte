import assert from 'node:assert/strict'
import test from 'node:test'
import {
	getIntParam,
	getOffsetPaginationParams,
	getPaginationParams
} from '../src/lib/server/query-params.ts'

const url = (query: string) => new URL(`https://example.test/api?${query}`)
const limit = (query: string) => getIntParam(url(query), 'limit', { fallback: 5, min: 1, max: 10 })

test('integer params fall back on missing or non-numeric input', () => {
	for (const query of ['', 'limit=', 'limit=%20', 'limit=abc', 'limit=10abc', 'limit=NaN']) {
		assert.equal(limit(query), 5, query)
	}
	assert.equal(limit('limit=Infinity'), 5)
})

test('integer params clamp out-of-range input and round fractions down', () => {
	assert.equal(limit('limit=-5'), 1)
	assert.equal(limit('limit=0'), 1)
	assert.equal(limit('limit=2.9'), 2)
	assert.equal(limit('limit=0.5'), 1)
	assert.equal(limit('limit=11'), 10)
	assert.equal(limit('limit=1e9'), 10)
	assert.equal(limit('limit=%207%20'), 7)
})

test('page pagination never yields NaN', () => {
	assert.deepEqual(getPaginationParams(url('page=abc&limit=-5')), { page: 1, limit: 1 })
	assert.deepEqual(getPaginationParams(url('')), { page: 1, limit: 20 })
	assert.deepEqual(getPaginationParams(url('page=3&limit=500'), { limit: 50 }), {
		page: 3,
		limit: 100
	})
	assert.deepEqual(getPaginationParams(url('limit=x'), { limit: 50 }), { page: 1, limit: 50 })
})

test('offset pagination never yields NaN', () => {
	assert.deepEqual(getOffsetPaginationParams(url('limit=abc&offset=abc'), { limit: 20 }), {
		limit: 20,
		offset: 0
	})
	assert.deepEqual(getOffsetPaginationParams(url('limit=-5&offset=-10')), { limit: 1, offset: 0 })
	assert.deepEqual(getOffsetPaginationParams(url('limit=30&offset=40.7')), {
		limit: 30,
		offset: 40
	})
})
