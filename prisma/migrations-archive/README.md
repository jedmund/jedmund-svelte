# Archived migrations

These are the migrations from before the `0_init` baseline (GEO-4). They are kept
for history only: Prisma never reads this folder, and none of them should be run.

They couldn't build an empty database. `20240618_add_color_fields` sorts before the
migration that creates `Media`, and `20250619161000_remove_direct_photo_album_relationship`
needs the `AlbumMedia` table, which only the loose `migrate-photos-to-media.sql` created.
Several columns were also added or dropped outside any migration.

`prisma/migrations/0_init` was generated from `prisma/schema.prisma` with
`prisma migrate diff --from-empty`, and matches production's schema as of
2026-12-11. Databases that already had these migrations applied are marked with
`prisma migrate resolve --applied 0_init` instead of running it.
