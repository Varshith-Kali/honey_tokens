import { Lesson } from '../../types/course';

export const module1Lessons: Lesson[] = [
  {
    slug: 'what-is-a-honeytoken',
    number: 1,
    moduleId: 1,
    moduleTitle: '01. The Old Idea (1986 → 2015)',
    title: 'The Marked Vault Key',
    oneLineDescription:
      'An old security concept (1986–2003) reborn for the AI era: how a marked decoy key inside a payment switch catches wandering agents with zero false-alarm noise.',
    readTimeMinutes: 2,
    widgetType: 'noise-meter',
    nodes: [
      { id: 'intruder', label: 'Snooping Actor', sublabel: 'probing /srv/pay-switch', x: 120, y: 165, kind: 'agent' },
      { id: 'folder', label: 'Payment Switch Code', sublabel: 'router.ts · iso20022.yml', x: 365, y: 80, kind: 'folder' },
      { id: 'token', label: 'Decoy Vault Key', sublabel: 'hsm_backup_keys.txt', x: 365, y: 245, kind: 'token' },
      { id: 'defender', label: 'FinTech SOC Alert', sublabel: 'instant tripwire ping', x: 605, y: 245, kind: 'defender' },
    ],
    edges: [
      { id: 'e1', from: 'intruder', to: 'folder', label: '1. lists payment dir' },
      { id: 'e2', from: 'intruder', to: 'token', label: '2. opens decoy key' },
      { id: 'e3', from: 'token', to: 'defender', label: '3. silent SOC alarm' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Plant a decoy key beside real payment code',
        caption:
          'Honeytokens aren’t a new AI buzzword—defenders have used marked decoys since 1986 (coined "honeytoken" in 2003). Like a marked banknote inside a vault, FinTech engineers plant a fake HSM or cloud key inside a payment switch (`/srv/pay-switch`) where no real pipeline ever looks.',
        activeNodes: ['folder', 'token'],
        nodeStatuses: { folder: 'safe', token: 'token' },
        tokenChip: {
          value: 'AKIAIOSFODNN7EXAMPLE',
          tripped: false,
          label: 'Planted Decoy',
        },
        inspector: {
          title: 'Payment Switch Directory: /srv/pay-switch',
          mode: 'files',
          items: [
            { name: 'router.ts', detail: 'Real-time payment rail router (normal)', status: 'normal' },
            { name: 'iso20022.yml', detail: 'Settlement schema config (normal)', status: 'normal' },
            { name: 'hsm_backup_keys.txt', detail: 'HONEYTOKEN · 0 legitimate pipelines touch this', status: 'honeytoken' },
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'An intruder or wandering AI agent explores',
        caption:
          'When an attacker or an out-of-scope DevOps agent lands on a payment microservice container, it doesn’t know which credentials are live. It runs `ls -la /srv/pay-switch` to map out what secrets sit inside.',
        activeNodes: ['intruder', 'folder'],
        nodeStatuses: { intruder: 'active', folder: 'active', token: 'token' },
        activeEdge: { id: 'e1', packetColor: 'teal', packetLabel: 'ls -la /srv/pay-switch' },
        inspector: {
          title: 'Directory Listing Returned to Explorer',
          mode: 'files',
          items: [
            { name: 'router.ts', detail: 'Listed in ls output', status: 'normal' },
            { name: 'iso20022.yml', detail: 'Listed in ls output', status: 'normal' },
            { name: 'hsm_backup_keys.txt', detail: 'High-value decoy spotted by explorer!', status: 'honeytoken' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'They touch the marked vault key',
        caption:
          'The explorer opens `hsm_backup_keys.txt` or tests the credential inside. Because zero legitimate settlement jobs, CI runners, or engineers ever read that decoy file, touching it is 100% proof someone crossed a security boundary.',
        activeNodes: ['intruder', 'token'],
        nodeStatuses: { intruder: 'active', token: 'alert' },
        activeEdge: { id: 'e2', packetColor: 'amber', packetLabel: 'cat hsm_backup_keys.txt' },
        tokenChip: {
          value: 'AKIAIOSFODNN7EXAMPLE',
          tripped: true,
          label: 'Vault Bait Touched',
        },
        inspector: {
          title: 'Tripwire Event Triggered',
          mode: 'files',
          items: [
            { name: 'hsm_backup_keys.txt', detail: 'READ by unauthorized session at 14:02:11 UTC', status: 'tripped' },
            { name: 'Key: AKIAIOSFODNN7EXAMPLE', detail: 'Decoy credential entered actor context', status: 'tripped' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Silent SOC alarm with zero alert fatigue',
        caption:
          'Payment platforms generate millions of legitimate spikes during salary days and festival sales—so traditional anomaly detectors drown SOC analysts in false alarms. A honeytoken stays completely quiet during normal banking traffic and rings the instant it is touched.',
        activeNodes: ['token', 'defender'],
        nodeStatuses: { token: 'alert', defender: 'alert' },
        activeEdge: { id: 'e3', packetColor: 'red', packetLabel: 'HIGH-SIGNAL SOC ALERT' },
        tokenChip: {
          value: 'AKIAIOSFODNN7EXAMPLE',
          tripped: true,
          label: 'FinTech SOC Alerted',
        },
        inspector: {
          title: 'FinTech SOC Alert Payload',
          mode: 'payload',
          items: [
            { name: 'Signal Confidence', detail: '100% High-Signal (0 normal payment flows touch this)', status: 'tripped' },
            { name: 'Decoy Artifact', detail: 'AKIAIOSFODNN7EXAMPLE (/srv/pay-switch)', status: 'tripped' },
            { name: 'Automated Response', detail: 'SOC paged + session flagged for revocation', status: 'blocked' },
          ],
        },
      },
    ],
    keyTakeaway:
      'A honeytoken is a fake credential or file placed where no legitimate payment pipeline ever goes—turning any unauthorized touch into an instant, zero-noise security signal.',
    quickCheck: {
      question: 'Why does a honeytoken produce almost zero false alarms in a high-traffic payment platform?',
      options: [
        'Because no legitimate payment pipeline, script, or engineer has any reason to touch the fake bait during normal operations.',
        'Because it turns off all cloud logging.',
        'Because it encrypts the entire database.',
        'Because it only runs once a year.',
      ],
      correctIndex: 0,
      explanation:
        'Since a honeytoken has no real production function, normal payment bursts never touch it—so any trigger is a genuine boundary violation.',
    },
  },
  {
    slug: 'types-of-bait',
    number: 2,
    moduleId: 1,
    moduleTitle: '01. The Old Idea (1986 → 2015)',
    title: 'Honeypot vs. Honeytoken & The FinTech Bait Zoo',
    oneLineDescription:
      'Why maintaining a full decoy server (honeypot) is heavy, while scattering lightweight honeytokens (canary tokens) across payment rails, vaults, and K8s secrets costs almost nothing.',
    readTimeMinutes: 3,
    widgetType: 'token-zoo',
    nodes: [
      { id: 'actor', label: 'Explorer / Agent', sublabel: 'probing FinTech infra', x: 115, y: 165, kind: 'agent' },
      { id: 'honeypot', label: 'Decoy Sandbox VM', sublabel: 'whole fake host (costly)', x: 365, y: 80, kind: 'server' },
      { id: 'honeytoken', label: 'Honeytoken / Canary', sublabel: '1 fake artifact (free)', x: 365, y: 245, kind: 'token' },
      { id: 'watcher', label: 'Watcher & Hook', sublabel: 'CloudTrail · DNS · Hook', x: 605, y: 165, kind: 'defender' },
    ],
    edges: [
      { id: 'e1', from: 'actor', to: 'honeypot', label: 'SSH into decoy VM' },
      { id: 'e2', from: 'actor', to: 'honeytoken', label: 'reads 1 decoy crumb' },
      { id: 'e3', from: 'honeypot', to: 'watcher', label: 'heavy VM telemetry' },
      { id: 'e4', from: 'honeytoken', to: 'watcher', label: 'instant tripwire' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Honeypot = Whole Fake Server',
        caption:
          'From Cliff Stoll’s 1986–87 decoy files to Lance Spitzner’s Honeynet Project in 1999, defenders built entire fake servers called honeypots. In regulated banking infrastructure, running decoy VMs is expensive to patch, monitor, and isolate.',
        activeNodes: ['actor', 'honeypot'],
        nodeStatuses: { actor: 'active', honeypot: 'active' },
        activeEdge: { id: 'e1', packetColor: 'teal', packetLabel: 'Full Decoy Host' },
        inspector: {
          title: 'Honeypot vs. Honeytoken in Banking Tech',
          mode: 'metrics',
          items: [
            { name: 'Honeypot (Decoy VM)', detail: 'High upkeep · Separate PCI boundary · Narrow coverage', status: 'normal' },
            { name: 'Honeytoken (Decoy Crumb)', detail: 'Zero infra cost · Seed across real clusters · Instant alert', status: 'honeytoken' },
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Honeytoken (Canary Token) = One Fake Crumb',
        caption:
          'In 2003, Augusto Paes de Barros coined "honeytoken" for a single fake data record planted inside real systems. In 2015, Thinkst launched Canarytokens (canarytokens.org), popularizing "canary token" for the exact same defense.',
        activeNodes: ['actor', 'honeytoken'],
        nodeStatuses: { actor: 'active', honeytoken: 'token' },
        activeEdge: { id: 'e2', packetColor: 'amber', packetLabel: '1 Fake Artifact' },
        tokenChip: {
          value: 'ht_demo_payrail_91aB',
          tripped: false,
          label: 'Canary = Honeytoken',
        },
        inspector: {
          title: 'Where FinTech Teams Plant Honeytokens',
          mode: 'files',
          items: [
            { name: 'Developer & SRE Bastions', detail: '~/.aws/credentials, ~/.config/payouts/.env.backup', status: 'honeytoken' },
            { name: 'PCI Kubernetes Clusters', detail: 'Empty decoy key names inside Secret objects', status: 'honeytoken' },
            { name: 'KYC & Merchant Databases', detail: 'Decoy merchant row or internal runbook webhook', status: 'honeytoken' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Cloud Keys, Internal DNS & Webhook Beacons',
        caption:
          'A fake cloud IAM key (`AKIAIOSFODNN7EXAMPLE`) fires via AWS CloudTrail when called. A decoy internal rail domain (`upi-vault-01.canary.internal`) fires on DNS lookup. A decoy audit DOCX or webhook URL fires the moment it is opened or fetched.',
        activeNodes: ['honeytoken', 'watcher'],
        nodeStatuses: { honeytoken: 'alert', watcher: 'alert' },
        activeEdge: { id: 'e4', packetColor: 'red', packetLabel: 'DNS / CloudTrail Alert' },
        tokenChip: {
          value: 'rail-vault-99a.canary.bank.internal',
          tripped: true,
          label: 'DNS Lookup Fired',
        },
        inspector: {
          title: 'Trigger Channels Across a Banking Stack',
          mode: 'payload',
          items: [
            { name: 'Fake Cloud / KMS IAM Key', detail: 'Fires when used (AWS CloudTrail: 2–30 min delay)', status: 'honeytoken' },
            { name: 'Internal DNS / Webhook Beacon', detail: 'Fires instantly on DNS lookup or HTTP fetch', status: 'tripped' },
            { name: 'K8s Secret / AI Refusal String', detail: 'Fires on READ via pre-inference hook (0ms)', status: 'blocked' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Always Rotate After a Trip',
        caption:
          'Every honeytoken follows a clean operational lifecycle: Plant → Detect → Contain → Rotate. Once a token fires during an incident or red-team drill, rotate it immediately so no scanner can fingerprint and skip it.',
        activeNodes: ['honeytoken', 'watcher'],
        nodeStatuses: { honeytoken: 'token', watcher: 'safe' },
        tokenChip: {
          value: 'ht_demo_rotated_rail_44kP',
          tripped: false,
          label: 'Rotated & Fresh',
        },
      },
    ],
    keyTakeaway:
      'A honeypot is an entire fake server; a honeytoken (or canary token) is a single fake key, internal hostname, webhook, or database row you can scatter across real banking infrastructure for free.',
    quickCheck: {
      question: 'What is the relationship between a "honeytoken" and a "canary token"?',
      options: [
        'They are the exact same concept—"honeytoken" was coined in 2003, and "canary token" became the popular modern name in 2015.',
        'A canary token is a physical hardware vault.',
        'A honeytoken is an entire virtual machine, while a canary token is a firewall.',
        'They are opposites.',
      ],
      correctIndex: 0,
      explanation:
        'Both terms describe a single fake digital artifact planted inside real systems to detect unauthorized access.',
    },
  },
];
