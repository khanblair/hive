/** A code as the server reads it: no spaces, in capitals. */
export const normaliseCode = (code: string): string => code.replace(/\s+/g, '').toUpperCase();

const shape = /^HIVE-[A-Z0-9]{4}$/;

/** `wait` while you are still typing, `ask` once it is worth asking the server. */
export function codeShape(code: string): 'wait' | 'ask' | 'wrong' {
  const clean = normaliseCode(code);
  if (shape.test(clean)) return 'ask';
  return clean.length >= 'HIVE-0000'.length ? 'wrong' : 'wait';
}
