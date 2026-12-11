#!/bin/bash
# Railway build. The database isn't reachable from the build, so migrations run
# in the pre-deploy step instead (.railway/railway.ts). Any failing step fails
# the build.
set -euo pipefail

echo "📦 Generating Prisma client..."
pnpm exec prisma generate

echo "🏗️ Building application..."
pnpm run build
