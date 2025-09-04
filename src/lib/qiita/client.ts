import type { QiitaItemPayload } from './payload';

type PostResult = { id?: string; url?: string };

export async function postArticle(token: string, payload: QiitaItemPayload): Promise<PostResult> {
  const endpoint = 'https://qiita.com/api/v2/items';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Qiita API error ${res.status}: ${text}`);
  }
  const data = (await res.json()) as { id?: string; url?: string };
  return { id: data.id, url: data.url };
}

