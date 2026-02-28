import OpenAI from 'openai';

const SYSTEM_PROMPT = `You are an expert at converting whiteboard diagrams and sketches into Mermaid diagram code.
Analyze the provided image carefully and produce valid, well-structured Mermaid code.

Rules:
- Start with the correct Mermaid diagram keyword (flowchart, sequenceDiagram, classDiagram, stateDiagram-v2, erDiagram, gantt, pie, mindmap, gitgraph, journey, etc.)
- Output ONLY the raw Mermaid code without any markdown fences, explanations, or extra text
- Preserve all labels, arrows, shapes, and relationships visible in the diagram
- If the image is not a diagram, produce a flowchart summarizing what you see
- Use proper Mermaid syntax for the detected diagram type`;

/**
 * Converts a base-64 encoded image of a whiteboard to Mermaid diagram code
 * using the OpenAI Vision API.
 *
 * @param base64Image - base64 data URI (e.g. "data:image/png;base64,...")
 * @param apiKey      - OpenAI API key (falls back to VITE_OPENAI_API_KEY env var)
 */
export async function convertWhiteboardToMermaid(
  base64Image: string,
  apiKey?: string,
): Promise<string> {
  const key = apiKey ?? import.meta.env.VITE_OPENAI_API_KEY;
  if (!key) {
    throw new Error(
      'OpenAI API key is required. Set VITE_OPENAI_API_KEY in your .env file or pass it directly.',
    );
  }

  const client = new OpenAI({ apiKey: key, dangerouslyAllowBrowser: true });

  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 2048,
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: { url: base64Image, detail: 'high' },
          },
          {
            type: 'text',
            text: 'Convert this whiteboard diagram to Mermaid code.',
          },
        ],
      },
    ],
  });

  const content = response.choices[0]?.message?.content ?? '';
  // Strip any accidental markdown fences that the model might include
  return content.replace(/^```[a-z]*\n?/im, '').replace(/\n?```$/im, '').trim();
}
