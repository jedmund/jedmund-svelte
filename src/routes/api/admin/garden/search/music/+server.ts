import redis from '$lib/server/redis-client'
import { searchAlbums } from '$lib/server/apple-music-client'
import { getArtworkUrl } from '$lib/types/apple-music'

import type { RequestHandler } from './$types'
import { jsonResponse, errorResponse, getIntParam } from '$lib/server/api-utils'
import { safeKey } from '$lib/server/cache-keys'

const CACHE_TTL = 60 * 60 // 1 hour

export const GET: RequestHandler = async (event) => {
	const query = event.url.searchParams.get('q')?.trim()
	if (!query) {
		return errorResponse('Query parameter "q" is required')
	}

	const limit = getIntParam(event.url, 'limit', { fallback: 5, min: 1, max: 10 })

	const cacheKey = `apple-music:search:${safeKey(query.toLowerCase())}`
	const cachedData = await redis.get(cacheKey)
	if (cachedData) {
		return jsonResponse({ results: JSON.parse(cachedData) })
	}

	try {
		const response = await searchAlbums(query, limit)
		const albums = response.results?.albums?.data || []

		const results = albums.map((album) => ({
			id: album.id,
			name: album.attributes.name,
			artist: album.attributes.artistName,
			image: album.attributes.artwork ? getArtworkUrl(album.attributes.artwork, 600) : null,
			year: album.attributes.releaseDate?.slice(0, 4) || null,
			sourceId: album.id,
			summary: null
		}))

		await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(results))
		return jsonResponse({ results })
	} catch (error) {
		console.error('Apple Music search error:', error)
		return errorResponse('Failed to search music', 500)
	}
}
