export type DiagramType =
  | 'flowchart'
  | 'sequenceDiagram'
  | 'classDiagram'
  | 'stateDiagram'
  | 'erDiagram'
  | 'gantt'
  | 'pie'
  | 'mindmap'
  | 'timeline'
  | 'gitgraph'
  | 'journey'
  | 'xychart'
  | 'unknown';

export interface DiagramInfo {
  type: DiagramType;
  label: string;
  confidence: 'high' | 'medium' | 'low';
}

/**
 * Detects the Mermaid diagram type from a code string by inspecting the
 * first non-empty line (the diagram keyword declaration) and optionally
 * scanning the body for characteristic syntax patterns.
 */
export function detectDiagramType(code: string): DiagramInfo {
  const trimmed = code.trim();
  if (!trimmed) return { type: 'unknown', label: 'Unknown', confidence: 'low' };

  const firstLine = trimmed.split('\n')[0].trim().toLowerCase();

  if (/^(flowchart|graph)\s/.test(firstLine) || firstLine === 'flowchart' || firstLine === 'graph') {
    return { type: 'flowchart', label: 'Flowchart', confidence: 'high' };
  }
  if (firstLine.startsWith('sequencediagram')) {
    return { type: 'sequenceDiagram', label: 'Sequence Diagram', confidence: 'high' };
  }
  if (firstLine.startsWith('classdiagram')) {
    return { type: 'classDiagram', label: 'Class Diagram', confidence: 'high' };
  }
  if (firstLine.startsWith('statediagram')) {
    return { type: 'stateDiagram', label: 'State Diagram', confidence: 'high' };
  }
  if (firstLine.startsWith('erdiagram')) {
    return { type: 'erDiagram', label: 'ER Diagram', confidence: 'high' };
  }
  if (firstLine.startsWith('gantt')) {
    return { type: 'gantt', label: 'Gantt Chart', confidence: 'high' };
  }
  if (firstLine.startsWith('pie')) {
    return { type: 'pie', label: 'Pie Chart', confidence: 'high' };
  }
  if (firstLine.startsWith('mindmap')) {
    return { type: 'mindmap', label: 'Mind Map', confidence: 'high' };
  }
  if (firstLine.startsWith('timeline')) {
    return { type: 'timeline', label: 'Timeline', confidence: 'high' };
  }
  if (firstLine.startsWith('gitgraph') || firstLine.startsWith('gitgraph:')) {
    return { type: 'gitgraph', label: 'Git Graph', confidence: 'high' };
  }
  if (firstLine.startsWith('journey')) {
    return { type: 'journey', label: 'User Journey', confidence: 'high' };
  }
  if (firstLine.startsWith('xychart') || firstLine.startsWith('xychart-beta')) {
    return { type: 'xychart', label: 'XY Chart', confidence: 'high' };
  }

  // Heuristic fallback: inspect body patterns for medium-confidence detection
  const body = trimmed;

  // Sequence: look for ->> arrow (sequence diagram specific) OR "participant"
  if (/->>|participant\s|note\s+(over|right|left)/im.test(body)) {
    return { type: 'sequenceDiagram', label: 'Sequence Diagram', confidence: 'medium' };
  }
  if (/class\s+\w+|<\|--|implements|extends/im.test(body)) {
    return { type: 'classDiagram', label: 'Class Diagram', confidence: 'medium' };
  }
  if (/\[.*\]\s*-->\s*\[|\s-->\s|==>/im.test(body)) {
    return { type: 'flowchart', label: 'Flowchart', confidence: 'medium' };
  }
  if (/section\s|task\s/im.test(body)) {
    return { type: 'gantt', label: 'Gantt Chart', confidence: 'medium' };
  }

  return { type: 'unknown', label: 'Unknown', confidence: 'low' };
}

export interface DiagramTemplate {
  type: DiagramType;
  label: string;
  icon: string;
  code: string;
}

export const DIAGRAM_TEMPLATES: DiagramTemplate[] = [
  {
    type: 'flowchart',
    label: 'Flowchart',
    icon: '🔀',
    code: `flowchart TD
    A[Start] --> B{Decision?}
    B -- Yes --> C[Process A]
    B -- No --> D[Process B]
    C --> E[End]
    D --> E`,
  },
  {
    type: 'sequenceDiagram',
    label: 'Sequence',
    icon: '↔️',
    code: `sequenceDiagram
    participant Alice
    participant Bob
    Alice->>Bob: Hello Bob!
    Bob-->>Alice: Hi Alice!
    Alice->>Bob: How are you?
    Bob-->>Alice: Great, thanks!`,
  },
  {
    type: 'classDiagram',
    label: 'Class',
    icon: '🏛️',
    code: `classDiagram
    class Animal {
        +String name
        +int age
        +makeSound() void
    }
    class Dog {
        +fetch() void
    }
    Animal <|-- Dog`,
  },
  {
    type: 'stateDiagram',
    label: 'State',
    icon: '🔵',
    code: `stateDiagram-v2
    [*] --> Idle
    Idle --> Processing : start
    Processing --> Done : complete
    Processing --> Error : fail
    Done --> [*]
    Error --> Idle : retry`,
  },
  {
    type: 'erDiagram',
    label: 'ER Diagram',
    icon: '🗄️',
    code: `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
    CUSTOMER {
        string name
        string email
    }
    ORDER {
        int id
        date created
    }`,
  },
  {
    type: 'gantt',
    label: 'Gantt',
    icon: '📅',
    code: `gantt
    title Project Schedule
    dateFormat  YYYY-MM-DD
    section Phase 1
    Planning    :a1, 2024-01-01, 7d
    Design      :a2, after a1, 5d
    section Phase 2
    Development :b1, after a2, 14d
    Testing     :b2, after b1, 7d`,
  },
  {
    type: 'pie',
    label: 'Pie Chart',
    icon: '🥧',
    code: `pie title Resource Allocation
    "Development" : 45
    "Testing" : 25
    "Design" : 20
    "Management" : 10`,
  },
  {
    type: 'mindmap',
    label: 'Mind Map',
    icon: '🧠',
    code: `mindmap
  root((Project))
    Planning
      Requirements
      Timeline
    Development
      Frontend
      Backend
    Deployment
      Staging
      Production`,
  },
  {
    type: 'gitgraph',
    label: 'Git Graph',
    icon: '🌿',
    code: `gitgraph
   commit id: "Initial commit"
   branch feature
   checkout feature
   commit id: "Add feature"
   commit id: "Fix bug"
   checkout main
   merge feature`,
  },
];

export function getTemplateForType(type: DiagramType): DiagramTemplate | undefined {
  return DIAGRAM_TEMPLATES.find((t) => t.type === type);
}
