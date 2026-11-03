# Panorama Companion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the approved panorama layout with an interactive animated whale-girl, upgraded 36 collectible sprite sets, richer marine movement, and linked click attraction in the locally installed plugin.

**Architecture:** Pure TypeScript motion/state modules feed a browser-only sprite renderer and a React companion surface. Existing optional host layout adapters mount the scene only on a new conversation. All biological artwork is Image Gen-produced atlas art, shared by collection portraits and scene playback.

**Tech Stack:** Existing React 18, TypeScript, Canvas2D, esbuild, offline WebP sprite atlases, Node tests/jsdom, Sharp asset validation. No new runtime dependency.

**Spec:** docs/superpowers/specs/2026-11-03-panorama-companion-design.md

## Global Constraints

- Baseline public v1.0.1 / 2e8e30d; preserve unrelated working-tree edits.
- Version 1.1.0-local.1; local installation and review only, no remote release.
- New conversation only; no aquarium or companion on active conversations.
- Figure height ≈30%, floor baseline ≈96.5%, glass base ≈87.5%; preserve original composer interaction.
- 36 existing collectible IDs/unlocks unchanged; 6 cells per atlas; four 6-cell companion atlases.
- Assets generated with built-in Image Gen. Only assets delegated in parallel, per image-to-code asset workflow; source implementation remains in this session.

## Review Focus

- Host structure missing, changing or active: never leave an overlay over work, and remove all pointer handlers.
- Click on inputs, controls, dialogs or the companion: never trigger an unintended fish/runner target or steal focus.
- Fast repeated targets, very narrow windows and long idle sessions: no teleport, off-screen pet, fixed-prop drift or unbounded listeners.
- Missing/misaligned asset, locked selection or older backup: retain valid progress and render a safe static/off state rather than reveal unearned objects.
- Reduced motion, hidden document, expensive all-36 scene: stop work while inactive and bound loaded assets to current selection.

---

### Task 1: Reproducible production asset contract
Files: create `assets/aquarium-v2/`, `docs/art/production-brief.md`, `scripts/prepare-panorama-assets.mjs`; update `src/client/collection-art.ts`, build asset registry.
- [ ] Verify baseline tests and current SDK dev peers.
- [ ] Define atlas shape `{src, columns:3, rows:2, frames:6, durationMs, anchor, portrait}`; write a failing completeness/metadata test.
- [ ] Produce 36 marine atlases, four companion atlases and asymmetric empty background. Normalize cell size/registration without redrawing; export each frame-0 portrait for the existing 36 names.
- [ ] Decode every image and inspect sheets for silhouette, identity, anatomy, pose changes, consistent bounds/feet baseline. Save prompts and originals, ship only normalized assets.

### Task 2: Shared scene and companion state
Files: create `src/panorama/model.ts`, `src/panorama/companion.ts`, `src/panorama/interaction.ts`; tests `tests/panorama-motion.test.mjs`, `tests/companion.test.mjs`.
- [ ] Write failing behavior tests for idle/walk/run/react transitions, click-x arrival/clamping, anchored feet, input click exclusions, nearest-fish selection, smooth attraction/release, size/depth variation and long-run finiteness.
- [ ] Implement deterministic local states and multi-direction routes; fixed scenery keeps its authored anchors. Expose pure step functions and a shared scene click target.
- [ ] Run targeted tests to green; no appearance/award logic changes.

### Task 3: Offline sprite scene and real companion surface
Files: create `src/client/Panorama.tsx`, `src/client/Companion.tsx`, `src/panorama/renderer.ts`, `src/client/panorama-art.ts`; modify `src/client/Aquarium.tsx`, `style.css`.
- [ ] Write failing lifecycle/playback tests for only selected assets, frame-cell selection, pause/background/reduced-motion cleanup and target fan-out.
- [ ] Render authored depth/scale and six-frame locomotion, asymmetrical habitat and dry viewing floor. Render the companion as an accessible clickable sprite; point-to-x movement shares one scoped pointer listener with fish attraction.
- [ ] Preserve native input/composer and keyboard focus; use no public-page body rewrite.
- [ ] Verify the scene and all controls in an isolated live preview at desktop and narrow sizes.

### Task 4: Host integration and shared collectible UI
Files: modify `src/client/platform.tsx`, `src/client/index.tsx`, `AquariumEditor.tsx`, `DecorPortrait.tsx`, `NamecardEditor.tsx`; affected tests.
- [ ] Write failing tests proving active conversation no longer supplies any surface, valid hero attaches, unknown structure safely skips, pointer clicks exclude working controls, preferences/unlocks remain unchanged.
- [ ] Integrate scene+companion in the optional hero region, collection/editor upgraded portraits, preview controls/copy and namecard scene using the same art. Keep existing backup schema and compatibility strategy.
- [ ] Run full suite/typecheck/build, inspect light/dark collection labels and original selection/save behavior.

### Task 5: Package, install and review
Files: package version/lock, README, art manifests, `docs/changes/2026-11-03-panorama-delivery.md`, `design-qa.md`.
- [ ] Run asset and package audits; no private QA, credentials, raw chat data or asset originals in package.
- [ ] Perform fresh whole-branch review, fix important findings with behavior tests.
- [ ] Build immutable local tar, back up authorized profile config, install with existing supported script. Keep a read-only ledger summary before/after and restore test preferences.
- [ ] Click real native entry, verify collection/save, companion actions, empty-page click linkage, composer typing, active-page removal and refresh. Save screenshots and local delivery evidence.
- [ ] Keep a working review preview open and provide the installed local result; do not publish remote.
