# SAM Voice Integration

Shitsy supports SAM (Software Automatic Mouth), a retro speech synthesizer that gives your characters synthetic, old-school computer voices.

## Installation

1. Download `samjs.min.js` from the [SAM-JS package](https://unpkg.com/sam-js@0.2.1/dist/samjs.min.js). Save it as a JavaScript file.
2. Launch Shitsy.
3. Open the Dialog tool.
4. Click **voice & audio**.
5. Click **load local SAM library**.
6. Select the downloaded JavaScript file and confirm.
7. Click **preview voice**, then **Speak test phrase**.

## Using SAM

There are three ways to use speech in your game:

- **Speak all dialogs:** Automatically voice dialogue throughout the game.
- **Current dialog voice:** Choose whether individual dialogues are spoken, silent, or inherit the global setting.
- **Scripted speech:** Use the `samSpeak` action to speak specific text.

Example:

`{samSpeak "You should not be here."}`

## Customizing the voice

| Setting | Default | Effect |
|---|---:|---|
| Speed | 72 | Speaking speed |
| Pitch | 64 | Voice pitch |
| Throat | 128 | Vocal character |
| Mouth | 128 | Vocal resonance |

Experiment with these settings and preview the results.

## Troubleshooting

- Ensure you downloaded the browser-compatible `samjs.min.js` file.
- Check that the local SAM library is loaded.
- Ensure the current dialogue is not set to silent.
- Interact with the game before testing speech, since browsers may restrict automatic audio playback.

## Licensing

SAM is an optional third-party dependency and is not distributed with Shitsy itself. Only load JavaScript from sources you trust.

Shitsy can embed the loaded SAM library into exported games. Verify the necessary redistribution rights before publishing games containing SAM.

Original JavaScript implementation: https://github.com/discordier/sam
