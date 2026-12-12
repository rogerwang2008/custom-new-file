import { renderTemplate } from './template.ts';
import { sanitizeFileName } from './sanitize.ts';

/**
 * Returns the basename for a new note, or `null` when the template produces
 * nothing usable — in that case the caller must keep Obsidian's own default.
 */
export function generateFileName(template: string, date: Date): string | null {
	const name = sanitizeFileName(renderTemplate(template, date));
	return name.length > 0 ? name : null;
}
