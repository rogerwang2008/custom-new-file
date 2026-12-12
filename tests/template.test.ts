import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_TEMPLATE, renderTemplate } from '../src/naming/template.ts';

const date = new Date(2026, 11, 12, 14, 30, 22);

test('default template renders zero-padded date and time', () => {
	assert.equal(renderTemplate(DEFAULT_TEMPLATE, date), '2026-12-12 143022');
});

test('unpadded tokens', () => {
	assert.equal(renderTemplate('M/D H:m:s', new Date(2026, 0, 5, 9, 8, 7)), '1/5 9:8:7');
});

test('two-digit year', () => {
	assert.equal(renderTemplate('YY', date), '26');
});

test('text that is not a token is kept as is', () => {
	assert.equal(renderTemplate('Note YYYY', date), 'Note 2026');
});

test('bracketed text is emitted literally', () => {
	assert.equal(renderTemplate('[YYYY] YYYY', date), 'YYYY 2026');
});

test('brackets protect words that contain tokens', () => {
	assert.equal(renderTemplate('[Memo]', date), 'Memo');
	assert.equal(renderTemplate('Memo', date), '12e30o');
});

test('empty template returns an empty string', () => {
	assert.equal(renderTemplate('', date), '');
});
