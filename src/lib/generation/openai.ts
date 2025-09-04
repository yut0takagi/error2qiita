type ExplainParams = {
  rawError: string;
  framework?: string;
  apiKey: string;
  model?: string;
};

export type AiArticle = {
  title: string;
  body: string;
  tags: { name: string }[];
};

function stripCodeFences(s: string): string {
  return s.trim().replace(/^```(json)?/i, '').replace(/```$/i, '').trim();
}

export async function explainErrorViaOpenAI({ rawError, framework, apiKey, model }: ExplainParams): Promise<AiArticle> {
  const sys = `あなたは優秀なシニアエンジニアです。入力されたエラー全文から、Qiita記事の下書きを日本語で生成してください。出力は必ず次のJSONのみとし、余計な文章やコードフェンスは含めないこと。\n{\n  "title": string,\n  "body": string,\n  "tags": string[] // 例: ["react", "typescript", "エラー対処"]\n}`;
  const usr = `フレームワーク: ${framework || '不明'}\n--- エラー全文 ---\n${rawError}`;

  const endpoint = 'https://api.openai.com/v1/chat/completions';
  const chosenModel = model || (import.meta.env.VITE_OPENAI_MODEL as string) || 'gpt-4o-mini';

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: chosenModel,
      messages: [
        { role: 'system', content: sys },
        { role: 'user', content: usr }
      ],
      temperature: 0.2
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI API error ${res.status}: ${text}`);
  }
  const data = await res.json();
  const content: string = data.choices?.[0]?.message?.content ?? '';
  let jsonText = stripCodeFences(content);
  try {
    const parsed = JSON.parse(jsonText) as { title: string; body: string; tags?: string[] };
    return {
      title: parsed.title?.trim() || 'エラーの原因と対処法',
      body: parsed.body?.trim() || '',
      tags: (parsed.tags || []).map((t) => ({ name: String(t) }))
    };
  } catch (e) {
    // Fallback: wrap content as body
    return { title: 'エラーの原因と対処法', body: content, tags: framework ? [{ name: framework }] : [] };
  }
}

