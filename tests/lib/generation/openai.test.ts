import { afterEach, describe, expect, it, vi } from 'vitest';
import { explainErrorViaOpenAI } from '@/lib/generation/openai';

// 本物の API は呼ばない
function mockOpenAI(content: string) {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json({ choices: [{ message: { content } }] }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return () => JSON.parse(fetchMock.mock.calls[0][1].body as string);
}

describe('explainErrorViaOpenAI', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('既定で gpt-6-luna を使い、temperature を送らない', async () => {
    vi.stubEnv('VITE_OPENAI_MODEL', '');
    const sentBody = mockOpenAI('{"title":"T","body":"B","tags":["react"]}');
    const article = await explainErrorViaOpenAI({ rawError: 'TypeError', apiKey: 'test' });
    expect(article).toEqual({ title: 'T', body: 'B', tags: [{ name: 'react' }] });
    expect(sentBody().model).toBe('gpt-6-luna');
    expect(sentBody()).not.toHaveProperty('temperature');
  });

  it('VITE_OPENAI_MODEL があればそのモデルを使う', async () => {
    vi.stubEnv('VITE_OPENAI_MODEL', 'other-model');
    const sentBody = mockOpenAI('{"title":"T","body":"B"}');
    await explainErrorViaOpenAI({ rawError: 'TypeError', apiKey: 'test' });
    expect(sentBody().model).toBe('other-model');
  });
});
