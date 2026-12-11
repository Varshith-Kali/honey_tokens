export type DiagramNodeKind =
  | 'agent'
  | 'folder'
  | 'token'
  | 'hook'
  | 'api'
  | 'server'
  | 'defender'
  | 'cloud'
  | 'database'
  | 'sandbox'
  | 'external';

export type DiagramNodeStatus = 'idle' | 'active' | 'safe' | 'token' | 'alert' | 'blocked';

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  x: number; // 0 to 720 SVG coordinate space
  y: number; // 0 to 310 SVG coordinate space
  kind: DiagramNodeKind;
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface TerminalScriptLine {
  type: 'cmd' | 'out' | 'token' | 'blocked' | 'alert';
  text: string;
  delayMs?: number;
  tokenValue?: string;
  tokenTripped?: boolean;
}

export interface VisualInspectorPanel {
  title: string;
  mode: 'files' | 'payload' | 'metrics';
  items: Array<{
    name: string;
    detail: string;
    status: 'normal' | 'honeytoken' | 'tripped' | 'blocked';
  }>;
}

export interface LessonStep {
  stepNumber: number;
  title: string;
  caption: string;
  activeNodes: string[];
  nodeStatuses?: Record<string, DiagramNodeStatus>;
  activeEdge?: {
    id: string;
    packetColor?: 'teal' | 'amber' | 'red';
    packetLabel?: string;
    reverse?: boolean;
  };
  tokenChip?: {
    value: string;
    tripped: boolean;
    label?: string;
  };
  terminalLines?: TerminalScriptLine[];
  inspector?: VisualInspectorPanel;
}

export interface QuickCheckQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type InteractiveWidgetType =
  | 'token-zoo'
  | 'noise-meter'
  | 'hook-mode-toggle'
  | 'kubernetes-terminal'
  | 'truncation-demo'
  | 'sankey-evidence'
  | 'spot-real-key';

export interface Lesson {
  slug: string;
  number: number;
  moduleId: number;
  moduleTitle: string;
  title: string;
  oneLineDescription: string;
  readTimeMinutes: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  steps: LessonStep[];
  keyTakeaway: string;
  quickCheck: QuickCheckQuestion;
  widgetType?: InteractiveWidgetType;
}

export interface CourseModule {
  id: number;
  title: string;
  subtitle: string;
  lessons: Lesson[];
}
