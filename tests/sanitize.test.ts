import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sanitizeFileName } from '../src/naming/sanitize.ts';

test('replaces characters that are invalid in file names', () => {
	assert.equal(sanitizeFileName('2026-12-12 14:30'), '2026-12-12 14-30');
	assert.equal(sanitizeFileName('a/b\\c:d*e?f"g<h>i|j'), 'a-b-c-d-e-f-g-h-i-j');
});

test('removes control characters', () => {
	assert.equal(sanitizeFileName('a\u0000b\u007fc'), 'abc');
});

test('strips leading and trailing dots and whitespace', () => {
	assert.equal(sanitizeFileName('...note'), 'note');
	assert.equal(sanitizeFileName('note. '), 'note');
	assert.equal(sanitizeFileName('  note  '), 'note');
});

test('keeps dots inside the name', () => {
	assert.equal(sanitizeFileName('v1.2 2026'), 'v1.2 2026');
});

test('invalid characters become hyphens', () => {
	assert.equal(sanitizeFileName('///'), '---');
});

test('a name of only dots becomes empty', () => {
	assert.equal(sanitizeFileName('...'), '');
});
