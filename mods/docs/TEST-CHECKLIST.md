# Shitsy RC1 — manual acceptance checklist

## Editor and data
- Save a copy of your current project before installing. Import Shitsy_Release_Test_Lab.html.
- Paint a tile, draw a sprite, change an NPC setting, edit an event; verify undo and redo. Test Ctrl+Z in a text field (local text undo), Ctrl+Y outside it (project redo). Try undo after Save As and ensure the project path is preserved. Verify editing after undo discards redo.
- Create a shared sprite and override its dialogue. Edit artwork; linked instances should change together.
- Try multi-tile objects, templates, door placement, map dragging, folder filters, palette changes and puzzle recipes. Save and reopen the .bitsy2 project.
- Verify dark, Crimson, classic and custom themes without affecting game artwork.

## Test building
- Hub: manual save/load signs, event counter and key count. East: all ordinary movement types. South: friendly contact, once/repeat tile events. West: lethal NPC, death room and checkpoint restoration. Upstairs: patrol and library safe room. Basement: cross-room stalker.
- Enter the library: test chime and room tile script. Enable SAM locally in Dialog > Voice & Audio to test speech.
- Enable developer playtest: inventory and variable editing, warp, freeze, invincibility. Check trigger overlay.

## Windows distribution
- Game > Windows distribution > export Windows game. Launch its EXE; verify the lab works and no developer panel appears.
- Export developer Windows game. Verify the panel, cheats and game controls.
- Package Shitsy for Windows; launch from a separate folder. Check Install Shitsy.bat and Start Menu shortcut on a fresh test user/profile.
- Persistent checkpoints: enable in a disposable native project and test in standard export after closing/reopening.

## Maze candidate
- Open Shitsy_Maze_Native_Candidate.bitsy2 through Game > Open project. Existing native SAM library needed for voice. Test every key and locked exit; death before and after first entry into central room; revival, escape and completion. Compare against immutable original demo.
- Native enemies stop one tile from the player and avoid other sprites, whereas original Spooks overlapped and ignored sprites. Native checkpoints restore a broader world snapshot. These differences require playtesting and balancing; do not replace the original demo. Invisible collision blockers retained intentionally; verify before replacing them with wall tiles.

Automated tests are not a substitute for these Windows and full playthrough checks.
