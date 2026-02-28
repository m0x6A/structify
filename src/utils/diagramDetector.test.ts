import { describe, it, expect } from 'vitest';
import {
  detectDiagramType,
  getTemplateForType,
  DIAGRAM_TEMPLATES,
  type DiagramType,
} from './diagramDetector';

// ─── detectDiagramType ───────────────────────────────────────────────────────

describe('detectDiagramType – high-confidence keyword detection', () => {
  it('detects flowchart TD', () => {
    const result = detectDiagramType('flowchart TD\n  A --> B');
    expect(result.type).toBe('flowchart');
    expect(result.confidence).toBe('high');
    expect(result.label).toBe('Flowchart');
  });

  it('detects flowchart LR', () => {
    expect(detectDiagramType('flowchart LR\n  A --> B').type).toBe('flowchart');
  });

  it('detects graph TD (alias for flowchart)', () => {
    expect(detectDiagramType('graph TD\n  A --> B').type).toBe('flowchart');
  });

  it('detects sequenceDiagram', () => {
    const result = detectDiagramType('sequenceDiagram\n  Alice->>Bob: Hello');
    expect(result.type).toBe('sequenceDiagram');
    expect(result.confidence).toBe('high');
    expect(result.label).toBe('Sequence Diagram');
  });

  it('detects classDiagram', () => {
    const result = detectDiagramType('classDiagram\n  class Animal {}');
    expect(result.type).toBe('classDiagram');
    expect(result.confidence).toBe('high');
  });

  it('detects stateDiagram', () => {
    expect(detectDiagramType('stateDiagram-v2\n  [*] --> Idle').type).toBe('stateDiagram');
    expect(detectDiagramType('stateDiagram\n  [*] --> Idle').type).toBe('stateDiagram');
  });

  it('detects erDiagram', () => {
    const result = detectDiagramType('erDiagram\n  CUSTOMER ||--o{ ORDER : places');
    expect(result.type).toBe('erDiagram');
    expect(result.confidence).toBe('high');
  });

  it('detects gantt', () => {
    expect(detectDiagramType('gantt\n  title My Chart').type).toBe('gantt');
  });

  it('detects pie', () => {
    expect(detectDiagramType('pie\n  "A" : 50').type).toBe('pie');
    expect(detectDiagramType('pie title Sales\n  "A" : 50').type).toBe('pie');
  });

  it('detects mindmap', () => {
    expect(detectDiagramType('mindmap\n  root((Topic))').type).toBe('mindmap');
  });

  it('detects timeline', () => {
    expect(detectDiagramType('timeline\n  title History').type).toBe('timeline');
  });

  it('detects gitgraph', () => {
    expect(detectDiagramType('gitgraph\n  commit').type).toBe('gitgraph');
    expect(detectDiagramType('gitgraph:\n  commit').type).toBe('gitgraph');
  });

  it('detects journey', () => {
    expect(detectDiagramType('journey\n  title My Trip').type).toBe('journey');
  });

  it('detects xychart-beta', () => {
    expect(detectDiagramType('xychart-beta\n  x-axis [A, B]').type).toBe('xychart');
  });

  it('detects xychart', () => {
    expect(detectDiagramType('xychart\n  x-axis [A, B]').type).toBe('xychart');
  });
});

describe('detectDiagramType – case insensitivity', () => {
  it('handles uppercase FLOWCHART', () => {
    expect(detectDiagramType('FLOWCHART TD\n  A --> B').type).toBe('flowchart');
  });

  it('handles mixed case SequenceDiagram', () => {
    expect(detectDiagramType('SequenceDiagram\n  A->>B: Hi').type).toBe('sequenceDiagram');
  });
});

describe('detectDiagramType – heuristic / medium-confidence detection', () => {
  it('detects sequence diagram from ->> syntax', () => {
    const code = `participant Alice\nparticipant Bob\nAlice->>Bob: Hello\nBob-->>Alice: World`;
    const result = detectDiagramType(code);
    expect(result.type).toBe('sequenceDiagram');
    expect(result.confidence).toBe('medium');
  });

  it('detects flowchart from --> arrows', () => {
    const code = `[Start] --> [Process] --> [End]`;
    const result = detectDiagramType(code);
    expect(result.type).toBe('flowchart');
    expect(result.confidence).toBe('medium');
  });

  it('detects class diagram from class keyword', () => {
    const code = `class Animal {\n  +String name\n}\nAnimal <|-- Dog`;
    const result = detectDiagramType(code);
    expect(result.type).toBe('classDiagram');
    expect(result.confidence).toBe('medium');
  });

  it('detects gantt from section/task keywords', () => {
    const code = `title My Plan\nsection Phase 1\ntask A :a1, 2024-01-01, 5d`;
    const result = detectDiagramType(code);
    expect(result.type).toBe('gantt');
    expect(result.confidence).toBe('medium');
  });
});

describe('detectDiagramType – edge cases', () => {
  it('returns unknown for empty string', () => {
    const result = detectDiagramType('');
    expect(result.type).toBe('unknown');
    expect(result.confidence).toBe('low');
  });

  it('returns unknown for whitespace only', () => {
    expect(detectDiagramType('   \n  ').type).toBe('unknown');
  });

  it('returns unknown for unrecognised content', () => {
    expect(detectDiagramType('hello world').type).toBe('unknown');
  });

  it('handles leading/trailing whitespace gracefully', () => {
    expect(detectDiagramType('  flowchart LR\n  A --> B  ').type).toBe('flowchart');
  });
});

// ─── DIAGRAM_TEMPLATES ──────────────────────────────────────────────────────

describe('DIAGRAM_TEMPLATES', () => {
  it('provides at least 9 templates', () => {
    expect(DIAGRAM_TEMPLATES.length).toBeGreaterThanOrEqual(9);
  });

  it('each template has type, label, icon, and valid code', () => {
    DIAGRAM_TEMPLATES.forEach((tpl) => {
      expect(tpl.type).toBeTruthy();
      expect(tpl.label).toBeTruthy();
      expect(tpl.icon).toBeTruthy();
      expect(tpl.code.trim().length).toBeGreaterThan(0);
    });
  });

  it('each template code is detected with high confidence', () => {
    DIAGRAM_TEMPLATES.forEach((tpl) => {
      const detected = detectDiagramType(tpl.code);
      expect(detected.confidence).toBe('high');
    });
  });
});

// ─── getTemplateForType ─────────────────────────────────────────────────────

describe('getTemplateForType', () => {
  const knownTypes: DiagramType[] = [
    'flowchart',
    'sequenceDiagram',
    'classDiagram',
    'stateDiagram',
    'erDiagram',
    'gantt',
    'pie',
    'mindmap',
    'gitgraph',
  ];

  knownTypes.forEach((type) => {
    it(`returns a template for "${type}"`, () => {
      const tpl = getTemplateForType(type);
      expect(tpl).toBeDefined();
      expect(tpl?.type).toBe(type);
    });
  });

  it('returns undefined for unknown type', () => {
    expect(getTemplateForType('unknown')).toBeUndefined();
  });
});
