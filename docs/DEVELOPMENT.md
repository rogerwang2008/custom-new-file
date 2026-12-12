# Development

## Commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Watch and rebuild `main.js` with esbuild |
| `npm run build` | Type-check with `tsc --noEmit`, then produce a minified `main.js` |
| `npm test` | Run the unit tests in `tests/` |
| `npm run typecheck` | Type-check only |

## Layout

```
src/
  main.ts                  Plugin entry: loads settings, installs the interceptor, registers the settings tab
  settings.ts              Settings type, defaults and settings tab
  interceptor.ts           Wraps the FileManager new-file APIs and restores them on unload
  naming/template.ts       Token substitution (pure, dependency-free)
  naming/sanitize.ts       File name sanitizing (pure, dependency-free)
  naming/generateName.ts   Combines both and returns null when nothing usable is left
tests/                     node:test unit tests covering the pure functions only
esbuild.config.mjs         Bundling config (obsidian, electron and node builtins are external)
styles.css                 Styling for the preview line in the settings tab
```

The modules under `naming/` do not depend on Obsidian, so they can be tested with plain Node. All framework glue lives in `interceptor.ts`, `settings.ts` and `main.ts`.

## Data flow

```
Ctrl+N (file-explorer:new-file)
  → FileManager.createAndOpenMarkdownFile("", "tab")
  → FileManager.createNewMarkdownFile(parent, "")
  → FileManager.createNewFile(folder, name, "md", data)   ← interception point
  → Vault.create(path, data)
  → open the note with eState: { rename: "all" }
```

The interceptor does one thing: when `name` is empty and the extension is Markdown, it passes the generated name instead. Every other argument is forwarded unchanged, so save location, template content, duplicate handling and how the note is opened remain Obsidian's responsibility.

## Interception point and version evidence

All of the following was verified in the desktop app's `app.js`:

| Version | Artifact | `createNewFile` shape | `createNewNote` |
| --- | --- | --- | --- |
| 1.13.4 | `C:\Program Files\Obsidian\resources\obsidian.asar` | `prototype.createNewFile=function(e,t,n,i)` | absent |
| 1.14.5 | `%APPDATA%\obsidian\obsidian-1.14.5.asar` | same as above | absent |
| 1.15.1 | `%APPDATA%\obsidian\obsidian-1.15.1.asar` | class method `async createNewFile(t,e,i,r)` | absent |

Key behaviour in 1.13.4 and 1.14.5 (identifiers are minified):

- The `file-explorer:new-file` command calls `fileManager.createAndOpenMarkdownFile("","tab")`.
- `createAndOpenMarkdownFile` calls `createNewMarkdownFile(parent, sourcePath)` and then opens the file with `eState:{rename:"all"}`; this is why the inline title is focused and fully selected after creation.
- `createNewMarkdownFile(e,t,n)` forwards to `createNewFile(e,t,"md",n)`.
- Inside `createNewFile`, an empty `name` makes Obsidian build the path from the localized "Untitled" label; a non-empty `name` is trimmed, normalized, deduplicated through `vault.getAvailablePath()` and finally written with `vault.create(path, data || "")`.
- "New note" in the file explorer context menu calls `createNewMarkdownFile(folder)` with `name` set to `undefined`.
- Canvas and base files go through the same function with their own extensions.

Version 1.15.1 switched to class syntax, but the parameter meaning and the empty-`name` branch are unchanged, so the interception approach still applies.

## Implementation constraints

1. **Intervene only when `name` is empty.** Notes created from unresolved links, URIs and templates carry a name and must pass through untouched.
2. **Intervene only for Markdown.** The extension argument may be `undefined` (Obsidian then treats it as `md`); canvas and base files pass their own extension.
3. **Pass `md` explicitly when injecting a name.** With an empty extension Obsidian derives the extension from the name, and an explicit value keeps dots in the name from influencing the result.
4. **Restore by property kind.** The wrapped methods live on the prototype, so wrapping adds an own property to the instance. Restoring must delete that property (`Reflect.deleteProperty`) instead of assigning the original function back.
5. **Do not match the localized "Untitled" label.** Interception happens before Obsidian resolves the name, so the plugin is independent of the interface language.

## Pitfalls

- **The running version is not the installed version.** The install directory may hold 1.13.4 while the app actually runs from `%APPDATA%\obsidian\obsidian-<version>.asar`. Check the version in the window title before reading any source.
- **asar header parsing.** The data section starts at `8 + readUInt32LE(4)`; the JSON header starts at 16 with length `readUInt32LE(12)`. Using `16 + JSON length` shifts the offset by a few bytes on some archives and yields the tail of the previous file.
- **The settings search does not index plugin settings.** During debugging, scroll the sidebar to the plugin entry under the "Community plugins" group.
- **A freshly opened vault shows a trust dialog.** Community plugins are not loaded until it is confirmed.
- **Each vault is a separate window.** Opening a test vault does not disturb an already open main vault window.
- **Imports in pure modules must carry the `.ts` extension.** Tests run `.ts` directly through Node's type stripping, so the extension cannot be omitted. `tsconfig.json` therefore needs `allowImportingTsExtensions` together with `noEmit`.
- **The test script relies on Node expanding the glob.** Use `node --test "tests/*.test.ts"` and keep the quotes.
- **npm 11 does not run dependency postinstall scripts by default.** esbuild ships its platform binary as an optional dependency, so the build works without postinstall.

## Debugging workflow

1. Run `npm run build` and copy `main.js`, `manifest.json` and `styles.css` to `test-vault/.obsidian/plugins/custom-new-file/`.
2. In Obsidian run "Manage vaults → Open local vault" and pick `test-vault`. Confirm the trust dialog on first open.
3. Verify:
   - `Ctrl+N` creates a note whose name comes from the template.
   - "New note" in a folder context menu does the same.
   - "New canvas" in a folder context menu keeps the "Untitled" name.
   - Changing the template in the plugin settings updates the preview immediately and applies to new notes.
   - Disabling the plugin restores the "Untitled" default; re-enabling makes it work again.
4. Confirm file names on disk rather than from screenshots.

`test-vault/` is a disposable debugging vault and is ignored by `.gitignore`; it can be deleted and recreated at any time.

## Unverified path

The `createNewNote` branch (public API, from 1.16) does not exist in any shipped version up to 1.15.1, so it cannot be exercised on a real installation. Its logic is: inject the generated name when `options.name` is empty.
