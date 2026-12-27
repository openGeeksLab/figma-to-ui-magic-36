export const hasText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

export const validEmail = (value: unknown) =>
  hasText(value) && /^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(value.trim());

export const validPhone = (value: unknown) =>
  hasText(value) && /^[+\d ().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''));

export function measurement(value: unknown): number {
  if (!hasText(value) || !/^\d+(?:[.,]\d+)?$/.test(value.trim())) return NaN;
  const number = Number(value.replace(',', '.'));
  return Number.isFinite(number) && number > 0 ? number : NaN;
}

export function validRequest(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false;
  const fields = data as Record<string, unknown>;
  if (!validEmail(fields.email) || !hasText(fields.message)) return false;
  if (!('productDetails' in fields)) return hasText(fields.name) && validPhone(fields.phone);

  const details = fields.productDetails;
  if (!details || typeof details !== 'object') return false;
  return ['length', 'width', 'square'].every(key =>
    Number.isFinite(measurement((details as Record<string, unknown>)[key]))
  );
}
