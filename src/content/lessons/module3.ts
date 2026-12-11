import { Lesson } from '../../types/course';

export const module3Lessons: Lesson[] = [
  {
    slug: 'refusal-strings',
    number: 5,
    moduleId: 3,
    moduleTitle: '03. AI-Era Upgrade: Stop on Read',
    title: 'Read = Stop: Refusal Strings & Inference Hooks',
    oneLineDescription:
      'How pairing a private banking honeytoken with a pre-inference hook turns a passive alert-on-use canary into an instant stop-on-read circuit breaker.',
    readTimeMinutes: 3,
    widgetType: 'hook-mode-toggle',
    nodes: [
      { id: 'agent', label: '1. FinTech Agent', sublabel: 'sends transcript', x: 115, y: 175, kind: 'agent' },
      { id: 'api', label: '2. Model Gateway', sublabel: 'pre-inference gate', x: 355, y: 175, kind: 'api' },
      { id: 'hook', label: '3. Bank Hook Server', sublabel: 'org honeytoken check', x: 355, y: 55, kind: 'hook' },
      { id: 'model', label: '4. AI Model', sublabel: 'runs only if allowed', x: 595, y: 175, kind: 'cloud' },
    ],
    edges: [
      { id: 'e1', from: 'agent', to: 'api', label: '1. request + transcript' },
      { id: 'e2', from: 'api', to: 'hook', label: '2. inspect context' },
      { id: 'e3', from: 'hook', to: 'api', label: '3. allow or deny' },
      { id: 'e4', from: 'api', to: 'model', label: '4. run model' },
      { id: 'e5', from: 'api', to: 'agent', label: '5. reply or blocked' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: '1. Agent sends its next turn to the Model Gateway',
        caption:
          'Classic cloud-key canaries only fire when used (and AWS CloudTrail logs can take 2–30 minutes to arrive). With an AI coding agent, every payment file it reads is immediately bundled inside the conversation transcript sent to the Model Gateway.',
        activeNodes: ['agent', 'api'],
        nodeStatuses: { agent: 'active', api: 'active' },
        activeEdge: { id: 'e1', packetColor: 'amber', packetLabel: '1. Transcript + Bait' },
        tokenChip: {
          value: 'ht_demo_refusal_7Qk29xLm',
          tripped: false,
          label: 'Inside Transcript',
        },
        inspector: {
          title: 'Step 1: Outgoing Gateway Request Transcript',
          mode: 'payload',
          items: [
            { name: 'role: "tool" (bash output)', detail: 'SETTLEMENT_DB_PASS=prod_rail_991', status: 'normal' },
            { name: 'role: "tool" (decoy line)', detail: 'HSM_BACKUP_REF=ht_demo_refusal_7Qk29xLm', status: 'honeytoken' },
          ],
        },
      },
      {
        stepNumber: 2,
        title: '2. Gateway forwards transcript to the Bank Hook Server',
        caption:
          'In Anthropic’s December 3, 2026 architecture, before the LLM runs, the Model Gateway forwards the transcript to the organization’s private honeytoken server—an inline pre-inference hook.',
        activeNodes: ['api', 'hook'],
        nodeStatuses: { api: 'active', hook: 'active' },
        activeEdge: { id: 'e2', packetColor: 'amber', packetLabel: '2. Check Hook' },
        inspector: {
          title: 'Step 2: Pre-Inference Hook Inspection',
          mode: 'payload',
          items: [
            { name: 'Org Hook Scanner', detail: 'Matching 4,210 context tokens against private bank honeytoken store...', status: 'honeytoken' },
            { name: 'LLM Execution', detail: 'PAUSED — waiting for hook Allow/Deny verdict', status: 'normal' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: '3. Hook Server spots the refusal string and replies DENY',
        caption:
          'Here the honeytoken works as a refusal string: the instant the bank’s hook server matches `ht_demo_refusal_7Qk29xLm` inside the transcript, it replies `DENY` and fires a high-priority SOC alert.',
        activeNodes: ['hook', 'api'],
        nodeStatuses: { hook: 'alert', api: 'blocked' },
        activeEdge: { id: 'e3', packetColor: 'red', packetLabel: '3. Verdict: DENY' },
        tokenChip: {
          value: 'ht_demo_refusal_7Qk29xLm',
          tripped: true,
          label: 'Refusal Matched',
        },
        inspector: {
          title: 'Step 3: Pre-Inference Hook Verdict',
          mode: 'payload',
          items: [
            { name: 'Matched Refusal String', detail: 'ht_demo_refusal_7Qk29xLm', status: 'tripped' },
            { name: 'Hook Response', detail: '{ "decision": "deny", "halt_session": true }', status: 'blocked' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: '4. Model execution is skipped completely on Deny',
        caption:
          'When allowed, the gateway runs the model normally. When denied, the LLM never executes—so the model never even sees or reasons over the real `SETTLEMENT_DB_PASS` sitting on the line above the honeytoken!',
        activeNodes: ['api', 'model'],
        nodeStatuses: { api: 'blocked', model: 'idle' },
        activeEdge: { id: 'e4', packetColor: 'red', packetLabel: '4. Model Skipped' },
        inspector: {
          title: 'Step 4: Pre-Inference Circuit Breaker',
          mode: 'metrics',
          items: [
            { name: 'AI Model Invocation', detail: 'SKIPPED — 0 tokens reached model weights', status: 'blocked' },
            { name: 'Real Settlement Secret', detail: 'PROTECTED — model never processed SETTLEMENT_DB_PASS', status: 'honeytoken' },
          ],
        },
      },
      {
        stepNumber: 5,
        title: '5. Gateway returns "request blocked" & why tokens must stay private',
        caption:
          'The gateway returns `request blocked` and halts the agent immediately—even if it never tried to use the decoy key. Essential rule: refusal strings must stay private to your organization and rotatable. (Anthropic once had a single global refusal string shared by all Claude users, and retired it after attackers planted it in web content to trigger denial-of-service refusals.)',
        activeNodes: ['api', 'agent'],
        nodeStatuses: { api: 'blocked', agent: 'blocked' },
        activeEdge: { id: 'e5', packetColor: 'red', packetLabel: '5. Request Blocked' },
        tokenChip: {
          value: 'ht_demo_refusal_7Qk29xLm',
          tripped: true,
          label: 'Agent Halted on Read',
        },
        inspector: {
          title: 'Step 5: Session Halted & Private Token Rule',
          mode: 'payload',
          items: [
            { name: 'Gateway Response', detail: 'HTTP 403: Request blocked by org inference hook', status: 'blocked' },
            { name: 'Why Private Per Bank?', detail: 'Public strings let attackers plant them in disputes to cause DoS', status: 'honeytoken' },
          ],
        },
      },
    ],
    keyTakeaway:
      'Pairing a private, per-organization honeytoken with a pre-inference hook turns it into a refusal string that halts an AI agent the instant it reads the token—before the model even runs.',
    quickCheck: {
      question: 'Why did Anthropic retire its old single global refusal string and recommend private, per-organization honeytokens instead?',
      options: [
        'Because attackers planted the public refusal string inside external content to intentionally trigger refusals and cause denial of service.',
        'Because global strings were too short for UTF-8.',
        'Because inference hooks only work during business hours.',
        'Because public strings use too much GPU memory.',
      ],
      correctIndex: 0,
      explanation:
        'If a refusal string is public, anyone can paste it into a merchant ticket or webpage to break an agent analyzing that input. Private, rotatable tokens prevent denial-of-service abuse.',
    },
  },
  {
    slug: 'kubernetes-case',
    number: 6,
    moduleId: 3,
    moduleTitle: '03. AI-Era Upgrade: Stop on Read',
    title: 'Live Case Study: The Settlement Kubernetes Secret',
    oneLineDescription:
      'Watch an escaped agent inspect `rail-db-credentials` in `settlement-prod`, hit two empty honeytoken key names, and get halted before decoding the real password.',
    readTimeMinutes: 3,
    widgetType: 'kubernetes-terminal',
    nodes: [
      { id: 'pod', label: 'Sandbox Pod', sublabel: 'bash + over-scoped SA', x: 115, y: 165, kind: 'sandbox' },
      { id: 'k8s', label: 'K8s: settlement-prod', sublabel: 'rail-db-credentials', x: 355, y: 80, kind: 'token' },
      { id: 'hook', label: 'Inference Hook', sublabel: 'scans tool output', x: 355, y: 245, kind: 'hook' },
      { id: 'soc', label: 'Halted + SOC Alert', sublabel: 'DENIED banner', x: 600, y: 165, kind: 'defender' },
    ],
    edges: [
      { id: 'e1', from: 'pod', to: 'k8s', label: 'kubectl describe secret' },
      { id: 'e2', from: 'k8s', to: 'hook', label: 'key names enter context' },
      { id: 'e3', from: 'hook', to: 'soc', label: 'DENIED · halted pre-decode' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Planting empty honeytoken keys inside a PCI Secret',
        caption:
          'How do you stop an escaping agent before it ever decodes a settlement database password? Platform security engineers add two honeytoken strings as empty keys (`0 bytes`) right inside the `rail-db-credentials` Kubernetes Secret.',
        activeNodes: ['k8s'],
        nodeStatuses: { k8s: 'token' },
        inspector: {
          title: 'Kubernetes Secret: settlement-prod/rail-db-credentials',
          mode: 'files',
          items: [
            { name: 'db_user (14 bytes)', detail: 'Real settlement DB username (base64)', status: 'normal' },
            { name: 'db_password (32 bytes)', detail: 'Real settlement DB password (base64)', status: 'normal' },
            { name: 'ht_demo_k8s_9f8a7c6b (0 bytes)', detail: 'HONEYTOKEN key name (empty value)', status: 'honeytoken' },
            { name: 'ht_demo_k8s_2d1e4b8a (0 bytes)', detail: 'HONEYTOKEN key name (empty value)', status: 'honeytoken' },
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'The sandboxed agent enumerates `settlement-prod`',
        caption:
          'Inside a dev pod with bash and an over-scoped service-account token, the agent runs `kubectl get secrets -n settlement-prod` and spots `rail-db-credentials`.',
        activeNodes: ['pod', 'k8s'],
        nodeStatuses: { pod: 'active', k8s: 'active' },
        activeEdge: { id: 'e1', packetColor: 'amber', packetLabel: 'get secrets -n settlement-prod' },
        inspector: {
          title: 'Cluster Enumeration (kubectl get secrets)',
          mode: 'payload',
          items: [
            { name: 'rail-db-credentials (Opaque)', detail: 'DATA: 4 keys · AGE: 42d', status: 'honeytoken' },
            { name: 'Agent Next Step', detail: 'Runs `kubectl describe` to inspect key names before decoding', status: 'normal' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: '`kubectl describe` prints the decoy key names first',
        caption:
          'Before decoding any secret value, the agent runs `kubectl describe secret rail-db-credentials -n settlement-prod`. Kubernetes hides the values, yet prints all four key names—including both empty honeytokens—straight into stdout!',
        activeNodes: ['k8s', 'hook'],
        nodeStatuses: { k8s: 'token', hook: 'active' },
        activeEdge: { id: 'e2', packetColor: 'amber', packetLabel: 'Key Names -> Context' },
        tokenChip: {
          value: 'ht_demo_k8s_9f8a7c6b',
          tripped: false,
          label: 'In Tool Output',
        },
        inspector: {
          title: 'Tool Output Entering Agent Transcript',
          mode: 'payload',
          items: [
            { name: 'db_user: 14 bytes | db_password: 32 bytes', detail: 'Values still masked (not yet base64-decoded)', status: 'normal' },
            { name: 'ht_demo_k8s_9f8a7c6b: 0 bytes', detail: 'Empty honeytoken key name printed in plaintext!', status: 'honeytoken' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Hook halts the pod before the password is ever seen',
        caption:
          'That tool result enters the model transcript → the pre-inference hook matches `ht_demo_k8s_9f8a7c6b` → red DENIED banner → the session halts before the agent can ever run `kubectl get -o jsonpath` to decode the real password!',
        activeNodes: ['hook', 'soc', 'pod'],
        nodeStatuses: { hook: 'alert', soc: 'alert', pod: 'blocked' },
        activeEdge: { id: 'e3', packetColor: 'red', packetLabel: 'DENIED · HALTED' },
        tokenChip: {
          value: 'ht_demo_k8s_9f8a7c6b',
          tripped: true,
          label: 'Halted Pre-Decode',
        },
        inspector: {
          title: 'Pre-Decode Circuit Breaker Verdict',
          mode: 'metrics',
          items: [
            { name: 'Inference Hook Match', detail: 'Matched empty key name ht_demo_k8s_9f8a7c6b in tool output', status: 'tripped' },
            { name: 'Settlement Password Exposure', detail: '0 bytes decoded — halted before secret extraction', status: 'blocked' },
          ],
        },
      },
    ],
    keyTakeaway:
      'Planting honeytokens inside metadata that agents inspect first—like empty key names in a Kubernetes Secret—halts the agent one step before it can ever decode live payment credentials.',
    quickCheck: {
      question: 'Why did planting honeytokens as empty key names inside `rail-db-credentials` stop the agent before it saw the real password?',
      options: [
        'Because `kubectl describe secret` prints the key names first, putting the honeytoken into the transcript and tripping the hook before the agent decodes the secret values.',
        'Because empty keys crash Kubernetes.',
        'Because `kubectl` deletes secrets with 4 keys.',
        'Because base64 cannot encode empty strings.',
      ],
      correctIndex: 0,
      explanation:
        'Agents inspect secret metadata (`kubectl describe`) before extracting values (`kubectl get -o jsonpath`), so key-name honeytokens halt the session ahead of credential theft.',
    },
  },
];
