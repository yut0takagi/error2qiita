import { describe, expect, it } from 'vitest';
import { parseError } from '@/lib/generation/parseError';

describe('parseError', () => {
  it('extracts TS code and message snippet', () => {
    const raw = `
Error: Something bad
TS1005: ';' expected.
  at /path/file.ts:10:1
`;
    const p = parseError(raw);
    expect(p.errorCode).toBe('TS1005');
    expect(p.message).toContain("';' expected");
  });

  it('extracts Node ERR_ code', () => {
    const raw = `node:internal/modules/cjs/loader:1078
Error: Cannot find module 'x'
    at Module._resolveFilename (node:internal/modules/cjs/loader:1075:15)
ERR_MODULE_NOT_FOUND`;
    const p = parseError(raw);
    expect(p.errorCode).toBe('ERR_MODULE_NOT_FOUND');
    expect(p.message.length).toBeGreaterThan(0);
  });

  it('detects Python exceptions', () => {
    const raw = `Traceback (most recent call last):
  File "app.py", line 1, in <module>
    main()
  File "app.py", line 5, in main
    int('x')
ValueError: invalid literal for int() with base 10: 'x'`;
    const p = parseError(raw);
    expect(p.runtime).toBe('python');
    expect(p.errorCode).toBe('ValueError');
    expect(p.message).toContain('ValueError: invalid literal');
  });

  it('detects R error lines', () => {
    const raw = `Error in eval(predvars, data, env): object 'foo' not found`;
    const p = parseError(raw);
    expect(p.runtime).toBe('r');
    expect(p.errorCode?.startsWith('R:')).toBe(true);
    expect(p.message).toContain("Error in eval");
  });
});
