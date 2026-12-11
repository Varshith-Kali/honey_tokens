import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Code2,
  Eye,
  FolderTree,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  DiagramEdge,
  DiagramNode,
  DiagramNodeStatus,
  LessonStep,
  VisualInspectorPanel,
} from '../types/course';

interface FlowDiagramProps {
  lessonSlug?: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  allSteps?: LessonStep[];
  activeNodes: string[];
  nodeStatuses?: Record<string, DiagramNodeStatus>;
  activeEdge?: {
    id: string;
    packetColor?: 'teal' | 'amber' | 'red';
    packetLabel?: string;
    reverse?: boolean;
  };
  inspector?: VisualInspectorPanel;
  stepTitle?: string;
  tokenChip?: {
    value: string;
    tripped: boolean;
    label?: string;
  };
  replayKey?: number;
  onReplay?: () => void;
  onSelectStep?: (stepNum: number) => void;
  isAutoPlaying?: boolean;
  onToggleAutoPlay?: () => void;
  ariaLabel?: string;
  stepNumber?: number;
  totalSteps?: number;
}

export const FlowDiagram: React.FC<FlowDiagramProps> = ({
  lessonSlug = '',
  nodes,
  edges,
  allSteps = [],
  activeNodes,
  nodeStatuses = {},
  activeEdge,
  inspector,
  stepTitle,
  replayKey = 0,
  onReplay,
  isAutoPlaying = false,
  onToggleAutoPlay,
  ariaLabel = 'Interactive system architecture diagram',
  stepNumber = 1,
  totalSteps = 4,
}) => {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showAllBlueprint, setShowAllBlueprint] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mq.matches);
      const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, []);

  // Reset clicked node tooltip when changing lesson
  useEffect(() => {
    setSelectedNodeId(null);
  }, [lessonSlug]);

  /**
   * Spacious 960 x 440 architectural grid:
   * - Columns at X = 185, 480, 775 (295px horizontal spacing)
   * - Rows at Y = 118, 222, 322 (204px top-to-bottom spacing)
   * Guarantees ample room for large 132px 3D isometric components with zero overlap.
   */
  const mapNodeCoords = (node: DiagramNode): DiagramNode => {
    let normX = 480;
    if (node.x < 220) {
      normX = 185;
    } else if (node.x > 480) {
      normX = 775;
    }

    let normY = 222;
    if (node.y < 110) {
      normY = 118;
    } else if (node.y > 200) {
      normY = 322;
    }

    const hasTopSiblingAtSameX = nodes.some(
      (other) =>
        other.id !== node.id &&
        Math.abs(other.x - node.x) < 40 &&
        other.y < 110 &&
        node.y >= 110 &&
        node.y <= 200
    );
    if (hasTopSiblingAtSameX) {
      normY = 322;
    }

    return {
      ...node,
      x: normX,
      y: normY,
    };
  };

  const normalizedNodes = nodes.map(mapNodeCoords);
  const nodeMap = new Map<string, DiagramNode>();
  normalizedNodes.forEach((n) => nodeMap.set(n.id, n));

  // Progressive reveal calculation: nodes pop onto stage step-by-step
  const collectStepNodeIds = (s: LessonStep): string[] => {
    const ids = new Set<string>(s.activeNodes || []);
    if (s.nodeStatuses) {
      Object.keys(s.nodeStatuses).forEach((k) => ids.add(k));
    }
    if (s.activeEdge) {
      const edgeObj = edges.find((e) => e.id === s.activeEdge?.id);
      if (edgeObj) {
        ids.add(edgeObj.from);
        ids.add(edgeObj.to);
      }
    }
    return Array.from(ids);
  };

  const revealedNodeIds = new Set<string>();
  const priorRevealedNodeIds = new Set<string>();

  if (allSteps.length > 0) {
    allSteps.forEach((s) => {
      if (s.stepNumber <= stepNumber) {
        collectStepNodeIds(s).forEach((id) => revealedNodeIds.add(id));
      }
      if (s.stepNumber < stepNumber) {
        collectStepNodeIds(s).forEach((id) => priorRevealedNodeIds.add(id));
      }
    });
  } else {
    activeNodes.forEach((id) => revealedNodeIds.add(id));
  }

  activeNodes.forEach((id) => revealedNodeIds.add(id));
  if (activeEdge) {
    const curEdge = edges.find((e) => e.id === activeEdge.id);
    if (curEdge) {
      revealedNodeIds.add(curEdge.from);
      revealedNodeIds.add(curEdge.to);
    }
  }

  if (revealedNodeIds.size === 0 && normalizedNodes.length > 0) {
    revealedNodeIds.add(normalizedNodes[0].id);
  }

  const newlyPoppedNodeIds = new Set<string>();
  revealedNodeIds.forEach((id) => {
    if (stepNumber === 1 || !priorRevealedNodeIds.has(id)) {
      newlyPoppedNodeIds.add(id);
    }
  });

  const visibleNodes = showAllBlueprint
    ? normalizedNodes
    : normalizedNodes.filter((n) => revealedNodeIds.has(n.id));

  // Dynamic Camera Zoom & Framing:
  // Zooms in on 1–2 revealed nodes so early steps feel big, sculptural, and focused,
  // then smoothly pans & zooms out to 1.0 as the full architecture builds up.
  const framingNodes = visibleNodes.length > 0 ? visibleNodes : normalizedNodes;
  const minX = Math.min(...framingNodes.map((n) => n.x));
  const maxX = Math.max(...framingNodes.map((n) => n.x));
  const minY = Math.min(...framingNodes.map((n) => n.y));
  const maxY = Math.max(...framingNodes.map((n) => n.y));

  const groupCenterX = (minX + maxX) / 2;
  const groupCenterY = (minY + maxY) / 2;
  const spanX = maxX - minX;
  const spanY = maxY - minY;

  const targetScale =
    framingNodes.length === 1
      ? 1.24
      : framingNodes.length === 2 && spanX <= 320 && spanY <= 220
      ? 1.08
      : 1.0;

  // Keep camera shift clamped so top pills (y - 84) & bottom captions (y + 78) stay cleanly inside [16, 424]
  const rawShiftX = 480 - groupCenterX;
  const rawShiftY = 222 - groupCenterY;

  const safeMarginX = 165 * targetScale;
  const safeMarginY = 92 * targetScale;

  const minAllowedX = safeMarginX - minX * targetScale;
  const maxAllowedX = 960 - safeMarginX - maxX * targetScale;
  const minAllowedY = safeMarginY - minY * targetScale;
  const maxAllowedY = 440 - safeMarginY - maxY * targetScale;

  const desiredTranslateX = 480 - groupCenterX * targetScale;
  const desiredTranslateY = 222 - groupCenterY * targetScale;

  const targetCameraX =
    minAllowedX <= maxAllowedX
      ? Math.max(minAllowedX, Math.min(maxAllowedX, desiredTranslateX))
      : Math.round(rawShiftX * 0.5);

  const targetCameraY =
    minAllowedY <= maxAllowedY
      ? Math.max(minAllowedY, Math.min(maxAllowedY, desiredTranslateY))
      : Math.round(rawShiftY * 0.5);

  const getPacketHex = (color?: 'teal' | 'amber' | 'red') => {
    if (color === 'red') return '#E11D48';
    if (color === 'amber') return '#D97706';
    return '#0F766E';
  };

  const getPacketGlowHex = (color?: 'teal' | 'amber' | 'red') => {
    if (color === 'red') return '#FB7185';
    if (color === 'amber') return '#FBBF24';
    return '#2DD4BF';
  };

  const getNodeStatus = (node: DiagramNode): DiagramNodeStatus => {
    return (
      nodeStatuses[node.id] ||
      (activeNodes.includes(node.id)
        ? node.kind === 'token'
          ? 'token'
          : 'active'
        : 'idle')
    );
  };

  const getSemanticStatusTag = (
    node: DiagramNode,
    status: DiagramNodeStatus
  ): string | null => {
    if (status === 'blocked') return 'BLOCKED';
    if (status === 'token') return 'BAIT';
    if (status === 'alert') {
      if (node.kind === 'token') return 'TRIPPED';
      if (node.id === 'untrusted') return 'INJECT';
      if (node.id === 'wall') return 'DENIED';
      if (node.kind === 'hook' || node.kind === 'defender') return 'ALARM';
      return 'ALERT';
    }
    if (lessonSlug === 'refusal-strings' && node.id === 'model' && stepNumber >= 4) {
      return 'SKIPPED';
    }
    return null;
  };

  const hasAlert = Object.values(nodeStatuses).some(
    (s) => s === 'alert' || s === 'blocked'
  );
  const hasTokenActive =
    Object.values(nodeStatuses).some((s) => s === 'token') ||
    activeEdge?.packetColor === 'amber' ||
    hasAlert;

  const currentEdgeObj = edges.find((e) => e.id === activeEdge?.id);
  const activeFromNode = currentEdgeObj
    ? nodeMap.get(
        activeEdge?.reverse ? currentEdgeObj.to : currentEdgeObj.from
      )
    : normalizedNodes.find((n) => activeNodes.includes(n.id));
  const activeToNode = currentEdgeObj
    ? nodeMap.get(
        activeEdge?.reverse ? currentEdgeObj.from : currentEdgeObj.to
      )
    : normalizedNodes.find(
        (n) => activeNodes.includes(n.id) && n.id !== activeFromNode?.id
      );

  const animateActive = !reducedMotion && !isPaused;
  const selectedNode = normalizedNodes.find((n) => n.id === selectedNodeId);

  /**
   * Compact vector glyph inside left side of each node's top label pill
   */
  const renderPillSymbol = (node: DiagramNode, isAlert: boolean) => {
    const stroke = '#FFFFFF';
    const bgFill = isAlert
      ? '#9F1239'
      : node.kind === 'token'
      ? '#D97706'
      : node.kind === 'hook' || node.kind === 'defender'
      ? '#0F766E'
      : '#171614';

    return (
      <g>
        <circle cx="0" cy="0" r="9" fill={bgFill} />
        {(node.kind === 'agent' || node.id === 'trunc') && (
          <path
            d="M -3.5 -2.5 L -0.5 0 L -3.5 2.5 M 0.8 2.5 L 4 2.5"
            fill="none"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {node.kind === 'sandbox' && (
          <rect
            x="-4"
            y="-4"
            width="8"
            height="8"
            rx="1.5"
            fill="none"
            stroke={stroke}
            strokeWidth="1.4"
            strokeDasharray="2 1"
          />
        )}
        {node.kind === 'folder' && (
          <path
            d="M -4.5 -3 L -1.5 -3 L 0 -1.5 L 4.5 -1.5 L 4.5 3.5 L -4.5 3.5 Z"
            fill="none"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        )}
        {node.kind === 'token' && (
          <g>
            <circle cx="-1.8" cy="0" r="2.2" fill="none" stroke={stroke} strokeWidth="1.5" />
            <path d="M 0.5 0 L 4.5 0 M 3 0 L 3 2.2" fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}
        {(node.kind === 'hook' || node.kind === 'defender') && (
          <path
            d="M 0 -4.5 L 4 -2.5 L 4 1 C 4 3.2 0 4.8 0 4.8 C 0 4.8 -4 3.2 -4 1 L -4 -2.5 Z"
            fill="none"
            stroke={stroke}
            strokeWidth="1.4"
          />
        )}
        {node.kind === 'api' && (
          <path
            d="M -1.5 -3.5 L -3.5 0 L -1.5 3.5 M 1.5 -3.5 L 3.5 0 L 1.5 3.5"
            fill="none"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {node.kind === 'cloud' && (
          <g>
            <circle cx="0" cy="-2.5" r="1.4" fill={stroke} />
            <circle cx="-3" cy="2" r="1.4" fill={stroke} />
            <circle cx="3" cy="2" r="1.4" fill={stroke} />
            <path d="M 0 -2.5 L -3 2 L 3 2 Z" fill="none" stroke={stroke} strokeWidth="1.1" />
          </g>
        )}
        {(node.kind === 'server' || node.kind === 'database') && node.id !== 'trunc' && (
          <g>
            <rect x="-4" y="-3.5" width="8" height="3" rx="0.8" fill="none" stroke={stroke} strokeWidth="1.3" />
            <rect x="-4" y="0.8" width="8" height="3" rx="0.8" fill="none" stroke={stroke} strokeWidth="1.3" />
          </g>
        )}
        {node.kind === 'external' && (
          <path d="M 0 -4.2 L 4.2 3.5 L -4.2 3.5 Z" fill="none" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
        )}
      </g>
    );
  };

  /**
   * Renders large-scale (132px wide), sculptural 3D isometric architectural models.
   * Each component has multi-layered shading, specular highlights, and topic-native motion.
   */
  const renderSculptural3DComponent = (
    node: DiagramNode,
    status: DiagramNodeStatus,
    isNodeActive: boolean
  ) => {
    const { kind, id } = node;
    const isAlert = status === 'alert' || status === 'blocked';
    const isToken = kind === 'token' || status === 'token';
    const isActive = isNodeActive || status === 'active' || status === 'safe';

    const topFill = isAlert
      ? 'url(#plinth-top-red)'
      : isToken
      ? 'url(#plinth-top-amber)'
      : isActive
      ? 'url(#plinth-top-teal)'
      : 'url(#plinth-top-neutral)';

    const sideLeft = isAlert
      ? '#FDA4AF'
      : isToken
      ? '#FCD34D'
      : isActive
      ? '#99F6E4'
      : '#E5E0D5';

    const sideRight = isAlert
      ? '#E11D48'
      : isToken
      ? '#D97706'
      : isActive
      ? '#0D9488'
      : '#CFC7B8';

    const strokeCol = isAlert
      ? '#BE123C'
      : isToken
      ? '#B45309'
      : isActive
      ? '#0F766E'
      : '#292524';

    return (
      <g>
        {/* Soft Architectural Cast Shadow */}
        <motion.ellipse
          cx="0"
          cy="36"
          rx="62"
          ry="24"
          fill={
            isAlert
              ? 'rgba(225, 29, 72, 0.22)'
              : isToken
              ? 'rgba(217, 119, 6, 0.20)'
              : isActive
              ? 'rgba(15, 118, 110, 0.18)'
              : 'rgba(23, 22, 20, 0.10)'
          }
          animate={
            animateActive && isActive
              ? { rx: [62, 56, 62], opacity: [0.22, 0.12, 0.22] }
              : undefined
          }
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Levitating 3D Isometric Platform + Large Bespoke Model */}
        <motion.g
          animate={animateActive && isActive ? { y: [0, -5, 0] } : { y: 0 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Large Beveled 3D Isometric Plinth (132px wide) */}
          <polygon
            points="0,-24 66,8 0,40 -66,8"
            fill={topFill}
            stroke={strokeCol}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <polygon
            points="-66,8 0,40 0,53 -66,21"
            fill={sideLeft}
            stroke={strokeCol}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <polygon
            points="66,8 0,40 0,53 66,21"
            fill={sideRight}
            stroke={strokeCol}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Inner glossy inset bevel */}
          <polygon
            points="0,-18 54,8 0,34 -54,8"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />

          {/* 1. Lesson 1: Marked Banknote Stack + Sweeping Tripwire Laser */}
          {lessonSlug === 'what-is-a-honeytoken' && id === 'token' && (
            <g transform="translate(0, -10)">
              {/* Bottom banknote */}
              <polygon
                points="-32,4 10,-16 36,-3 -6,17"
                fill="#FEF9C3"
                stroke="#171614"
                strokeWidth="1.8"
              />
              {/* Middle banknote */}
              <polygon
                points="-30,-1 12,-21 38,-8 -4,12"
                fill={isAlert ? '#FFE4E6' : '#FEF3C7'}
                stroke="#171614"
                strokeWidth="1.8"
              />
              {/* Top marked banknote */}
              <polygon
                points="-28,-6 14,-26 40,-13 -2,7"
                fill={isAlert ? '#FB7185' : '#FDE68A'}
                stroke="#171614"
                strokeWidth="2"
              />
              {/* Embossed security band & gold seal */}
              <polygon
                points="-8,-16 6,-23 18,-17 4,-10"
                fill={isAlert ? '#BE123C' : '#D97706'}
                fillOpacity="0.35"
              />
              <circle
                cx="6"
                cy="-10"
                r="8"
                fill={isAlert ? '#E11D48' : '#D97706'}
                stroke="#171614"
                strokeWidth="1.6"
              />
              <text
                x="6"
                y="-7"
                textAnchor="middle"
                fill="#FFFFFF"
                className="text-[9px] font-mono-code font-bold"
              >
                $HT
              </text>
              {/* Sweeping laser tripwire */}
              <motion.line
                x1="-34"
                y1="-19"
                x2="38"
                y2="5"
                stroke="#E11D48"
                strokeWidth="2.4"
                strokeDasharray="4 3"
                animate={animateActive ? { opacity: [1, 0.25, 1] } : undefined}
                transition={{ duration: 0.9, repeat: Infinity }}
              />
            </g>
          )}

          {/* 2. Lesson 6: 3D Kubernetes Secret Prism + Spinning Helm Wheel + 0B Tag */}
          {lessonSlug === 'kubernetes-case' && id === 'k8s' && (
            <g transform="translate(0, -14)">
              {/* Extruded 3D Hexagonal Vault */}
              <polygon
                points="0,-26 24,-13 24,13 0,26 -24,13 -24,-13"
                fill={isAlert ? '#E11D48' : '#2563EB'}
                stroke="#171614"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <polygon
                points="0,-20 18,-10 18,10 0,20 -18,10 -18,-10"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.35"
                strokeWidth="1.2"
              />
              {/* Rotating K8s Helm Wheel */}
              <motion.g
                animate={animateActive && isActive ? { rotate: [0, 360] } : undefined}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              >
                <circle cx="0" cy="0" r="11" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
                <circle cx="0" cy="0" r="4" fill="#FBBF24" stroke="#171614" strokeWidth="1" />
                {[0, 51, 103, 154, 206, 257, 309].map((deg) => (
                  <line
                    key={deg}
                    x1="0"
                    y1="-15"
                    x2="0"
                    y2="15"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    transform={`rotate(${deg})`}
                  />
                ))}
              </motion.g>
              {/* Floating Empty-Key Decoy Tag */}
              <rect
                x="11"
                y="8"
                width="26"
                height="14"
                rx="4"
                fill="#F59E0B"
                stroke="#171614"
                strokeWidth="1.5"
              />
              <text
                x="24"
                y="18"
                textAnchor="middle"
                fill="#171614"
                className="text-[8.5px] font-mono-code font-bold"
              >
                0B
              </text>
            </g>
          )}

          {/* 3. Lesson 3: Blocked Permission Barrier Wall */}
          {id === 'wall' && (
            <g transform="translate(0, -13)">
              <rect
                x="-30"
                y="-20"
                width="60"
                height="34"
                rx="5"
                fill="url(#badge-red-grad)"
                stroke="#171614"
                strokeWidth="2.1"
              />
              <line x1="-30" y1="-9" x2="30" y2="-9" stroke="#171614" strokeWidth="1.5" strokeOpacity="0.6" />
              <line x1="-30" y1="2" x2="30" y2="2" stroke="#171614" strokeWidth="1.5" strokeOpacity="0.6" />
              <line x1="-8" y1="-20" x2="-8" y2="-9" stroke="#171614" strokeWidth="1.5" strokeOpacity="0.6" />
              <line x1="12" y1="-20" x2="12" y2="-9" stroke="#171614" strokeWidth="1.5" strokeOpacity="0.6" />
              <line x1="2" y1="-9" x2="2" y2="2" stroke="#171614" strokeWidth="1.5" strokeOpacity="0.6" />
              <circle cx="0" cy="-3" r="10.5" fill="#FFFFFF" stroke="#171614" strokeWidth="2" />
              <line x1="-5" y1="-3" x2="5" y2="-3" stroke="#E11D48" strokeWidth="3.4" strokeLinecap="round" />
            </g>
          )}

          {/* 4. Lesson 7: Truncated `ls | head -n 10` Slicer */}
          {id === 'trunc' && (
            <g transform="translate(0, -12)">
              <rect
                x="-25"
                y="-22"
                width="50"
                height="36"
                rx="6"
                fill="#FFFFFF"
                stroke="#171614"
                strokeWidth="2"
              />
              {/* Top surviving decoy line */}
              <rect x="-18" y="-15" width="36" height="5" rx="2.5" fill="#F59E0B" />
              <rect x="-18" y="-7" width="28" height="3.5" rx="1.75" fill="#0F766E" />
              {/* Animated red truncation laser line */}
              <motion.line
                x1="-32"
                y1="2"
                x2="32"
                y2="2"
                stroke="#E11D48"
                strokeWidth="2.8"
                strokeDasharray="5 3"
                animate={animateActive ? { strokeDashoffset: [0, -16] } : undefined}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
              />
              {/* Faded cut-off lines below */}
              <rect x="-18" y="7" width="24" height="2.8" rx="1.4" fill="#CBD5E1" />
            </g>
          )}

          {/* 5. Lesson 4: Poisoned Ticket / Untrusted Document */}
          {kind === 'external' && id === 'untrusted' && (
            <g transform="translate(0, -11)">
              <rect
                x="-26"
                y="-18"
                width="52"
                height="33"
                rx="6"
                fill="#FFF1F2"
                stroke="#171614"
                strokeWidth="2.1"
              />
              <path d="M -25 -17 L 0 1 L 25 -17" fill="none" stroke="#E11D48" strokeWidth="2.2" />
              {/* Rising hidden prompt injection tag */}
              <motion.g
                animate={animateActive && isActive ? { y: [0, -4, 0] } : undefined}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <rect x="-17" y="-27" width="34" height="12" rx="4" fill="#171614" stroke="#E11D48" strokeWidth="1.4" />
                <text x="0" y="-18.5" textAnchor="middle" fill="#FDA4AF" className="text-[7.5px] font-mono-code font-bold">
                  &lt;!--!--&gt;
                </text>
              </motion.g>
              <circle cx="20" cy="-13" r="7.5" fill="#E11D48" stroke="#171614" strokeWidth="1.5" />
              <text x="20" y="-9.5" textAnchor="middle" fill="#FFFFFF" className="text-[10px] font-mono-code font-bold">
                !
              </text>
            </g>
          )}

          {/* 6. Lesson 4: Attacker Exfiltration Server & Dish */}
          {kind === 'external' && id !== 'untrusted' && (
            <g transform="translate(0, -12)">
              <rect x="-25" y="-8" width="50" height="26" rx="5" fill="#1E293B" stroke="#171614" strokeWidth="2" />
              <path d="M -13 -11 A 14 14 0 0 1 13 -11 Z" fill="#E11D48" stroke="#171614" strokeWidth="1.8" />
              <line x1="0" y1="-11" x2="7" y2="-22" stroke="#171614" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="7" cy="-22" r="3.2" fill="#F43F5E" />
              {status === 'blocked' ? (
                <path d="M -8 -2 L 8 11 M 8 -2 L -8 11" stroke="#F43F5E" strokeWidth="3.2" strokeLinecap="round" />
              ) : (
                <>
                  <circle cx="-11" cy="5" r="2.8" fill="#F43F5E" />
                  <rect x="-3" y="3" width="18" height="4" rx="2" fill="#475569" />
                </>
              )}
            </g>
          )}

          {/* 7. Sandboxed Container Pod (3D Translucent Glass Cube Enclosure) */}
          {kind === 'sandbox' && (
            <g transform="translate(0, -12)">
              {/* Outer 3D glass container frame */}
              <rect
                x="-28"
                y="-20"
                width="56"
                height="36"
                rx="7"
                fill={isAlert ? 'rgba(225, 29, 72, 0.14)' : 'rgba(15, 118, 110, 0.12)'}
                stroke={isAlert ? '#E11D48' : '#0F766E'}
                strokeWidth="2.2"
                strokeDasharray="6 3"
              />
              {/* Inner terminal pod core */}
              <rect x="-18" y="-12" width="36" height="21" rx="4" fill="#0F172A" stroke="#171614" strokeWidth="1.8" />
              <circle cx="-11" cy="-6" r="1.8" fill="#2DD4BF" />
              <circle cx="-5.5" cy="-6" r="1.8" fill="#FBBF24" />
              <text x="0" y="4.5" textAnchor="middle" fill="#2DD4BF" className="text-[10px] font-mono-code font-bold">
                {lessonSlug === 'agents-and-sandboxes' || lessonSlug === 'kubernetes-case' ? 'PCI' : 'POD'}
              </text>
            </g>
          )}

          {/* 8. Large Isometric AI Coding Workstation Laptop */}
          {kind === 'agent' && id !== 'trunc' && (
            <g transform="translate(0, -8)">
              {/* Isometric metallic keyboard deck */}
              <polygon
                points="-30,7 4,21 32,7 -2,-7"
                fill="#E2E8F0"
                stroke="#171614"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <polygon
                points="-18,6 3,14 19,6 -2,-2"
                fill="#94A3B8"
                fillOpacity="0.45"
              />
              {/* Raised isometric display screen */}
              <polygon
                points="-30,-23 -2,-36 -2,-7 -30,7"
                fill={isAlert ? '#BE123C' : '#0F172A'}
                stroke="#171614"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              {/* Glowing animated terminal lines on screen */}
              <line x1="-24" y1="-19" x2="-11" y2="-25" stroke="#2DD4BF" strokeWidth="2.4" strokeLinecap="round" />
              <motion.line
                x1="-24"
                y1="-12"
                x2="-8"
                y2="-19"
                stroke={isAlert ? '#FDA4AF' : '#FBBF24'}
                strokeWidth="2.4"
                strokeLinecap="round"
                animate={animateActive && isActive ? { opacity: [1, 0.25, 1] } : undefined}
                transition={{ duration: 0.9, repeat: Infinity }}
              />
              <line x1="-24" y1="-5" x2="-14" y2="-10" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
              {/* Floating AI agent badge */}
              <circle cx="16" cy="-16" r="9" fill="#4F46E5" stroke="#171614" strokeWidth="1.8" />
              <text x="16" y="-12.5" textAnchor="middle" fill="#FFFFFF" className="text-[9px] font-mono-code font-bold">
                AI
              </text>
            </g>
          )}

          {/* 9. Large Isometric Open Folder + Rising Decoy Sheet */}
          {kind === 'folder' && (
            <g transform="translate(0, -11)">
              <path
                d="M -27 -19 L -8 -19 L -3 -14 L 27 -14 L 27 15 L -27 15 Z"
                fill="#D97706"
                stroke="#171614"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <rect x="-20" y="-16" width="23" height="19" rx="2" fill="#FFFFFF" stroke="#171614" strokeWidth="1.5" />
              <line x1="-15" y1="-10" x2="-2" y2="-10" stroke="#94A3B8" strokeWidth="1.6" />
              <line x1="-15" y1="-5" x2="-5" y2="-5" stroke="#94A3B8" strokeWidth="1.6" />
              <motion.g
                animate={animateActive && isActive ? { y: [0, -3.5, 0] } : undefined}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <rect x="-1" y="-20" width="22" height="20" rx="2" fill="#FDE68A" stroke="#171614" strokeWidth="1.6" />
                <line x1="4" y1="-14" x2="16" y2="-14" stroke="#B45309" strokeWidth="1.8" />
                <line x1="4" y1="-9" x2="13" y2="-9" stroke="#B45309" strokeWidth="1.8" />
              </motion.g>
              <polygon
                points="-27,-5 27,-5 23,15 -27,15"
                fill="#F59E0B"
                stroke="#171614"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* 10. Large Golden Faceted Honeytoken Crystal + Glowing Key */}
          {kind === 'token' &&
            !(lessonSlug === 'what-is-a-honeytoken' && id === 'token') &&
            !(lessonSlug === 'kubernetes-case' && id === 'k8s') && (
              <g transform="translate(0, -13)">
                <motion.g
                  animate={
                    animateActive
                      ? {
                          y: [0, -3.5, 0],
                          scale: isAlert ? [1, 1.07, 1] : [1, 1.03, 1],
                        }
                      : undefined
                  }
                  transition={{ duration: 1.6, repeat: Infinity }}
                >
                  <polygon
                    points="0,-25 22,-12.5 22,12.5 0,25 -22,12.5 -22,-12.5"
                    fill={isAlert ? 'url(#badge-red-grad)' : 'url(#badge-amber-grad)'}
                    stroke="#171614"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="0,-19 16,-9.5 16,9.5 0,19 -16,9.5 -16,-9.5"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.4"
                    strokeWidth="1.2"
                  />
                  <circle cx="-6" cy="0" r="5.5" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
                  <path
                    d="M -0.5 0 L 12 0 M 7.5 0 L 7.5 5 M 11.5 0 L 11.5 5"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </motion.g>
              </g>
            )}

          {/* 11. Sleek Model API Gateway Router Prism */}
          {kind === 'api' && (
            <g transform="translate(0, -11)">
              <rect
                x="-29"
                y="-18"
                width="58"
                height="30"
                rx="8"
                fill={isAlert ? '#FFE4E6' : '#1E293B'}
                stroke="#171614"
                strokeWidth="2.1"
              />
              <circle cx="-19" cy="-3" r="3.6" fill="#2DD4BF" />
              <circle cx="19" cy="-3" r="3.6" fill={isAlert ? '#E11D48' : '#FBBF24'} />
              <rect
                x="-11.5"
                y="-11.5"
                width="23"
                height="17"
                rx="4"
                fill={isAlert ? '#E11D48' : '#0F766E'}
                stroke="#FFFFFF"
                strokeWidth="1.4"
              />
              <text x="0" y="0.5" textAnchor="middle" fill="#FFFFFF" className="text-[9px] font-mono-code font-bold">
                GATE
              </text>
            </g>
          )}

          {/* 12. Large Inference Hook Scanner Shield */}
          {kind === 'hook' && (
            <g transform="translate(0, -13)">
              <path
                d="M 0 -25 L 22 -15 L 22 3 C 22 17 0 25 0 25 C 0 25 -22 17 -22 3 L -22 -15 Z"
                fill={isAlert ? 'url(#badge-red-grad)' : 'url(#badge-teal-grad)'}
                stroke="#171614"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {animateActive && (
                <motion.line
                  x1="-15"
                  x2="15"
                  stroke="#FEF08A"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ y1: -12, y2: -12 }}
                  animate={{ y1: [-12, 11, -12], y2: [-12, 11, -12] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                />
              )}
              {isAlert ? (
                <path
                  d="M -6.5 -5.5 L 6.5 7.5 M 6.5 -5.5 L -6.5 7.5"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M -6.5 0 L -1.5 5 L 7.5 -5"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </g>
          )}

          {/* 13. Defender SOC Beacon & Alarm Dome */}
          {kind === 'defender' && (
            <g transform="translate(0, -11)">
              <rect x="-19" y="5" width="38" height="9" rx="3" fill="#1E293B" stroke="#171614" strokeWidth="1.9" />
              <path
                d="M -14 5 L -12 -14 C -12 -21 12 -21 12 -14 L 14 5 Z"
                fill={isAlert ? '#E11D48' : '#0F766E'}
                stroke="#171614"
                strokeWidth="2.1"
              />
              <ellipse cx="-4.5" cy="-8" rx="3" ry="5" fill="#FFFFFF" fillOpacity="0.45" />
              {isAlert && animateActive && (
                <motion.g
                  animate={{ opacity: [1, 0.2, 1] }}
                  transition={{ duration: 0.75, repeat: Infinity }}
                >
                  <path d="M -21 -4 A 16 16 0 0 1 -16 -19" fill="none" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M 21 -4 A 16 16 0 0 0 16 -19" fill="none" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
                </motion.g>
              )}
            </g>
          )}

          {/* 14. Cloud AI Model Neural Lattice */}
          {kind === 'cloud' && (
            <g transform="translate(0, -12)">
              <path
                d="M -20 10 C -28 10 -30 0 -22 -6 C -22 -16 -10 -21 0 -16 C 8 -21 21 -16 21 -6 C 29 0 27 10 18 10 Z"
                fill={isActive ? '#EDE9FE' : '#FFFFFF'}
                stroke="#171614"
                strokeWidth="2.1"
              />
              <line x1="-10" y1="2" x2="0" y2="-8" stroke="#4F46E5" strokeWidth="1.9" />
              <line x1="10" y1="2" x2="0" y2="-8" stroke="#4F46E5" strokeWidth="1.9" />
              <line x1="-10" y1="2" x2="10" y2="2" stroke="#4F46E5" strokeWidth="1.9" />
              <circle cx="0" cy="-8" r="3.8" fill="#4F46E5" />
              <circle cx="-10" cy="2" r="3.5" fill="#0F766E" />
              <circle cx="10" cy="2" r="3.5" fill="#F59E0B" />
            </g>
          )}

          {/* 15. Multi-Blade Server Rack */}
          {(kind === 'server' || kind === 'database') &&
            id !== 'wall' &&
            id !== 'trunc' && (
              <g transform="translate(0, -12)">
                {[-18, -6, 6].map((yPos, idx) => (
                  <g key={yPos}>
                    <rect
                      x="-24"
                      y={yPos}
                      width="48"
                      height="9.5"
                      rx="2.5"
                      fill={isActive && idx === 0 ? '#0F766E' : '#FFFFFF'}
                      stroke="#171614"
                      strokeWidth="1.8"
                    />
                    <circle
                      cx="-16.5"
                      cy={yPos + 4.75}
                      r="1.9"
                      fill={idx === 0 ? '#2DD4BF' : '#F59E0B'}
                    />
                    <line
                      x1="-9"
                      y1={yPos + 4.75}
                      x2="16"
                      y2={yPos + 4.75}
                      stroke={isActive && idx === 0 ? '#FFFFFF' : '#171614'}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </g>
                ))}
              </g>
            )}
        </motion.g>
      </g>
    );
  };

  /**
   * Subtle geometric architectural boundaries behind nodes (never colliding text)
   */
  const renderTopicSceneOverlay = () => {
    if (lessonSlug === 'agents-and-sandboxes') {
      const sb = nodeMap.get('sandbox');
      if (sb && (showAllBlueprint || revealedNodeIds.has('sandbox'))) {
        return (
          <rect
            x={sb.x - 102}
            y={sb.y - 84}
            width="204"
            height="168"
            rx="22"
            fill="rgba(15, 118, 110, 0.05)"
            stroke="#0F766E"
            strokeOpacity="0.42"
            strokeWidth="2"
            strokeDasharray="8 6"
          />
        );
      }
    }

    if (lessonSlug === 'prompt-injection') {
      const n1 = nodeMap.get('untrusted');
      const n2 = nodeMap.get('secrets');
      const n3 = nodeMap.get('exfil');
      if (
        n1 &&
        n2 &&
        n3 &&
        (showAllBlueprint ||
          (revealedNodeIds.has('untrusted') &&
            revealedNodeIds.has('secrets') &&
            revealedNodeIds.has('exfil')))
      ) {
        return (
          <polygon
            points={`${n1.x},${n1.y} ${n2.x},${n2.y} ${n3.x},${n3.y}`}
            fill="rgba(225, 29, 72, 0.04)"
            stroke="#E11D48"
            strokeOpacity="0.26"
            strokeWidth="2"
            strokeDasharray="8 6"
          />
        );
      }
    }

    if (lessonSlug === 'refusal-strings') {
      const apiNode = nodeMap.get('api');
      const modelNode = nodeMap.get('model');
      if (
        apiNode &&
        modelNode &&
        (showAllBlueprint || revealedNodeIds.has('model'))
      ) {
        const gateX = Math.round((apiNode.x + modelNode.x) / 2);
        return (
          <line
            x1={gateX}
            y1={apiNode.y - 68}
            x2={gateX}
            y2={apiNode.y + 68}
            stroke={hasAlert ? '#E11D48' : '#0F766E'}
            strokeOpacity="0.55"
            strokeWidth="2.8"
            strokeDasharray="6 5"
          />
        );
      }
    }

    return null;
  };

  return (
    <div className="space-y-4">
      {/* 1. Primary Isometric Studio Stage — Calm, Uncluttered, Sculptural */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-[#E3DED4] dark:border-[#272D3B] isometric-stage-bg p-3 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3 shadow-xs">
        {/* Clean Single-Row Top Bar: Step Signal on Left + Tactile Controls on Right */}
        <div className="relative z-10 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <span className="font-mono-code text-[11px] sm:text-xs font-semibold text-[#5C584F] dark:text-[#9AA1AE] shrink-0">
              {stepNumber}/{totalSteps}
            </span>
            <span aria-hidden="true" className="text-[#CFC7B8] dark:text-[#3A4254]">·</span>
            <span className="text-xs sm:text-sm font-semibold text-[#171614] dark:text-[#F2F0EB] truncate">
              {activeEdge?.packetLabel || stepTitle || 'System State'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onToggleAutoPlay && (
              <button
                type="button"
                onClick={onToggleAutoPlay}
                aria-label={isAutoPlaying ? 'Stop auto-play' : 'Auto-play steps'}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full border-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isAutoPlaying
                    ? 'border-[#171614] bg-[#F59E0B] text-[#171614] shadow-[0_2px_0_#171614]'
                    : 'border-[#171614] dark:border-[#F2F0EB] bg-[#D6E7C4] dark:bg-[#0F766E] text-[#171614] dark:text-[#F2F0EB] shadow-[0_2px_0_#171614] dark:shadow-[0_2px_0_#F2F0EB]'
                }`}
              >
                {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isAutoPlaying ? 'Stop' : 'Play'}</span>
                <span className="hidden sm:inline">{isAutoPlaying ? '' : 'all'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setIsPaused(false);
                if (onReplay) onReplay();
              }}
              aria-label="Replay step animation"
              title="Replay step (R)"
              className="inline-flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-full border border-[#CFC7B8] dark:border-[#3A4254] bg-white/90 dark:bg-[#1B202C] text-xs font-medium text-[#171614] dark:text-[#F2F0EB] hover:border-[#171614] dark:hover:border-[#F2F0EB] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Replay</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume animation' : 'Pause animation'}
              title={isPaused ? 'Resume' : 'Pause'}
              className="inline-flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-full border border-[#CFC7B8] dark:border-[#3A4254] bg-white/90 dark:bg-[#1B202C] text-xs font-medium text-[#171614] dark:text-[#F2F0EB] hover:border-[#171614] dark:hover:border-[#F2F0EB] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{isPaused ? 'Resume' : 'Pause'}</span>
            </button>
          </div>
        </div>

        {/* Center Isometric 3D Stage Canvas with Smooth Zoom-to-Fit Camera (100% fluid across phones -> 4K TVs) */}
        <div className="my-auto py-0.5 sm:py-1 w-full">
          <svg
            viewBox="0 0 960 440"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto max-h-[300px] sm:max-h-[400px] xl:max-h-[450px] 2xl:max-h-[540px] select-none block mx-auto"
            role="img"
            aria-label={ariaLabel}
          >
            <defs>
              <linearGradient id="plinth-top-neutral" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#EFECE5" />
              </linearGradient>
              <linearGradient id="plinth-top-teal" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#CCFBF1" />
                <stop offset="100%" stopColor="#99F6E4" />
              </linearGradient>
              <linearGradient id="plinth-top-amber" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FEF3C7" />
                <stop offset="100%" stopColor="#FDE68A" />
              </linearGradient>
              <linearGradient id="plinth-top-red" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE4E6" />
                <stop offset="100%" stopColor="#FECDD3" />
              </linearGradient>

              <linearGradient id="badge-amber-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
              <linearGradient id="badge-teal-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#14B8A6" />
                <stop offset="100%" stopColor="#0F766E" />
              </linearGradient>
              <linearGradient id="badge-red-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F43F5E" />
                <stop offset="100%" stopColor="#BE123C" />
              </linearGradient>

              <marker
                id="arrow-idle"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 8 5 L 0 9 z" fill="#9E9585" />
              </marker>
              <marker
                id="arrow-teal"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 8 5 L 0 9 z" fill="#0F766E" />
              </marker>
              <marker
                id="arrow-amber"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 8 5 L 0 9 z" fill="#D97706" />
              </marker>
              <marker
                id="arrow-red"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 8 5 L 0 9 z" fill="#E11D48" />
              </marker>
            </defs>

            {/* Dynamic Zoom & Pan Camera Group */}
            <motion.g
              animate={{
                x: reducedMotion ? 0 : targetCameraX,
                y: reducedMotion ? 0 : targetCameraY,
                scale: reducedMotion ? 1 : targetScale,
              }}
              transition={{
                type: 'spring',
                stiffness: 155,
                damping: 24,
              }}
              style={{ transformOrigin: '0px 0px' }}
            >
              {/* Subtle Non-Text Geometric Scene Overlays */}
              {renderTopicSceneOverlay()}

              {/* 1. Self-Drawing Isometric Data Conduits & Travelling Signal Pulses */}
              {edges.map((edge) => {
                const fromNode = nodeMap.get(edge.from);
                const toNode = nodeMap.get(edge.to);
                if (!fromNode || !toNode) return null;

                const bothEndpointsVisible =
                  showAllBlueprint ||
                  (revealedNodeIds.has(edge.from) &&
                    revealedNodeIds.has(edge.to));
                if (!bothEndpointsVisible) return null;

                const isActive = activeEdge?.id === edge.id;

                const reversePair = edges.find(
                  (other) =>
                    other.id !== edge.id &&
                    other.from === edge.to &&
                    other.to === edge.from
                );
                if (
                  !isActive &&
                  reversePair &&
                  activeEdge?.id === reversePair.id
                ) {
                  return null;
                }
                if (
                  !isActive &&
                  reversePair &&
                  edges.indexOf(edge) > edges.indexOf(reversePair)
                ) {
                  return null;
                }

                const isReversed = isActive && activeEdge?.reverse;
                const start = isReversed ? toNode : fromNode;
                const end = isReversed ? fromNode : toNode;

                const dx = end.x - start.x;
                const dy = end.y - start.y;
                const dist = Math.hypot(dx, dy) || 1;

                const isMostlyVertical = Math.abs(dy) > Math.abs(dx) * 1.2;
                const padStart = isMostlyVertical ? 76 : 86;
                const padEnd = isMostlyVertical ? 80 : 90;

                const x1 = start.x + (dx / dist) * padStart;
                const y1 =
                  start.y +
                  (dy / dist) * (isMostlyVertical ? padStart : padStart * 0.5);
                const x2 = end.x - (dx / dist) * padEnd;
                const y2 =
                  end.y -
                  (dy / dist) * (isMostlyVertical ? padEnd : padEnd * 0.5);

                const packetColor = activeEdge?.packetColor || 'teal';
                const strokeColor = isActive
                  ? getPacketHex(packetColor)
                  : '#A8A29E';
                const glowColor = getPacketGlowHex(packetColor);
                const markerId = isActive
                  ? `url(#arrow-${packetColor})`
                  : 'url(#arrow-idle)';

                const midX = (x1 + x2) / 2;
                const midY = (y1 + y2) / 2;

                return (
                  <g key={edge.id}>
                    {isActive && (
                      <motion.line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={glowColor}
                        strokeWidth={13}
                        strokeLinecap="round"
                        initial={{ opacity: 0.14 }}
                        animate={
                          animateActive
                            ? { opacity: [0.14, 0.34, 0.14] }
                            : { opacity: 0.22 }
                        }
                        transition={{ duration: 1.2, repeat: Infinity }}
                      />
                    )}

                    <motion.line
                      key={`line-${edge.id}-${isActive ? stepNumber : 'idle'}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={strokeColor}
                      strokeWidth={isActive ? 3.8 : 1.8}
                      strokeDasharray={isActive ? undefined : '6 6'}
                      markerEnd={markerId}
                      initial={
                        isActive && !reducedMotion
                          ? { pathLength: 0, opacity: 0.35 }
                          : { opacity: isActive ? 1 : 0.4 }
                      }
                      animate={{
                        pathLength: 1,
                        opacity: isActive ? 1 : 0.4,
                      }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                    />

                    {isActive && (
                      <g key={`${edge.id}-${replayKey}`}>
                        {animateActive ? (
                          <>
                            {[0, 0.4, 0.8].map((delay, idx) => (
                              <motion.circle
                                key={idx}
                                r={idx === 0 ? 9.5 : 6.5}
                                fill={idx === 0 ? strokeColor : glowColor}
                                stroke="#171614"
                                strokeWidth="1.6"
                                initial={{ cx: x1, cy: y1, opacity: 0 }}
                                animate={{
                                  cx: [x1, x2],
                                  cy: [y1, y2],
                                  opacity: [0, 1, 1, 0],
                                }}
                                transition={{
                                  duration: 1.3,
                                  delay,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                }}
                              />
                            ))}
                          </>
                        ) : (
                          <circle
                            cx={midX}
                            cy={midY}
                            r={9.5}
                            fill={strokeColor}
                            stroke="#171614"
                            strokeWidth="1.6"
                          />
                        )}
                      </g>
                    )}
                  </g>
                );
              })}

              {/* 2. Large Sculptural 3D Isometric Nodes with Spring Pop-Up */}
              {visibleNodes.map((node, nodeIdx) => {
                const status = getNodeStatus(node);
                const isAlert = status === 'alert' || status === 'blocked';
                const isNodeActive = activeNodes.includes(node.id) || isAlert;
                const isNewlyPopped = newlyPoppedNodeIds.has(node.id);
                const semanticTag = getSemanticStatusTag(node, status);

                const labelCharWidth = Math.ceil(node.label.length * 7.9);
                const tagWidth = semanticTag
                  ? Math.ceil(semanticTag.length * 6.8 + 18)
                  : 0;
                const pillWidth = Math.max(
                  156,
                  36 + labelCharWidth + (semanticTag ? 16 + tagWidth + 10 : 20)
                );

                const pillBorder = isAlert
                  ? '#E11D48'
                  : status === 'token'
                  ? '#D97706'
                  : isNodeActive
                  ? '#14171F'
                  : '#9E9585';

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() =>
                      setSelectedNodeId((prev) =>
                        prev === node.id ? null : node.id
                      )
                    }
                    className="cursor-pointer"
                  >
                    <motion.g
                      key={`pop-${node.id}-${
                        isNewlyPopped ? `step-${stepNumber}-${replayKey}` : 'stay'
                      }`}
                      initial={
                        !reducedMotion && isNewlyPopped
                          ? { opacity: 0, scale: 0.3, y: 42 }
                          : false
                      }
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 290,
                        damping: 22,
                        delay: isNewlyPopped ? nodeIdx * 0.08 : 0,
                      }}
                    >
                      {/* One-shot Pop-In Burst Ring */}
                      {isNewlyPopped && !reducedMotion && (
                        <motion.ellipse
                          cx="0"
                          cy="14"
                          rx="68"
                          ry="32"
                          fill="none"
                          stroke={
                            isAlert
                              ? '#E11D48'
                              : status === 'token'
                              ? '#F59E0B'
                              : '#0F766E'
                          }
                          strokeWidth="3"
                          initial={{ scale: 0.45, opacity: 0.9 }}
                          animate={{ scale: 1.4, opacity: 0 }}
                          transition={{
                            duration: 0.85,
                            ease: 'easeOut',
                            delay: nodeIdx * 0.08,
                          }}
                        />
                      )}

                      {/* Continuous alert / active pulse rings */}
                      {isAlert && animateActive && (
                        <motion.ellipse
                          cx="0"
                          cy="14"
                          rx="74"
                          ry="36"
                          fill="none"
                          stroke="#E11D48"
                          strokeWidth="2.5"
                          initial={{ scale: 0.92, opacity: 0.85 }}
                          animate={{ scale: [0.92, 1.24], opacity: [0.85, 0] }}
                          transition={{ duration: 1.3, repeat: Infinity }}
                        />
                      )}

                      {isNodeActive && !isAlert && animateActive && (
                        <motion.ellipse
                          cx="0"
                          cy="14"
                          rx="72"
                          ry="35"
                          fill="none"
                          stroke={status === 'token' ? '#F59E0B' : '#0F766E'}
                          strokeWidth="2"
                          strokeDasharray="6 6"
                          initial={{ opacity: 0.75 }}
                          animate={{ opacity: [0.75, 0.25, 0.75] }}
                          transition={{ duration: 1.7, repeat: Infinity }}
                        />
                      )}

                      {/* Large Sculptural 3D Isometric Component */}
                      {renderSculptural3DComponent(node, status, isNodeActive)}

                      {/* Crisp Unified Top Label Pill (Zero External Overlap) */}
                      <g transform="translate(0, -68)">
                        <rect
                          x={-pillWidth / 2}
                          y="-16"
                          width={pillWidth}
                          height="32"
                          rx="16"
                          fill={
                            isAlert
                              ? '#E11D48'
                              : isNodeActive
                              ? '#FFFFFF'
                              : '#F7F6F2'
                          }
                          stroke={pillBorder}
                          strokeWidth={isNodeActive ? '2.2' : '1.4'}
                        />

                        <g transform={`translate(${-pillWidth / 2 + 16}, 0)`}>
                          {renderPillSymbol(node, isAlert)}
                        </g>

                        <text
                          x={-pillWidth / 2 + 34}
                          y="4.5"
                          textAnchor="start"
                          fill={isAlert ? '#FFFFFF' : '#14171F'}
                          className="text-[12px] font-mono-code font-bold"
                        >
                          {node.label}
                        </text>

                        {semanticTag && (
                          <g
                            transform={`translate(${
                              pillWidth / 2 - tagWidth / 2 - 7
                            }, 0)`}
                          >
                            <rect
                              x={-tagWidth / 2}
                              y="-10"
                              width={tagWidth}
                              height="20"
                              rx="10"
                              fill={
                                isAlert
                                  ? '#9F1239'
                                  : status === 'token'
                                  ? '#F59E0B'
                                  : semanticTag === 'SKIPPED'
                                  ? '#475569'
                                  : '#0F766E'
                              }
                            />
                            <text
                              x="0"
                              y="3.5"
                              textAnchor="middle"
                              fill={
                                status === 'token' && !isAlert
                                  ? '#171614'
                                  : '#FFFFFF'
                              }
                              className="text-[8.5px] font-mono-code font-bold"
                            >
                              {semanticTag}
                            </text>
                          </g>
                        )}
                      </g>

                      {/* Quiet Unboxed Sublabel Below Plinth (Zero Pill Clutter!) */}
                      {node.sublabel && (
                        <text
                          x="0"
                          y="70"
                          textAnchor="middle"
                          className="text-[11.5px] font-mono-code font-medium fill-[#525866] dark:fill-[#9BA5B8]"
                        >
                          {node.sublabel}
                        </text>
                      )}
                    </motion.g>
                  </g>
                );
              })}
            </motion.g>
          </svg>
        </div>

        {/* Clean Single-Row Bottom Legend & Active Flow Caption */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 sm:gap-3 pt-2 sm:pt-2.5 border-t border-[#E2DDD2]/80 dark:border-[#253046] text-[11px] sm:text-xs text-[#525866] dark:text-[#9BA5B8]">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#0F766E]" />
              <span>Normal</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#F59E0B]" />
              <span>Bait</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#E11D48]" />
              <span>Tripped</span>
            </span>
          </div>

          <div className="hidden md:flex flex-wrap items-center gap-2 font-mono-code text-[11.5px]">
            {selectedNode ? (
              <span className="text-[#14171F] dark:text-[#F3F5F8]">
                <strong>{selectedNode.label}</strong> —{' '}
                {selectedNode.sublabel || selectedNode.kind}
              </span>
            ) : activeFromNode && activeEdge?.packetLabel ? (
              <span className="inline-flex items-center gap-1.5 text-[#14171F] dark:text-[#F3F5F8]">
                <span className="font-semibold">{activeFromNode.label}</span>
                <ArrowRight className="w-3 h-3 text-[#525866]" />
                <span
                  className={
                    activeEdge.packetColor === 'red'
                      ? 'font-bold text-[#E11D48] dark:text-[#FB7185]'
                      : activeEdge.packetColor === 'amber'
                      ? 'font-bold text-[#B45309] dark:text-[#FBBF24]'
                      : 'font-bold text-[#0F766E] dark:text-[#2DD4BF]'
                  }
                >
                  {activeEdge.packetLabel}
                </span>
                {activeToNode && (
                  <>
                    <ArrowRight className="w-3 h-3 text-[#525866]" />
                    <span className="font-semibold">{activeToNode.label}</span>
                  </>
                )}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setShowAllBlueprint((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#14171F] dark:text-[#F3F5F8] hover:text-[#D97706] dark:hover:text-[#FBBF24] transition-colors cursor-pointer shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>
              {showAllBlueprint
                ? 'Full map'
                : `Reveal (${visibleNodes.length}/${normalizedNodes.length})`}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Sleek, Scannable Live Step Evidence Strip (Only when step defines concrete files/payload/metrics) */}
      {inspector && inspector.items.length > 0 && (
        <AnimatePresence mode="wait">
          <motion.div
            key={`inspector-${lessonSlug}-${stepNumber}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-white dark:bg-[#121824] px-4 py-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-[#14171F] dark:text-[#F3F5F8]">
                {inspector.mode === 'files' && (
                  <FolderTree className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
                )}
                {inspector.mode === 'payload' && (
                  <Code2 className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                )}
                {inspector.mode === 'metrics' && (
                  <Activity className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8]" />
                )}
                <span>{inspector.title}</span>
              </span>
              <span
                className={`font-mono-code text-[11px] font-semibold ${
                  hasAlert
                    ? 'text-[#E11D48] dark:text-[#FB7185]'
                    : hasTokenActive
                    ? 'text-[#B45309] dark:text-[#FBBF24]'
                    : 'text-[#0F766E] dark:text-[#2DD4BF]'
                }`}
              >
                {hasAlert ? 'Tripwire Fired' : hasTokenActive ? 'Bait Armed' : 'Normal Flow'}
              </span>
            </div>

            <div className="divide-y divide-[#E2DDD2]/70 dark:divide-[#253046]">
              {inspector.items.map((item) => {
                const isAlertItem =
                  item.status === 'tripped' || item.status === 'blocked';
                const isTokenItem = item.status === 'honeytoken';

                return (
                  <div
                    key={`${item.name}-${item.detail}`}
                    className="py-2 first:pt-0.5 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {isAlertItem ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-[#E11D48] shrink-0" />
                      ) : isTokenItem ? (
                        <Sparkles className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24] shrink-0" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
                      )}
                      <span
                        className={`font-mono-code font-semibold break-words ${
                          isAlertItem
                            ? 'text-[#E11D48] dark:text-[#FB7185]'
                            : isTokenItem
                            ? 'text-[#B45309] dark:text-[#FBBF24]'
                            : 'text-[#14171F] dark:text-[#F3F5F8]'
                        }`}
                      >
                        {item.name}
                      </span>
                    </div>
                    <span className="text-[#525866] dark:text-[#9BA5B8] sm:text-right leading-snug">
                      {item.detail}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};
