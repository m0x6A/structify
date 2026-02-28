# structify

**Whiteboard → Mermaid Diagram converter**

Structify lets you photograph or upload an image of a whiteboard and automatically converts it into editable [Mermaid](https://mermaid.js.org/) diagram code using the OpenAI Vision API.

## Features

- 📷 **Camera capture** – take a photo directly from your device camera
- 📁 **File upload** – upload any image (JPEG, PNG, WebP, …)
- 🤖 **AI conversion** – GPT-4o Vision converts whiteboard content to Mermaid code
- 🔍 **Diagram type detection** – automatically identifies flowchart, sequence, class, state, ER, gantt, pie, mindmap, git-graph and more
- 🧩 **Smart templates** – one-click templates for every supported diagram type
- ✏️ **Live editor** – edit the generated Mermaid code with a real-time rendered preview
- 💾 **Save** – download the finished diagram as a `.mmd` file

## Getting started

\`\`\`bash
# 1. Install dependencies
npm install

# 2. Configure your OpenAI API key
cp .env.example .env
# then edit .env and set VITE_OPENAI_API_KEY=sk-...

# 3. Start the dev server
npm run dev
\`\`\`

The app will be available at <http://localhost:5173>.

You can also enter the API key at runtime via the ⚙️ **API Key** button in the header.

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests |

## Architecture

\`\`\`
src/
  components/
    CameraCapture.tsx       # Camera / file-upload UI
    DiagramPreview.tsx      # Mermaid live renderer
    MermaidEditor.tsx       # Code editor + preview split + templates
  utils/
    diagramDetector.ts      # Diagram type detection & smart templates
    whiteboardConverter.ts  # OpenAI Vision API integration
  App.tsx                   # Root app (capture → convert → edit flow)
\`\`\`

## Testing

Unit tests cover the diagram type detection logic with a wide variety of diagram styles:

\`\`\`bash
npm test
\`\`\`
