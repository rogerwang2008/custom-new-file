import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateFileName } from '../src/naming/generateName.ts';
import { DEFAULT_TEMPLATE } from '../src/naming/template.ts';

const date = new Date(2026, 11, 12, 14, 30, 22);

test('produces a name that is safe to use as a file name', () => {
	assert.equal(generateFileName(DEFAULT_TEMPLATE, date), '2026-12-12 143022');
});

test('sanitizes the rendered template', () => {
	assert.equal(generateFileName('YYYY-MM-DD HH:mm:ss', date), '2026-12-12 14-30-22');
});

test('returns null for an empty template so Obsidian keeps its default', () => {
	assert.equal(generateFileName('', date), null);
});

test('returns null when sanitizing leaves nothing', () => {
	assert.equal(generateFileName('...', date), null);
});
