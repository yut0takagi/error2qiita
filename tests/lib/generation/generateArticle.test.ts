import { describe, expect, it } from 'vitest';
import { generateArticle } from '@/lib/generation/generateArticle';

describe('generateArticle', () => {
  it('generates title and sections from raw error', () => {
    const raw = `TS2322: Type 'X' is not assignable to type 'Y'\n  at foo.ts:1:1`;
    const a = generateArticle({ rawError: raw, framework: 'typescript' });
    expect(a.title).toContain('TS2322');
    expect(a.body).toContain('# 問題点');
    expect(a.body).toContain('# 解決策');
    expect(a.tags.find((t) => t.name === 'typescript')).toBeTruthy();
  });

  it('infers python runtime and tags', () => {
    const raw = `ValueError: something bad`;
    const a = generateArticle({ rawError: raw });
    expect(a.title).toContain('ValueError');
    // tag contains python
    expect(a.tags.find((t) => t.name === 'python')).toBeTruthy();
  });

  it('infers r runtime and tags', () => {
    const raw = `Error in read.csv("file.csv"): cannot open the connection`;
    const a = generateArticle({ rawError: raw });
    expect(a.tags.find((t) => t.name === 'r')).toBeTruthy();
  });
});
