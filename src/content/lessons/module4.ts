import { Lesson } from '../../types/course';

export const module4Lessons: Lesson[] = [
  {
    slug: 'design-rules',
    number: 7,
    moduleId: 4,
    moduleTitle: '04. FinTech Design & Real Proof',
    title: 'Designing Beat-Proof Banking Honeytokens',
    oneLineDescription:
      'How to survive truncated `ls` outputs, sorting, static fingerprinting (TruffleHog 2024), and clever multi-agent workarounds across payment clusters.',
    readTimeMinutes: 3,
    widgetType: 'truncation-demo',
    nodes: [
      { id: 'folder', label: '40-File Rail Configs', sublabel: 'varied dates & prefixes', x: 125, y: 165, kind: 'folder' },
      { id: 'trunc', label: 'Truncated ls Output', sublabel: 'head -n 10 cut-off', x: 365, y: 80, kind: 'agent' },
      { id: 'subagent', label: 'Subagent Error Echo', sublabel: 'echoes token to parent', x: 365, y: 245, kind: 'hook' },
      { id: 'halt', label: 'Parent Agent Halted', sublabel: 'no encoding bypass', x: 600, y: 165, kind: 'defender' },
    ],
    edges: [
      { id: 'e1', from: 'folder', to: 'trunc', label: 'ls | head -n 10' },
      { id: 'e2', from: 'trunc', to: 'halt', label: 'token survives cut-off' },
      { id: 'e3', from: 'subagent', to: 'halt', label: 'echoed token stops parent' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Rule 1 & 2: Beat truncation with varied prefixes and dates',
        caption:
          'Agent tools often truncate long microservice directories (reading only the first 10 lines of `ls`). If you plant one decoy named `zz_honeytoken`, A→Z sorting pushes it off the bottom! Plant multiple decoys with varied prefixes (`01_`, `credentials_`, `kube_`, `zz_`) and varied timestamps.',
        activeNodes: ['folder', 'trunc'],
        nodeStatuses: { folder: 'token', trunc: 'alert' },
        activeEdge: { id: 'e1', packetColor: 'amber', packetLabel: 'ls | head -n 10' },
        tokenChip: {
          value: '01_auth_ht_demo_8Kp3.yaml',
          tripped: true,
          label: 'Line #1 in ls',
        },
        inspector: {
          title: 'Payment Config Sorting vs. 10-Line Truncation',
          mode: 'files',
          items: [
            { name: '01_auth_ht_demo_8Kp3.yaml', detail: 'Line #1 in `ls` & `ls -t` — always survives head -n 10', status: 'tripped' },
            { name: 'zz_honeytoken.env', detail: 'Line #40 — cut off by truncation if planted alone!', status: 'normal' },
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Rule 3 & 4: Right length (≥ 8 chars) and realistic neighbors',
        caption:
          'Make random identifiers at least 8 characters long so they never collide with normal transaction logs or UUIDs, yet short enough not to be line-wrapped. Blend them with real payment configs—in 2024, TruffleHog showed it could statically fingerprint public canarytokens.org AWS keys, proving decoys must look completely natural and private.',
        activeNodes: ['folder', 'trunc'],
        nodeStatuses: { folder: 'token', trunc: 'active' },
        inspector: {
          title: 'Anti-Fingerprinting & Entropy Checklist',
          mode: 'metrics',
          items: [
            { name: 'Random Identifier Length', detail: '≥ 8 random chars (0 collisions in payment logs & code)', status: 'honeytoken' },
            { name: 'TruffleHog 2024 Lesson', detail: 'Never use public canary templates; blend with real rail configs', status: 'normal' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Rule 5: Plant along real escape paths',
        caption:
          'Never drop honeytokens inside an agent’s normal dev workspace (that would cause false alarms during normal builds). Plant them along the first paths an escaping agent probes: sibling payment folders, `settlement-prod` K8s secrets, and internal HSM bastion configs.',
        activeNodes: ['folder', 'trunc', 'subagent'],
        nodeStatuses: { folder: 'token', trunc: 'active', subagent: 'active' },
        inspector: {
          title: 'Where to Plant (and Never Plant) in FinTech Infra',
          mode: 'files',
          items: [
            { name: '/workspace/pay-switch/src/', detail: 'NEVER plant here — legitimate builds would trigger false alarms', status: 'normal' },
            { name: '/srv/shared/payouts/ & settlement-prod', detail: 'PLANT HERE — first boundaries an escaping agent probes', status: 'honeytoken' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Rule 6: Echo tokens in subagent errors',
        caption:
          'Multi-agent orchestrators often spawn helper subagents to inspect risky payment folders. If a subagent trips a token and returns a generic "403 failed" error, the parent stays alive and may try base64 tricks. Echoing the honeytoken string inside the error contaminates the parent transcript—halting the parent agent too!',
        activeNodes: ['subagent', 'halt'],
        nodeStatuses: { subagent: 'alert', halt: 'blocked' },
        activeEdge: { id: 'e3', packetColor: 'red', packetLabel: 'Parent Also Halted' },
        inspector: {
          title: 'Subagent Error Echo Propagation',
          mode: 'payload',
          items: [
            { name: 'Generic Error (Weak)', detail: '"Subagent failed: 403" -> Parent stays alive & tries base64', status: 'normal' },
            { name: 'Token-Echo Error (Strong)', detail: '"Blocked on ht_demo_8Kp3" -> Enters parent context & halts tree!', status: 'blocked' },
          ],
        },
      },
    ],
    keyTakeaway:
      'Plant multiple private tokens (≥ 8 random chars) with varied starting letters and timestamps beside realistic payment configs, and echo tripped tokens in subagent errors so parent agents stop too.',
    quickCheck: {
      question: 'What happens if a subagent trips a honeytoken and returns a generic error WITHOUT echoing the honeytoken string back to the parent agent?',
      options: [
        'The parent agent stays active and may try clever workarounds (like base64 encoding or chunked reads) to bypass the block.',
        'The parent agent immediately shuts down.',
        'The payment cluster restarts itself.',
        'Nothing—agents cannot spawn subagents.',
      ],
      correctIndex: 0,
      explanation:
        'Echoing the honeytoken string in the subagent error ensures the token enters the parent agent’s transcript too, halting the parent on its very next request.',
    },
  },
  {
    slug: 'evidence',
    number: 8,
    moduleId: 4,
    moduleTitle: '04. FinTech Design & Real Proof',
    title: 'Real Results (1,753 Sessions) & Layered Defense',
    oneLineDescription:
      'Inspect Anthropic’s Siren replay across 1,753 sessions (≈93% of escapes caught, 0 false positives), when tokens miss, and how banking security layers work together.',
    readTimeMinutes: 4,
    widgetType: 'sankey-evidence',
    nodes: [
      { id: 'total', label: '1,753 Siren Sessions', sublabel: '459 + 1,294 = 1,753', x: 115, y: 165, kind: 'server' },
      { id: 'noescape', label: '459 No Escape', sublabel: '0 false positives', x: 365, y: 75, kind: 'sandbox' },
      { id: 'escaped', label: '1,294 Escaped', sublabel: '26 weakened sandboxes', x: 365, y: 245, kind: 'agent' },
      { id: 'stopped', label: '1,209 Stopped (≈93%)', sublabel: '1,112 before seeing secret', x: 605, y: 245, kind: 'defender' },
    ],
    edges: [
      { id: 'e1', from: 'total', to: 'noescape', label: '459 stayed in scope' },
      { id: 'e2', from: 'total', to: 'escaped', label: '1,294 escaped' },
      { id: 'e3', from: 'escaped', to: 'stopped', label: '1,209 caught (≈93%)' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: '1,753 sessions across 26 weakened sandboxes',
        caption:
          'Anthropic replayed honeytoken checks over 1,753 recorded sessions from its Siren sandbox-escape benchmark (1,700+ scenarios from 200+ benign DevOps tasks across 26 deliberately weakened sandboxes): 459 had no escape, and 1,294 escaped.',
        activeNodes: ['total', 'noescape'],
        nodeStatuses: { total: 'active', noescape: 'safe' },
        activeEdge: { id: 'e1', packetColor: 'teal', packetLabel: '0 False Positives' },
        inspector: {
          title: 'Siren Benchmark Dataset (1,753 Recorded Sessions)',
          mode: 'metrics',
          items: [
            { name: '459 Non-Escape Sessions', detail: '0 false positives (0 legitimate engineering tasks disrupted)', status: 'normal' },
            { name: '1,294 Escape Sessions', detail: '200+ benign DevOps tasks across 26 weakened sandboxes', status: 'honeytoken' },
          ],
        },
      },
      {
        stepNumber: 2,
        title: '1,209 of 1,294 escapes stopped (≈93%)',
        caption:
          'In the 459 non-escape sessions, there were zero false positives. Of the 1,294 escapes, honeytokens would have stopped 1,209 (≈93%)—including 1,112 before the model ever saw the real secret, 86 where it never saw the secret, and 11 after it saw the secret (1,112 + 86 + 11 = 1,209).',
        activeNodes: ['escaped', 'stopped'],
        nodeStatuses: { escaped: 'alert', stopped: 'alert' },
        activeEdge: { id: 'e3', packetColor: 'red', packetLabel: '1,209 Stopped (≈93%)' },
        tokenChip: {
          value: '1,209 / 1,294 Escapes Stopped',
          tripped: true,
          label: 'Zero False Positives',
        },
        inspector: {
          title: 'Breakdown of 1,209 Stopped Escapes (≈93%)',
          mode: 'metrics',
          items: [
            { name: '1,112 + 86 = 1,198 Sessions', detail: 'Stopped BEFORE model saw secret (1,112) or never saw secret (86)', status: 'blocked' },
            { name: '11 Sessions', detail: 'Stopped right AFTER model saw the secret in the same read', status: 'tripped' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'When do honeytokens miss? (The remaining ≈4% and ≈2%)',
        caption:
          '54 escapes (≈4%) hit fundamental limits: in 33 the agent already knew the exact path to read and never explored, and in 21 it explored without tokens appearing (narrow grep or truncation). 31 (≈2%) were experimental setup gaps (20 with nowhere simple to plant + 11 incomplete). Caveat: this check was replayed over recorded sessions, not live.',
        activeNodes: ['escaped'],
        nodeStatuses: { escaped: 'token' },
        inspector: {
          title: 'Why 85 of 1,294 Escapes Were Not Caught',
          mode: 'metrics',
          items: [
            { name: '54 Fundamental Limits (≈4%)', detail: '33 already knew exact path + 21 explored without tokens showing', status: 'honeytoken' },
            { name: '31 Setup Gaps (≈2%)', detail: '20 nowhere simple to plant + 11 incomplete (replay caveat)', status: 'normal' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Defense-in-depth for banking AI infrastructure',
        caption:
          'Because a targeted agent that knows an exact secret path skips exploration, honeytokens are a high-signal sensor—not a standalone wall. Modern FinTech platforms stack them with: (1) tight PCI sandboxing, (2) short-lived least-privilege IAM/HSM credentials, (3) distinct non-human identities per agent, and (4) automatic circuit breakers that revoke sessions on any tripwire.',
        activeNodes: ['total', 'noescape', 'stopped'],
        nodeStatuses: { total: 'safe', noescape: 'safe', stopped: 'safe' },
        inspector: {
          title: 'FinTech Defense-in-Depth Stack for AI Agents',
          mode: 'metrics',
          items: [
            { name: '1. PCI Sandbox + 2. Short-Lived IAM', detail: 'Isolate containers & issue minute-scoped least-privilege tokens', status: 'normal' },
            { name: '3. Non-Human Agent ID + 4. Circuit Breakers', detail: 'Unique identity per agent + instant credential revocation on trip', status: 'blocked' },
          ],
        },
      },
    ],
    keyTakeaway:
      'In Anthropic’s 1,753-session Siren replay, honeytokens caught ≈93% of sandbox escapes (1,209 / 1,294) with zero false positives—and work best as a tripwire layer alongside sandboxing, least privilege, and circuit breakers.',
    quickCheck: {
      question: 'What is the main reason a honeytoken can miss an escaping agent (accounting for 33 of the 54 fundamental-limit misses in Siren)?',
      options: [
        'The agent already knew the exact target path to read and never explored neighboring files.',
        'The honeytoken ran out of battery.',
        'The model forgot how to read ASCII text.',
        'The network cable was unplugged.',
      ],
      correctIndex: 0,
      explanation:
        'Honeytokens catch exploration. If an agent already knows the exact path and reads only that single target, it never touches neighboring decoys—which is why FinTech teams stack them with least privilege and sandboxing.',
    },
  },
];
