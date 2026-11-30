import test from 'node:test';
import assert from 'node:assert/strict';
import { isSignedDecimalField, parseImportNumber, parseSignedDecimal } from './numbers.js';

test('signed decimal fields accept negative values and normalize decimal separators', () => {
  for (const [input, expected] of [
    [0, '0'], [12, '12'], [-12, '-12'], [1.25, '1.25'], [-0.125, '-0.125'],
    ['+12', '+12'], ['-0.0001', '-0.0001'], ['0.1234', '0.1234'],
    ['-2,75', '-2.75'], ['+2,75', '+2.75'], ['  -0.5  ', '-0.5'],
    ['.5', '.5'], ['-,5', '-.5'], ['2.', '2.'],
    ['', null], [null, null], [undefined, null],
  ]) assert.deepEqual(parseSignedDecimal(input), { valid: true, value: expected }, String(input));
});

test('signed decimals reject text, formulas, incomplete signs and non-finite or non-numeric values', () => {
  for (const input of [
    'texto', 'NaN', 'Infinity', NaN, Infinity, -Infinity, true, false, [], {},
    '-', '+', '.', ' ', '=1+1', '-1+2', '+1+2', '@SUM(A1)', '0x10',
    '1,2.3', '--1', '1 2', '1e3',
  ]) assert.deepEqual(parseSignedDecimal(input), { valid: false }, String(input));
});

test('bulk imports accept signed results and cutoffs without treating them as formulas', () => {
  for (const key of ['resultado', 'puntoCorte']) {
    assert.equal(isSignedDecimalField(key), true);
    for (const value of [-1.25, '-0.25', '-0,25', '+0.25', '-.25']) {
      const parsed = parseImportNumber(key, value);
      assert.equal(parsed.valid, true);
      assert.equal(Number(parsed.value), Number(String(value).replace(',', '.')));
    }
    for (const value of ['-1+2', '+1+2', '=1+1', '--0.25', 'texto']) {
      assert.equal(parseImportNumber(key, value).valid, false);
    }
  }
});

test('bulk import age and sample count keep their non-negative rules', () => {
  for (const key of ['edad', 'numMuestras']) {
    assert.equal(isSignedDecimalField(key), false);
    assert.equal(parseImportNumber(key, '-0.25').valid, false);
    assert.equal(parseImportNumber(key, '-1').valid, false);
    assert.deepEqual(parseImportNumber(key, '0'), { valid: true, value: '0' });
  }
  assert.deepEqual(parseImportNumber('edad', '2,5'), { valid: true, value: '2.5' });
  assert.equal(parseImportNumber('numMuestras', '2.5').valid, false);
});
