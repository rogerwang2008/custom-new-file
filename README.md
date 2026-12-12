# Custom New File Name

Gives Obsidian's "New note" a configurable default file name.

Obsidian names every new Markdown note "Untitled". This plugin steps in before the file is created and generates the name from a template. Everything else — save location, template application, duplicate handling and how the note is opened — stays with Obsidian's own logic.

## Features

- Generates the file name from a template when a new Markdown note is created. The default template is `YYYY-MM-DD HHmmss`.
- Applies only to new notes created **without a name**. Notes created from unresolved links, URIs or templates are unaffected.
- Canvas and base files are unaffected.
- Duplicate names are handled by Obsidian, which appends a counter.
- Obsidian's native behaviour is preserved: after creation the inline title is focused and fully selected, so typing replaces it.

## Installation

1. Build the plugin:

   ```bash
   npm install
   npm run build
   ```

2. Copy `main.js`, `manifest.json` and `styles.css` into the plugin folder of your vault:

   ```
   <vault>/.obsidian/plugins/custom-new-file/
   ```

3. Restart Obsidian and enable **Custom New File Name** under **Settings → Community plugins**.

## Settings

**File name template** decides the name of new notes. A live preview below the field shows the result for the current time.

| Token | Meaning | Example |
| --- | --- | --- |
| `YYYY` / `YY` | Four-digit / two-digit year | `2026` / `26` |
| `MM` / `M` | Zero-padded / unpadded month | `12` / `12` |
| `DD` / `D` | Zero-padded / unpadded day of month | `05` / `5` |
| `HH` / `H` | Zero-padded / unpadded hour (24-hour clock) | `09` / `9` |
| `mm` / `m` | Zero-padded / unpadded minute | `08` / `8` |
| `ss` / `s` | Zero-padded / unpadded second | `07` / `7` |

Everything else in the template is kept as written. To output a token literally, wrap it in square brackets: `[YYYY] Note` produces `YYYY Note`.

The rendered name is sanitized before use: the characters `\ / : * ? " < > |` become `-`, control characters are removed, and leading or trailing dots and whitespace are stripped. If nothing is left after sanitizing, the plugin does not intervene and Obsidian's default name is used.

## Compatibility

- Verified on Obsidian 1.14.5 (Windows, desktop).
- The relevant source of Obsidian 1.13.4 and 1.15.1 was inspected and exposes the same interface.
- The plugin relies on the internal `FileManager.createNewFile` API and is also compatible with the public `FileManager.createNewNote` API (from API 1.16). If neither exists, the plugin stays inactive and logs a warning to the console.

## Development

Build, test and implementation notes are in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## License

Released under the [MIT License](LICENSE).
