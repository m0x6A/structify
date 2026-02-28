import { useState } from 'react';
import './App.css';
import { CameraCapture } from './components/CameraCapture';
import { MermaidEditor } from './components/MermaidEditor';
import { convertWhiteboardToMermaid } from './utils/whiteboardConverter';
import { detectDiagramType, getTemplateForType } from './utils/diagramDetector';

type AppState = 'capture' | 'converting' | 'edit';

function App() {
  const [appState, setAppState] = useState<AppState>('capture');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [mermaidCode, setMermaidCode] = useState('');
  const [convertError, setConvertError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);

  const handleImageCaptured = async (dataUrl: string) => {
    setCapturedImage(dataUrl);
    setConvertError(null);
    setAppState('converting');

    try {
      const code = await convertWhiteboardToMermaid(dataUrl, apiKey || undefined);
      setMermaidCode(code);
      setAppState('edit');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setConvertError(msg);
      // Fall back to a smart template based on a fresh flowchart
      const info = detectDiagramType('');
      const tpl = getTemplateForType(info.type) ?? getTemplateForType('flowchart');
      setMermaidCode(tpl?.code ?? 'flowchart TD\n    A[Start] --> B[End]');
      setAppState('edit');
    }
  };

  const handleReset = () => {
    setCapturedImage(null);
    setMermaidCode('');
    setConvertError(null);
    setAppState('capture');
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-title">
          <span className="header-icon">📋</span>
          <h1>Structify</h1>
          <span className="header-subtitle">Whiteboard → Mermaid Diagram</span>
        </div>
        <button
          className="btn btn-ghost"
          onClick={() => setShowApiKeyInput((v) => !v)}
          title="Configure OpenAI API key"
        >
          ⚙️ API Key
        </button>
      </header>

      {showApiKeyInput && (
        <div className="api-key-bar">
          <label htmlFor="api-key-input">OpenAI API Key:</label>
          <input
            id="api-key-input"
            type="password"
            className="api-key-input"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-… (or set VITE_OPENAI_API_KEY in .env)"
          />
          <button className="btn btn-secondary" onClick={() => setShowApiKeyInput(false)}>
            ✓ Done
          </button>
        </div>
      )}

      <main className="app-main">
        {appState === 'capture' && (
          <div className="capture-screen">
            <div className="capture-intro">
              <h2>Capture your whiteboard</h2>
              <p>Take a photo or upload an image of a whiteboard diagram to convert it to Mermaid code.</p>
            </div>
            <CameraCapture onImageCaptured={handleImageCaptured} />
          </div>
        )}

        {appState === 'converting' && (
          <div className="converting-screen">
            {capturedImage && (
              <img src={capturedImage} alt="Captured whiteboard" className="preview-thumb" />
            )}
            <div className="spinner" aria-label="Converting…" />
            <p className="converting-text">Analyzing whiteboard with AI…</p>
          </div>
        )}

        {appState === 'edit' && (
          <div className="edit-screen">
            {convertError && (
              <div className="convert-error-banner">
                ⚠️ AI conversion failed: {convertError}
                <br />
                <small>A default template has been loaded. You can edit it manually.</small>
              </div>
            )}
            {capturedImage && (
              <details className="source-image-details">
                <summary>View source image</summary>
                <img src={capturedImage} alt="Source whiteboard" className="source-image" />
              </details>
            )}
            <MermaidEditor
              code={mermaidCode}
              onChange={setMermaidCode}
              onReset={handleReset}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
