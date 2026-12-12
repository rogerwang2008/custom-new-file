export const DEFAULT_TEMPLATE = 'YYYY-MM-DD HHmmss';

const TOKEN_PATTERN = /\[([^\]]*)\]|YYYY|YY|MM|M|DD|D|HH|H|mm|m|ss|s/g;

function pad(value: number): string {
	return String(value).padStart(2, '0');
}

/**
 * Replaces date/time tokens in `template` with values from `date`.
 * Text wrapped in square brackets is emitted literally.
 */
export function renderTemplate(template: string, date: Date): string {
	return template.replace(TOKEN_PATTERN, (token, literal?: string) => {
		if (literal !== undefined) {
			return literal;
		}
		switch (token) {
			case 'YYYY':
				return String(date.getFullYear());
			case 'YY':
				return pad(date.getFullYear() % 100);
			case 'MM':
				return pad(date.getMonth() + 1);
			case 'M':
				return String(date.getMonth() + 1);
			case 'DD':
				return pad(date.getDate());
			case 'D':
				return String(date.getDate());
			case 'HH':
				return pad(date.getHours());
			case 'H':
				return String(date.getHours());
			case 'mm':
				return pad(date.getMinutes());
			case 'm':
				return String(date.getMinutes());
			case 'ss':
				return pad(date.getSeconds());
			case 's':
				return String(date.getSeconds());
			default:
				return token;
		}
	});
}
