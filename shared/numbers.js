// Accept a signed decimal with either decimal separator, never an expression.
export function parseSignedDecimal(value) {
  if (value === null || value === undefined || value === '') return { valid: true, value: null };
  if (typeof value !== 'string' && typeof value !== 'number') return { valid: false };
  const text = String(value).trim().replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) || !Number.isFinite(Number(text))) {
    return { valid: false };
  }
  return { valid: true, value: text };
}

export function isSignedDecimalField(key) {
  return key === 'resultado' || key === 'puntoCorte';
}

export function parseImportNumber(key, value) {
  if (isSignedDecimalField(key)) return parseSignedDecimal(value);
  if (value === null || value === undefined || value === '') return { valid: true, value: null };
  if (typeof value !== 'number' && typeof value !== 'string') return { valid: false };
  const text = String(value).trim().replace(',', '.');
  const pattern = key === 'numMuestras' ? /^\d+$/ : /^\d+(?:\.\d+)?$/;
  if (!['edad', 'numMuestras'].includes(key) || !pattern.test(text) || !Number.isFinite(Number(text))) {
    return { valid: false };
  }
  return { valid: true, value: text };
}
