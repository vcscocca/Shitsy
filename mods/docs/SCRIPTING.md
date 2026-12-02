# Shitsy native scripting

Use Dialog > add action. NPC movement scripts run independently at the selected interval. Assign contact scripts separately. Movement scripts only support movement actions, waits, item queries and supported conditional/variable operations; do not put dialogue or death actions in a movement script.

| Command | Purpose |
|---|---|
| `{npcMove "left"}` | Move one tile; left/right/up/down |
| `{npcChase}` | Chase within current room |
| `{npcWander}` | Random walk |
| `{npcFlee}` | Avoid player |
| `{npcStalk "6"}` | Pursue through exits, optional comma-separated safe room IDs |
| `{npcPatrol "2,2; 12,2"}` | Loop waypoints; empty string uses visual route |
| `{npcWait 500}` | Wait milliseconds |
| `{killPlayer}` | Trigger death |
| `{respawnPlayer}` | Restore checkpoint or restart |
| `{saveGame}` | Save checkpoint |
| `{loadSave}` | Restore checkpoint |
| `{setRoomTile "0" 2 3 "a"}` | Change tile in room ID 0 at (2,3) to tile ID a |
| `{samSpeak "Hello"}` | Speak using configured SAM library |
| `{audioPlay "sound"}` | Play imported clip |
| `{audioMusic "music"}` | Loop imported music |
| `{audioStop}` | Stop custom audio |

NPC restrictions, safe rooms, detection and instance overrides are configured in Paint. Scripted exits are conservatively excluded from stalker routing. Save persistence depends on the runtime storage context.
