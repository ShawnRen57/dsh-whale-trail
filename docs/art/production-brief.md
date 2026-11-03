# v1.1 物料统一规范

Approved layout: `/Users/renxiaohan1/Desktop/个人/dsh-whale-trail-prototypes/2026-11-03-framed-aquarium/concepts/panoramic-window-whale-girl-v2.png`.
Exact character identity/style: `/var/folders/vw/bt7vz8ts6pj8b6gmslgnp61c0000gp/T/codex-clipboard-dc736d22-ae08-4277-8a30-160f3c513523.jpg`.
Spatial reference: `/var/folders/vw/bt7vz8ts6pj8b6gmslgnp61c0000gp/T/codex-clipboard-536999f7-e79d-45d2-9850-a282f35ad2e0.png`.
Old species identity references: `assets/collection/{id}.webp` (must be inspected, used for species only, not low-detail styling).

## Every animal/prop atlas

One image per assigned ID, 1536×1024 target, EXACT uniform 3 columns × 2 rows, six 512×512 cells in row-major playback order. No visible grid, cell labels, text, UI, ring or watermark. Genuine transparent alpha. Every complete silhouette fits its cell with ≥28px safe padding; no appendage crosses a cell. Same camera, facing, body scale and identity in all six cells. Art never includes a ground rectangle or disconnected particles.

Refined anime 2D marine illustration matching the whale girl's polished cel rendering: elegant navy contour, expressive but natural small animal eye, carefully shaped fins/body, biologically recognizable markings, restrained decorative detail, rich flat cobalt/teal/cream/coral coloration and 2–3 clean cel-shadow regions. More artistry and detail than the old sticker. NOT photorealistic, 3D, pixel art, ASCII, geometric placeholders or humanoid fish faces. No thick white sticker halo; at most a very thin warm edge to keep a dark background readable.

For swimming animals, generate SIX DISTINCT locomotion poses in a coherent loop: the tail stock and tail/fins have clearly changing angles, head and torso stable; frame 1 neutral, 2 rising power stroke, 3 upper extreme/recovery, 4 neutral passing, 5 downstroke, 6 lower extreme/recovery. For cetaceans, flukes move dorsoventrally; for fish/sharks lateral tail action with subtle foreshortening; rays/manta wing fins lift and press; jellyfish bell contracts/relaxes with trailing tentacles; turtle paddles; squid jets; oarfish body wave. Do not output six identical neutral animals with only translation.

For fixed scenery: same root/base in every cell. Only foliage tips, polyps, plume or small lights vary. A shipwreck, stone reef, observatory or lighthouse does not bend or float. Keep neutral frame 1 suitable as a standalone collection portrait.

For named schools, preserve a small group (sardines 6, flyingfish 3, tuna 3), coherent fixed formation across cells, each fish can have offset tail phases. All fish together fit within the cell. No extra unnamed creatures in any asset.

## Companion atlases

Same six-cell grid/transparent contract. FULL BODY exact supplied whale girl, identical outfit/head/ears/hair/bow/apron whale motif/tail in each cell. Feet aligned to the same baseline, camera and body scale fixed. Generate only the assigned state: `pet-idle` (blink, breathe, slight glance), `pet-walk` (six-step walking cycle facing right), `pet-run` (six running gait poses right, unmistakable alternating legs/arms/tail), `pet-react` (six-frame greeting/happy response, e.g. wave, delighted small hop then land). Movement should be complete poses, no motion blur, no text or floating stickers. Do not change outfit or make a younger/different character.

## Habitat

One empty high-detail flat anime panorama 16:10. Wall-size glass aquarium with slim curved top rim, low glass/plinth boundary at y≈87.5%, visitor floor at bottom, no character and no marine creatures/collectible objects. Strong asymmetry and depth: tall close left cliff with a ledge/overhang; lower stepped right reef retreating into distance; a diagonal sandy channel disappearing into deep central water; three scales/value layers, broken uneven ledges, open central working space. Sparse foundational seagrass only. No mirror-symmetric paired rocks. Match approved layout/style and the supplied spatial reference, without photorealism or UI.

## Asset worker contract

Read the current task's references using view_image, then use built-in Image Gen only, request actual transparency for atlases. One assigned raster job at a time; no source edits, browser, deployment or package changes. Inspect the generated image, copy original to `assets/aquarium-v2/originals/{id}.png`, and write `docs/art/generated/{id}.json` with id, exact prompt, generated source path and inspection notes. Report that JSON path; parent normalizes/validates and connects runtime assets. Do not overwrite any other worker's ID.
