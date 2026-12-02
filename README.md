# Shitsy

![Shitsy smiley](mods/assets/shitsy.svg)

**Small engine. Big mistakes.**

An expanded open-source fork of [Bitsy](https://codeberg.org/adamledoux/bitsy), developed under Professional Idiot for interconnected pixel-art worlds, adventures and horror games.

## Features

- Native visual dialogue and NPC behavior tools, reusable sprites, pursuit and stalker AI.
- Building maps, floor plans, construction tools, puzzles and events.
- Checkpoints, death states, audio, optional SAM integration.
- Project files, backups, undo/redo, developer tools.
- Custom editor themes and portable Windows game export.

## Get started

Download a Windows package from [Releases](https://github.com/vcscocca/Shitsy/releases) when available. Extract the entire folder and run `Shitsy.exe`. Keep the accompanying runtime files together. This is an unsigned release candidate.

To run from source on Windows, install Node.js and Git, clone this repository, run `npm ci`, then run `Launch Shitsy.bat` (or `npx electron desktop.cjs`).

## Documentation

- [Scripting](mods/docs/SCRIPTING.md)
- [Release notes and limitations](mods/docs/RELEASE.md)
- [Test checklist](mods/docs/TEST-CHECKLIST.md)
- [Third-party notices](mods/docs/THIRD-PARTY.md)

## Status

v1.0.0-rc.1 is a prerelease. Report reproducible bugs with editor version, operating system and steps. Some private game regression fixtures are deliberately not distributed.

## Credits and license

Based on Bitsy by Adam Le Doux and contributors. See [CREDITS.md](CREDITS.md) and [LICENSE.md](LICENSE.md) for original notices. Shitsy modifications are distributed under the MIT license. Optional SAM binaries are not included; verify their licensing before distributing games containing them.
