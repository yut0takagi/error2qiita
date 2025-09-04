export type ParsedError = {
  errorCode?: string;
  message: string;
  runtime?: 'python' | 'r' | 'node' | 'typescript' | 'unknown';
};

// Extract a likely error code and a concise message from raw error text.
export function parseError(raw: string): ParsedError {
  const text = (raw || '').replace(/\r\n/g, '\n');

  // Known patterns: TypeScript, Node/V8, common POSIX-style
  const patterns: RegExp[] = [
    /TS\d{3,5}/i, // TS2322, TS1005
    /ERR_[A-Z0-9_]+/g, // ERR_MODULE_NOT_FOUND, ERR_HTTP_HEADERS_SENT
    /\bE[A-Z0-9_]{3,}\b/g // EADDRINUSE, ECONNREFUSED
  ];

  let errorCode: string | undefined;
  let runtime: ParsedError['runtime'] = 'unknown';
  for (const re of patterns) {
    const m = text.match(re);
    if (m && m.length > 0) {
      errorCode = m[0].toUpperCase();
      if (/^TS\d+/i.test(errorCode)) runtime = 'typescript';
      if (/^ERR_/.test(errorCode) || /^E[A-Z0-9_]{3,}$/.test(errorCode)) runtime = 'node';
      break;
    }
  }

  // Python: capture common ExceptionName and message
  if (runtime === 'unknown') {
    const pyException = text.match(/\b(AssertionError|AttributeError|EOFError|ImportError|IndexError|KeyError|ModuleNotFoundError|NameError|OSError|TypeError|ValueError|ZeroDivisionError|RuntimeError|NotImplementedError|FileNotFoundError)\b/m);
    if (pyException) {
      errorCode = pyException[1];
      runtime = 'python';
      // Often last non-empty line has `ExceptionName: message`
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
      const last = lines[lines.length - 1] || '';
      const msg = last.replace(new RegExp(`^${pyException[1]}:\\s*`), '').trim();
      const snippet = (msg && `${pyException[1]}: ${msg}`) || lines.slice(0, 5).join('\n');
      return { errorCode, message: snippet, runtime };
    }
  }

  // R: lines like `Error in <fn>(...): message` or `Error: message`
  if (runtime === 'unknown') {
    const rIn = text.match(/^Error in\s+([^:]+):\s*(.+)$/mi);
    const rPlain = text.match(/^Error:\s*(.+)$/mi);
    if (rIn || rPlain) {
      runtime = 'r';
      if (rIn) {
        const fn = rIn[1].trim();
        errorCode = `R:${fn}`;
        return { errorCode, message: rIn[0].trim(), runtime };
      }
      if (rPlain) {
        errorCode = 'R:Error';
        return { errorCode, message: `Error: ${rPlain[1].trim()}`, runtime };
      }
    }
  }

  const lines = text.split('\n').map((l) => l.trim());
  // Use the first few non-empty lines as a succinct message
  const snippet = lines.filter(Boolean).slice(0, 5).join('\n');

  return { errorCode, message: snippet || '（エラー全文を貼り付けてください）', runtime };
}
