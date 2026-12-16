import { useMemo } from 'react';
import { highlightTsx } from './code-block';
import { DocIcon } from './icons';

interface ExampleCodeProps {
  title: string;
  code: string;
  copyCode: () => void;
}

export function ExampleCode({ title, code, copyCode }: ExampleCodeProps) {
  const highlightedCode = useMemo(() => highlightTsx(code), [code]);
  return (
    <div className="sample-code">
      <pre tabIndex={0}>
        <code>{highlightedCode}</code>
      </pre>
      <button type="button" className="sample-copy" aria-label={`复制 ${title} 代码`} onClick={copyCode}>
        <DocIcon name="file-copy-line" size={15} />
      </button>
      <details>
        <summary>
          <span className="open-code">查看代码</span>
          <span className="close-code">收起代码</span>
          <DocIcon name="arrow-down-s-line" size={14} />
        </summary>
      </details>
    </div>
  );
}
