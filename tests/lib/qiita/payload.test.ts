import { describe, expect, it } from 'vitest';
import { buildQiitaPayload } from '@/lib/qiita/payload';

describe('buildQiitaPayload', () => {
  it('trims and preserves tags', () => {
    const p = buildQiitaPayload({ title: ' t ', body: ' b ', tags: [{ name: 'react' }], private: true });
    expect(p.title).toBe('t');
    expect(p.body).toBe('b');
    expect(p.tags[0].name).toBe('react');
    expect(p.private).toBe(true);
  });
});

