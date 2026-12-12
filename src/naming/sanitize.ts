const INVALID_CHARACTERS = /[\\/:*?"<>|]/g;
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/g;

/**
 * Makes `name` safe to use as a file basename on Windows, macOS and Linux.
 * Invalid characters become `-`; leading and trailing dots are dropped so the
 * result is neither a hidden file nor an extension-only name.
 */
export function sanitizeFileName(name: string): string {
	return name
		.replace(INVALID_CHARACTERS, '-')
		.replace(CONTROL_CHARACTERS, '')
		.replace(/^\.+/, '')
		.replace(/[.\s]+$/, '')
		.trim();
}
