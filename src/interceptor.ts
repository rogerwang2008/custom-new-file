import type { App, FileManager, NewNoteOptions, TFile, TFolder } from 'obsidian';

type CreateNewFile = (
	folder: TFolder | null,
	name?: string,
	extension?: string,
	data?: string,
) => Promise<TFile>;

type CreateNewNote = (options?: NewNoteOptions) => Promise<TFile>;

type InterceptableFileManager = FileManager & {
	createNewFile?: CreateNewFile;
};

function isOwnProperty(target: object, key: string): boolean {
	return Object.prototype.hasOwnProperty.call(target, key);
}

/**
 * Supplies a name for notes that Obsidian would otherwise create with its own
 * "Untitled" label. Notes created with an explicit name are left untouched, as
 * are non-Markdown files such as canvases and bases.
 */
export class NewFileNameInterceptor {
	private readonly restores: Array<() => void> = [];

	constructor(
		private readonly app: App,
		private readonly nextName: () => string | null,
	) {}

	install(): void {
		const fileManager = this.app.fileManager as InterceptableFileManager;
		this.patchCreateNewNote(fileManager);
		this.patchCreateNewFile(fileManager);
		if (this.restores.length === 0) {
			console.warn('[custom-new-file] No interceptable new-file API was found; the plugin is inactive.');
		}
	}

	uninstall(): void {
		while (this.restores.length > 0) {
			this.restores.pop()?.();
		}
	}

	private patchCreateNewNote(fileManager: InterceptableFileManager): void {
		const original = fileManager.createNewNote;
		if (typeof original !== 'function') {
			return;
		}
		const nextName = this.nextName;
		const wasOwnProperty = isOwnProperty(fileManager, 'createNewNote');

		fileManager.createNewNote = function (this: FileManager, options?: NewNoteOptions) {
			if (options?.name) {
				return original.call(this, options);
			}
			const name = nextName();
			return name ? original.call(this, { ...options, name }) : original.call(this, options);
		};

		this.restores.push(() => {
			if (wasOwnProperty) {
				fileManager.createNewNote = original;
			} else {
				Reflect.deleteProperty(fileManager, 'createNewNote');
			}
		});
	}

	private patchCreateNewFile(fileManager: InterceptableFileManager): void {
		const original = fileManager.createNewFile;
		if (typeof original !== 'function') {
			return;
		}
		const nextName = this.nextName;
		const wasOwnProperty = isOwnProperty(fileManager, 'createNewFile');

		fileManager.createNewFile = function (
			this: FileManager,
			folder: TFolder | null,
			name?: string,
			extension?: string,
			data?: string,
		) {
			const isUnnamedMarkdown = !name && (!extension || extension === 'md');
			if (!isUnnamedMarkdown) {
				return original.call(this, folder, name, extension, data);
			}
			const generated = nextName();
			return generated
				? original.call(this, folder, generated, 'md', data)
				: original.call(this, folder, name, extension, data);
		};

		this.restores.push(() => {
			if (wasOwnProperty) {
				fileManager.createNewFile = original;
			} else {
				Reflect.deleteProperty(fileManager, 'createNewFile');
			}
		});
	}
}
