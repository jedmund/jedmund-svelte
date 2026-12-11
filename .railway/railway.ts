import { defineRailway, github, project, service } from 'railway/iac'
// This repository manages only its own resources in the environment. Other
// repositories export their own partial name.
// See https://docs.railway.com/infrastructure-as-code#multi-repo-projects
export const partial = 'jedmund-svelte'
export default defineRailway(() => {
	const jedmundSvelte = service('jedmund-svelte', {
		source: github('jedmund/jedmund-svelte', { branch: 'main', checkSuites: false }),
		build: {
			buildCommand: './scripts/railway-build.sh',
			buildEnvironment: 'V3',
			builder: 'RAILPACK'
		},
		// Runs in each new deploy before it takes traffic, with the private network
		// available. If it fails, the previous deploy keeps serving.
		preDeploy: 'pnpm exec prisma migrate deploy',
		start: 'pnpm run start',
		healthcheck: '/api/health',
		replicas: { 'us-west2': 1 },
		domains: ['jedmund.com', 'www.jedmund.com']
	})

	return project('jedmund.com', {
		variables: { managed: false },
		resources: [jedmundSvelte]
	})
})
