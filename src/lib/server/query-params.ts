/**
 * Integer query parameters (page, limit, offset) for API routes.
 *
 * Policy: bad input never fails the request. A missing or non-numeric value
 * (`?page=abc`) falls back to the default, fractions round down, and anything
 * outside the allowed range is clamped (`?limit=-5` becomes the minimum). The
 * result is always a finite integer, so it is safe for Prisma and cache keys.
 *
 * No `$lib` imports, so tests can load this module directly.
 */

export interface IntParamOptions {
	fallback: number
	min: number
	max?: number
}

export function getIntParam(url: URL, name: string, options: IntParamOptions): number {
	const { fallback, min, max = Number.MAX_SAFE_INTEGER } = options
	const raw = url.searchParams.get(name)?.trim()
	const value = raw ? Number(raw) : Number.NaN
	if (!Number.isFinite(value)) return fallback
	return Math.min(max, Math.max(min, Math.floor(value)))
}

// Page-based pagination
export interface PaginationParams {
	page: number
	limit: number
}

export function getPaginationParams(
	url: URL,
	defaults: { limit?: number; maxLimit?: number } = {}
): PaginationParams {
	const { limit: defaultLimit = 20, maxLimit = 100 } = defaults
	return {
		page: getIntParam(url, 'page', { fallback: 1, min: 1 }),
		limit: getIntParam(url, 'limit', { fallback: defaultLimit, min: 1, max: maxLimit })
	}
}

// Offset-based pagination (used by albums, photos, universe)
export interface OffsetPaginationParams {
	limit: number
	offset: number
}

export function getOffsetPaginationParams(
	url: URL,
	defaults: { limit?: number; maxLimit?: number } = {}
): OffsetPaginationParams {
	const { limit: defaultLimit = 50, maxLimit = 100 } = defaults
	return {
		limit: getIntParam(url, 'limit', { fallback: defaultLimit, min: 1, max: maxLimit }),
		offset: getIntParam(url, 'offset', { fallback: 0, min: 0 })
	}
}
