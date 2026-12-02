# Shitsy 1.0 RC1

Install the patch over the working UI Cleanup version. Save a .bitsy2 project backup before testing.

Game > edit history: undo/redo serialized project changes, including native metadata. Ctrl+Z / Ctrl+Y (or Ctrl+Shift+Z) outside text fields. Text fields retain native undo. Changes close together are grouped; history resets on import, project open, or raw game data reload. History is limited to 40 snapshots and 24 MiB; it is not saved between sessions. Appearance and external library configuration are not in history.

Game > Windows distribution: select standard game, developer game, or package Shitsy. Choose a parent directory. The output is a complete portable Electron folder, not a single-file executable. Run the named exe; keep the folder together. Editor packages also include Install Shitsy.bat (per-user installation and Start Menu shortcut). The existing Windows Electron runtime is reused; no npm download required. Outputs are unsigned; no Windows execution or signing performed in the build environment. The game shell does not expose the editor's file APIs. The developer build includes a sandboxed game and debug controls; its checkpoint persistence may be unavailable.

Original Maze is not modified. Native migration is a separate candidate, not an exact gameplay replacement: old enemy collision and checkpoint semantics differ from native ones. Retain the original demo.

Review THIRD-PARTY.md before public distribution.
