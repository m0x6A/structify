import React, { useCallback } from 'react';
import { DiagramPreview } from './DiagramPreview';
import {
  detectDiagramType,
  DIAGRAM_TEMPLATES,
  getTemplateForType,
} from '../utils/diagramDetector';

interface MermaidEditorProps {
  code: string;
  onChange: (code: string) => void;
  onReset?: () => void;
}

export const MermaidEditor: React.FC<MermaidEditorProps> = ({ code, onChange, onReset }) => {
  const diagramInfo = detectDiagramType(code);

  const handleSave = useCallback(() => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagram-${diagramInfo.type}.mmd`;
    a.click();
    URL.revokeObjectURL(url);
  }, [code, diagramInfo.type]);

  const handleApplyTemplate = useCallback(
    (type: string) => {
      const tpl = getTemplateForType(type as ReturnType<typeof detectDiagramType>['type']);
      if (tpl) onChange(tpl.code);
    },
    [onChange],
  );

  return (
    <div className="mermaid-editor">
      {/* Header bar */}
      <div className="editor-header">
        <div className="diagram-badge">
          <span className="badge-label">Detected:</span>
          <span className={`badge badge-${diagramInfo.confidence}`}>
            {diagramInfo.label}
          </span>
          <span className="confidence-tag">{diagramInfo.confidence} confidence</span>
        </div>
        <div className="editor-actions">
          <button className="btn btn-secondary" onClick={onReset} title="Convert a new image">
            🔄 New Image
          </button>
          <button className="btn btn-primary" onClick={handleSave} title="Download as .mmd file">
            💾 Save .mmd
          </button>
        </div>
      </div>

      {/* Template picker */}
      <div className="template-bar">
        <span className="template-label">Smart Templates:</span>
        <div className="template-chips">
          {DIAGRAM_TEMPLATES.map((tpl) => (
            <button
              key={tpl.type}
              className={`chip ${diagramInfo.type === tpl.type ? 'chip-active' : ''}`}
              onClick={() => handleApplyTemplate(tpl.type)}
              title={tpl.label}
            >
              {tpl.icon} {tpl.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editor + Preview split */}
      <div className="editor-split">
        <div className="editor-pane">
          <div className="pane-title">✏️ Mermaid Code</div>
          <textarea
            className="code-textarea"
            value={code}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={false}
            aria-label="Mermaid diagram code editor"
          />
        </div>
        <div className="preview-pane">
          <div className="pane-title">👁️ Live Preview</div>
          <DiagramPreview code={code} />
        </div>
      </div>
    </div>
  );
};
