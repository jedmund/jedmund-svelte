import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const require = createRequire(import.meta.url)
let failed = false

// Report all checks even when the first fails. Use the installed versions on every platform.
for (const [name, entry, args] of [
	['eslint', 'bin/eslint.js', ['.']],
	['prettier', 'bin/prettier.cjs', ['--check', '.']],
	['knip', '../bin/knip.js', ['--include', 'files,dependencies,unlisted,binaries,unresolved']]
] as const) {
	console.log(`\n${name}`)
	const modulePath = name === 'knip' ? 'knip' : `${name}/package.json`
	const binary = join(dirname(require.resolve(modulePath)), entry)
	const result = spawnSync(process.execPath, [binary, ...args], {
		stdio: 'inherit'
	})
	if (result.error) console.error(result.error)
	failed ||= result.status !== 0
}
console.log('\nstructure')
const structure = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/check-structure.ts'], {
	stdio: 'inherit'
})
if (structure.error) console.error(structure.error)
failed ||= structure.status !== 0
process.exitCode = failed ? 1 : 0
