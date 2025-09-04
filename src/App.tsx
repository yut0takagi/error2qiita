import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import ErrorForm from '@/components/ErrorForm';
import { buildQiitaPayload } from '@/lib/qiita/payload';
import { postArticle } from '@/lib/qiita/client';
import { generateArticle } from '@/lib/generation/generateArticle';
import { gsap } from 'gsap';
import { explainErrorViaOpenAI } from '@/lib/generation/openai';

function App() {
  const [rawError, setRawError] = useState('');
  const [framework, setFramework] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiArticle, setAiArticle] = useState<null | { title: string; body: string; tags: { name: string }[] }>(null);
  const article = useMemo(() => generateArticle({ rawError, framework }), [rawError, framework]);

  const headerRef = useRef<HTMLHeadingElement>(null);
  const formPanelRef = useRef<HTMLDivElement>(null);
  const previewPanelRef = useRef<HTMLDivElement>(null);
  const postBtnRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.from(headerRef.current, { y: -16, opacity: 0, duration: 0.45, ease: 'power2.out', immediateRender: false })
        .from(
          [formPanelRef.current, previewPanelRef.current],
          {
            y: 20,
            opacity: 0,
            duration: 0.5,
            stagger: 0.12,
            ease: 'power2.out',
            immediateRender: false
          },
          '-=0.15'
        );
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!previewPanelRef.current) return;
    const el = previewPanelRef.current.querySelector('pre');
    if (el) gsap.from(el, { opacity: 0, y: 6, duration: 0.25, ease: 'power2.out' });
  }, [article.body]);

  const canPost = article.title.trim().length > 0 && article.body.trim().length > 0;
  const preview = aiArticle ?? article;

  async function handlePost() {
    const token = import.meta.env.VITE_QIITA_TOKEN as string | undefined;
    if (!token) {
      alert('VITE_QIITA_TOKEN is not set.');
      return;
    }
    const payload = buildQiitaPayload({ title: preview.title, body: preview.body, tags: preview.tags });
    try {
      const res = await postArticle(token, payload);
      if (res.url) {
        window.open(res.url, '_blank');
      } else {
        alert('Posted (stub): check console');
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      alert(`Failed to post: ${msg}`);
    }
  }

  async function handleAiDraft() {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
    if (!apiKey) {
      alert('VITE_OPENAI_API_KEY is not set. 開発用途以外ではクライアント公開は避けてください。');
      return;
    }
    if (!rawError.trim()) {
      alert('エラー全文を貼り付けてください。');
      return;
    }
    setLoadingAi(true);
    setAiArticle(null);
    try {
      const ai = await explainErrorViaOpenAI({ rawError, framework, apiKey });
      setAiArticle(ai);
      // small attention pulse on preview panel
      if (previewPanelRef.current) {
        gsap.fromTo(
          previewPanelRef.current,
          { boxShadow: '0 0 0 0 rgba(65,209,255,0)' },
          { boxShadow: '0 0 0 6px rgba(65,209,255,0.18)', duration: 0.25, yoyo: true, repeat: 1 }
        );
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      alert(`AI生成に失敗しました: ${msg}`);
    } finally {
      setLoadingAi(false);
    }
  }

  return (
    <div className="container">
      <h1 ref={headerRef}>error2qiita</h1>
      <p>エラーコードから日本語記事（問題点/訳/解説/解決策）を生成し、Qiitaに投稿します。</p>
      <div className="grid">
        <div className="panel" ref={formPanelRef}>
          <ErrorForm
            rawError={rawError}
            framework={framework}
            onChange={({ rawError: re, framework: f }) => {
              setRawError(re);
              setFramework(f);
              setAiArticle(null);
            }}
          />
        </div>
        <div className="panel preview" ref={previewPanelRef}>
          <h3>プレビュー</h3>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <strong>タイトル</strong>
            {aiArticle && <span className="badge">AI Draft</span>}
            {loadingAi && (
              <span className="loading">
                <span className="spinner" /> 生成中…
              </span>
            )}
          </div>
          <div style={{ marginBottom: 8 }}>{preview.title || '（タイトルは入力に応じて生成）'}</div>
          <strong>本文</strong>
          <pre>{preview.body || '（本文は入力に応じて生成）'}</pre>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button disabled={loadingAi || !rawError.trim()} onClick={handleAiDraft}>
              AIで下書きを生成
            </button>
            <button
              ref={postBtnRef}
              disabled={!canPost || loadingAi}
              onMouseEnter={(e) => gsap.to(e.currentTarget, { scale: 1.03, duration: 0.18, ease: 'power2.out' })}
              onMouseLeave={(e) => gsap.to(e.currentTarget, { scale: 1, duration: 0.2, ease: 'power2.out' })}
              onClick={handlePost}
            >
              Qiitaに投稿
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
