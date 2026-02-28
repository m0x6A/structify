import React, { useCallback, useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

interface DiagramPreviewProps {
  code: string;
}

let previewIdCounter = 0;

export const DiagramPreview: React.FC<DiagramPreviewProps> = ({ code }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const idRef = useRef(`mermaid-preview-${++previewIdCounter}`);

  const render = useCallback(async () => {
    if (!containerRef.current || !code.trim()) return;
    setError(null);
    try {
      mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'strict' });
      const { svg } = await mermaid.render(idRef.current, code);
      if (containerRef.current) {
        containerRef.current.innerHTML = svg;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid Mermaid syntax');
      if (containerRef.current) containerRef.current.innerHTML = '';
    }
  }, [code]);

  useEffect(() => {
    const timer = setTimeout(render, 300);
    return () => clearTimeout(timer);
  }, [render]);

  return (
    <div className="diagram-preview">
      {error ? (
        <div className="preview-error">
          <span>⚠️ </span>
          <span>{error}</span>
        </div>
      ) : (
        <div ref={containerRef} className="preview-svg" />
      )}
    </div>
  );
};
