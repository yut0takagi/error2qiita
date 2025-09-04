export type GeneratedArticle = {
  title: string;
  body: string;
  tags: { name: string }[];
};

import { parseError } from './parseError';

const toTitle = (errorCode: string, framework?: string) => {
  const prefix = framework ? `[${framework}] ` : '';
  const code = errorCode.trim() || 'エラー';
  return `${prefix}${code} の原因と対処法`;
};

const sanitize = (s: string) => s.replace(/\r\n/g, '\n').trim();

export function generateArticle(input: {
  rawError?: string;
  errorCode?: string;
  message?: string;
  framework?: string;
}): GeneratedArticle {
  let framework = sanitize(input.framework || '');
  let errorCode = sanitize(input.errorCode || '');
  let message = sanitize(input.message || '');

  if (input.rawError && input.rawError.trim().length > 0) {
    const parsed = parseError(input.rawError);
    if (!errorCode && parsed.errorCode) errorCode = parsed.errorCode;
    if (!message && parsed.message) message = parsed.message;
    if (!framework && parsed.runtime && parsed.runtime !== 'unknown') framework = parsed.runtime;
  }

  const title = toTitle(errorCode, framework);

  const tags = [
    framework ? { name: framework } : undefined,
    errorCode ? { name: errorCode.toLowerCase().replace(/[^a-z0-9_\-]/gi, '-') } : undefined,
    { name: 'エラー対処' }
  ].filter(Boolean) as { name: string }[];

  const problem = errorCode || message ? `${errorCode}${errorCode && message ? ' — ' : ''}${message}` : 'エラー全文を貼り付け、発生状況を要約してください。';
  const translation = message ? message : '英語エラーメッセージ（先頭数行）を貼り付けてください。';
  const explanation = `このエラーは${framework || '環境/設定/コード'}の不整合により発生する可能性があります。型の不一致、モジュール解決、ポート競合、ビルド設定などを確認してください。`;
  const solutions = [
    '再現手順を最小化し、エラー発生箇所を特定する',
    '公式ドキュメントとバージョン整合性を確認する',
    'キャッシュ削除や再起動（node_modules, .next, vite cache など）',
    '設定ファイル（tsconfig, vite.config, next.config など）を見直す'
  ];

  const body = `# 問題点\n\n${problem}\n\n# エラーの日本語訳\n\n${translation}\n\n# 解説\n\n${explanation}\n\n# 解決策\n\n${solutions.map((s) => `- ${s}`).join('\n')}`;

  return { title, body, tags };
}
