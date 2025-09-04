import { useId, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

type Props = {
  rawError: string;
  framework: string;
  onChange: (v: { rawError: string; framework: string }) => void;
};

export default function ErrorForm({ rawError, framework, onChange }: Props) {
  const idRaw = useId();
  const idFw = useId();
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from([areaRef.current, selectRef.current], {
        y: 8,
        opacity: 0,
        duration: 0.35,
        ease: 'power2.out',
        stagger: 0.08,
        immediateRender: false
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <div style={{ display: 'grid', gap: 12 }}>
        <div>
          <label htmlFor={idRaw}>エラー全文を貼り付け</label>
          <textarea
            id={idRaw}
            placeholder={`例:\nTS2322: Type 'X' is not assignable to type 'Y' ...\n    at ...\nNode.js v20.x`}
            value={rawError}
            ref={areaRef}
            onFocus={(e) => gsap.to(e.currentTarget, { boxShadow: '0 0 0 3px rgba(65,209,255,0.35)', duration: 0.2 })}
            onBlur={(e) => gsap.to(e.currentTarget, { boxShadow: '0 0 0 0px rgba(0,0,0,0)', duration: 0.2 })}
            onChange={(e) => onChange({ rawError: e.target.value, framework })}
          />
        </div>
        <div>
          <label htmlFor={idFw}>フレームワーク（任意）</label>
          <select
            id={idFw}
            ref={selectRef}
            value={framework}
            onChange={(e) => onChange({ rawError, framework: e.target.value })}
            onFocus={(e) => gsap.to(e.currentTarget, { boxShadow: '0 0 0 3px rgba(189,52,254,0.35)', duration: 0.2 })}
            onBlur={(e) => gsap.to(e.currentTarget, { boxShadow: '0 0 0 0px rgba(0,0,0,0)', duration: 0.2 })}
          >
            <option value="">未選択</option>
            <option value="react">React</option>
            <option value="nextjs">Next.js</option>
            <option value="node">Node.js</option>
            <option value="vite">Vite</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="r">R</option>
          </select>
        </div>
      </div>
    </form>
  );
}
