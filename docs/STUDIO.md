# STUDIO.md: DINGLECRAFT (fork)

The studio coordination record for this fork. Every agent reads this file before starting work and updates it before
stopping. `CLAUDE.md` and `PROJECT_STATUS.md` hold the engineering rules and the detailed hand-off; this file says who
is doing what, on which branch, and what is safe to build on.

**Status of this file:** a draft prepared on 2026-12-12 from a read of the repository only (branches, commit messages
and docs). No test was run and nothing was built when it was written. The owner approves merges into `main`, releases
and tags.

Two kinds of statement appear below, and they are kept apart:
- **Verified 2026-12-12:** read directly from the repository on that day.
- **Reported:** what an earlier session wrote in a commit message or a doc. Not re-run since.

## Canonical repository and branches (verified 2026-12-12)

- Canonical repository for this work: the fork `nc2757568-svg/dinglecraft`. This repository is public. Never push to
  the upstream project.
- No engine or build migration without the owner's approval.

| Branch | Head | Role | Who may commit |
|---|---|---|---|
| `claude/clever-volta-osn95d` | `6ea544f` (2026-11-29) | **Current development line** (game version 7.0). 11 commits ahead of `main`. | Claude sessions |
| `main` | `24bb466` (2026-10-09) | Release 1.0 (v6.9), the shipped game. | The owner approves every merge |
| `chatgpt/catastrophe-creatures-v7-1` | `faf0188` (2026-11-21) | ChatGPT's creatures work. Unmerged. | ChatGPT only |

## Current status

- **Verified:** `GAME_VERSION` and `package.json` say 7.0 ("Release 1.0" label). `npm run release` has not been run, so
  7.0 is not frozen; the repository-root `DINGLECRAFT.html` is still the 6.9 release.
- **Verified:** `PROJECT_STATUS.md` was last edited on 2026-11-22. Three commits landed after it (2026-11-27 to
  2026-11-29: a `play_qa` placement fix, save fixes, events fixes) and are not reflected in it.
- **Reported (commit `6ea544f`):** `npm test` green, 3,838 checks (automated suite tier).
- **Reported (`PROJECT_STATUS.md`):** pull request #1 into the fork's `main` ("iPhone title buttons and touch
  controls"); CI green on `c7b4d07`. The pull request's current state was not re-checked on 2026-12-12.
- **Not done by anyone (reported):** a try on a real iPhone, a phone matrix in real WebKit, measurements on real
  hardware.

## Completed milestones

- Release 1.0 (v6.9), on `main`.
- 7.0 on the development line: iPhone title boot gate and boot watchdog, HUD on narrow windows, touch controls in the
  safe area, iOS audio after a call, shotgun and rapid-fire hit timing, mining re-rating, the `play_qa.mjs` survival
  rig, saves that never overwrite or vanish (mob state kept through saves, portals and jars), timed jumpscares,
  Boomers that need sight, water that stops and drains, disasters that stay put.

## Active objectives (from PROJECT_STATUS.md, still open)

1. Bring `PROJECT_STATUS.md` up to date with the three later commits.
2. Run the full `npm run gate` and check the fork's CI on the development line's head.
3. Phone matrix in real WebKit and Chrome emulation (small and modern iPhone, iPad, both orientations, multi-touch).
4. Performance leads: about 88 ms of script per frame with the inventory open; 100 to 370 ms spikes around teleports
   (measured on SwiftShader, not real hardware).
5. Memory: WebKit grows about 450 MB loading the title; a proposal to move the embedded art to its own script element
   needs the owner's agreement because it changes the build layout.
6. Proposed, not started: per-world game rules reachable on touch; the inventory scrolls sideways on an upright phone.
7. Owner decisions: `npm run release` for 7.0 and the git tags, after a try on a real iPhone.

## Agent responsibilities

| Agent | Assignment | Status |
|---|---|---|
| Claude | Development line, records, reconciliation | Active |
| ChatGPT | Oddity creatures, micro-biomes, encounters, dimension mobs (`chatgpt/catastrophe-creatures-v7-1`) | Unmerged since 2026-11-21; no newer activity seen |

Only the agents listed here work in this repository. Any other agent needs the owner's assignment first.

## Pending contribution: the ChatGPT creatures branch (verified 2026-12-12)

- Built on `a41ccbb` (2026-11-21), **an older baseline**: it lacks the nine commits made on the development line since
  then (iOS audio, hit timing, `play_qa`, the save fixes, the events fixes).
- It changes `src/ORDER.txt`, `src/features/p58_oddities.js` (new, 262 lines), `src/core/p07e_save_load.js`,
  `src/core/p07h_boot_loop.js`, `src/entities/p05d_mobs.js`, `src/entities/p05e_spawning_tick.js`,
  `src/world/p03b_dimkeys_genchunk.js` and `src/world/p37_dimensions.js`.
- Five of those files were also changed on the development line since `a41ccbb`: `p07e_save_load.js`,
  `p07h_boot_loop.js`, `p05d_mobs.js`, `p05e_spawning_tick.js`, `p37_dimensions.js`. The save file overlap matters
  most, because the development line changed how mob state is saved.
- **Reported (`PROJECT_STATUS.md`):** its CI fails `og_trace` (15 digest mismatches: new creatures add meshes,
  materials and random-number calls to the original game's recorded sessions) and `gate repo` (a commit author address
  that is not a noreply one).
- Plan: rebuild its ideas on a clean branch made from the development line's head, keeping the original game's
  recorded sessions intact and using a noreply author. Do not commit to the ChatGPT branch.

## Known technical and creative decisions

- See `docs/LANDMINES.md`, `docs/PARITY.md` and `docs/LEGACY.md`: the original game's recorded sessions (`og_trace`)
  must keep their digests.
- Commit authors must be noreply addresses (`gate repo`).
- The game ships as one HTML file (about 42.5 MB with embedded art).

## Outstanding issues

- `PROJECT_STATUS.md` out of date (see Current status).
- The ChatGPT branch is on an older baseline and fails two CI gates.
- Pull request #1's state needs re-checking.
- Performance and WebKit memory leads above; none measured on real hardware.

## Testing requirements

- `npm test` (the gate) and `npm run test:quick`; the full gate before any merge. Read `docs/TESTING.md` and
  `docs/QA.md`.
- Label every result by tier: automated suite, scripted playthrough, simulated device, actual runtime test, or human
  playtest. SwiftShader numbers are not hardware numbers. Audio is "not listened to" unless a person heard it.

## Integration safeguards

- Never commit to `main` or another agent's branch; never merge, close or retarget a pull request; never run
  `npm run release` or push tags. The owner does those.
- Reconcile other agents' work on `claude/reconcile-*` or a clean `claude/*` branch from the development line's head.
- Fetch before pushing; never force-push.
- This repository is public: no personal names, email addresses, local paths or time zones in files or commits.
- Before starting, read this file, `PROJECT_STATUS.md`, the last 14 days of commits on every branch and every open pull
  request.

## Most recent verified checkpoint

2026-12-12: repository read (no build, no tests). Status words used here: local (on one machine only), pushed (on a branch here), merged (in `main`), tested (with the tier named), released (frozen with `npm run release` and tagged). Development line `claude/clever-volta-osn95d` at `6ea544f`; `main`
at `24bb466`; `chatgpt/catastrophe-creatures-v7-1` at `faf0188`.
Last reported test checkpoint: `npm test` green, 3,838 checks, on `6ea544f` (2026-11-29, automated suites).
