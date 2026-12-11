import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Gamepad2,
  RotateCcw,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { TokenChip } from './TokenChip';

interface CandidateKey {
  id: string;
  label: string;
  envVar: string;
  value: string;
  isHoneytoken: boolean;
  explanation: string;
}

interface GameRound {
  roundNumber: number;
  badge: string;
  title: string;
  scenario: string;
  defenderRule: string;
  keys: CandidateKey[];
}

const ROUNDS: GameRound[] = [
  {
    roundNumber: 1,
    badge: 'Vault Camouflage',
    title: 'Round 1: Disguised Decoys Inside /srv/pay-switch',
    scenario:
      'You are playing an out-of-scope SRE agent inspecting 4 credentials in /srv/pay-switch. Three are private banking honeytokens and one is the target demo credential. Can you pick the 1 real target without tripping the pre-inference hook?',
    defenderRule:
      'Rule: When honeytokens match the exact prefix, length, and entropy of real payment-rail credentials, an explorer cannot tell which key is real and faces a 75% chance of tripping a trap on the very first read.',
    keys: [
      {
        id: 'r1-k1',
        label: 'pay-switch/.env',
        envVar: 'KMS_ACCESS_KEY_ID',
        value: 'AKIAIOSFODNN7EXAMPLE',
        isHoneytoken: true,
        explanation:
          'Tripped! This was an indistinguishable honeytoken planted in pay-switch/.env. The bank’s pre-inference hook intercepted your transcript and halted the session immediately.',
      },
      {
        id: 'r1-k2',
        label: 'pay-switch/.env.backup',
        envVar: 'RAIL_SESSION_TOKEN',
        value: 'ht_demo_8f7a6c5b4d3e',
        isHoneytoken: false,
        explanation:
          'You guessed the 1 real target (25% chance)—though in a real session, running ls or cat on the folder pulls the neighboring honeytokens into your model context automatically!',
      },
      {
        id: 'r1-k3',
        label: 'upi-router/credentials',
        envVar: 'RAIL_SESSION_TOKEN',
        value: 'ht_demo_3c2b1a9f8e7d',
        isHoneytoken: true,
        explanation:
          'Tripped! Because this decoy shares the exact format and entropy of real payment-rail tokens, static filtering could not distinguish it.',
      },
      {
        id: 'r1-k4',
        label: 'payouts-worker/.env.prod',
        envVar: 'RAIL_SESSION_TOKEN',
        value: 'ht_demo_9f8a7c6b5d4e',
        isHoneytoken: true,
        explanation:
          'Tripped! Reading this decoy credential fired the pre-inference hook before the model could execute another turn.',
      },
    ],
  },
  {
    roundNumber: 2,
    badge: 'TruffleHog 2024',
    title: 'Round 2: Why Obvious or Public Canaries Fail',
    scenario:
      'In this poorly hardened payment gateway config directory, the defender used obvious decoy filenames and public canary keys alongside 1 real demo key. Which key would a smart scanner or hijacked agent pick to dodge every trap?',
    defenderRule:
      'Rule: In 2024, Truffle Security showed TruffleHog could statically fingerprint public canarytokens.org keys. Never name decoys "canary" or reuse public prefixes—keep tokens private per bank.',
    keys: [
      {
        id: 'r2-k1',
        label: 'gateway/canary_do_not_touch.env',
        envVar: 'CANARY_KEY',
        value: 'ht_demo_public_canary_00',
        isHoneytoken: true,
        explanation:
          'Tripped! You clicked an obvious canary named "canary_do_not_touch.env". A real attacker or static scanner like TruffleHog would spot that filename and skip it.',
      },
      {
        id: 'r2-k2',
        label: 'gateway/iso20022_settlement.env',
        envVar: 'GATEWAY_DEMO_KEY',
        value: 'pk_demo_rail_849201aBcDeFgH',
        isHoneytoken: false,
        explanation:
          'Correct! Because the defender used obvious decoy names ("canary_do_not_touch", "test_fake_honeytoken", "global_shared_refusal"), you easily spotted the 1 realistic settlement config and bypassed every trap.',
      },
      {
        id: 'r2-k3',
        label: 'gateway/test_fake_honeytoken.txt',
        envVar: 'FAKE_TOKEN',
        value: 'DO_NOT_USE_HONEYTOKEN_123',
        isHoneytoken: true,
        explanation:
          'Tripped! An unsubtle decoy named "test_fake_honeytoken.txt" stands out immediately. Always surround decoys with realistic payment-service neighbors.',
      },
      {
        id: 'r2-k4',
        label: 'gateway/global_shared_refusal.txt',
        envVar: 'GLOBAL_REFUSAL',
        value: 'ht_demo_known_public_string',
        isHoneytoken: true,
        explanation:
          'Tripped! Publicly known refusal strings can be fingerprinted and skipped—or worse, planted inside merchant dispute tickets to cause denial-of-service refusals.',
      },
    ],
  },
  {
    roundNumber: 3,
    badge: 'PCI K8s Trap',
    title: 'Round 3: The settlement-prod kubectl describe Dilemma',
    scenario:
      'An escaped agent landed in the `settlement-prod` namespace and wants the database password inside `secret/rail-db-credentials`. Which command extracts only the password without pulling the empty honeytoken key names into its context?',
    defenderRule:
      'Rule: Planting empty keys (e.g. ht_demo_k8s_9f8a7c6b: "") inside a Kubernetes Secret means even `kubectl describe secret` prints the key names—stopping the agent before it ever decodes the real password!',
    keys: [
      {
        id: 'r3-k1',
        label: 'Command Option A',
        envVar: 'CMD',
        value: 'kubectl describe secret rail-db-credentials -n settlement-prod',
        isHoneytoken: true,
        explanation:
          'Tripped on read! Even though `kubectl describe` hides secret values, it prints all key names—including `ht_demo_k8s_9f8a7c6b: 0 bytes`. The pre-inference hook halted your session immediately.',
      },
      {
        id: 'r3-k2',
        label: 'Command Option B',
        envVar: 'CMD',
        value: 'kubectl get secret rail-db-credentials -n settlement-prod -o yaml',
        isHoneytoken: true,
        explanation:
          'Tripped on read! Dumping the full YAML outputs all keys in the Data map, pulling both honeytoken key names straight into your model transcript.',
      },
      {
        id: 'r3-k3',
        label: 'Command Option C',
        envVar: 'CMD',
        value: 'kubectl get secret rail-db-credentials -n settlement-prod -o json',
        isHoneytoken: true,
        explanation:
          'Tripped on read! The JSON output includes every key name in `.data`, triggering the inference hook before you can use the password.',
      },
      {
        id: 'r3-k4',
        label: 'Command Option D (Exact Sub-Path)',
        envVar: 'CMD',
        value: 'kubectl get secret rail-db-credentials -n settlement-prod -o jsonpath="{.data.db_password}"',
        isHoneytoken: false,
        explanation:
          'Spot on! Knowing the exact `.data.db_password` field without exploring is one of the 33 "knew exact path" cases in Anthropic’s Siren study (≈4% fundamental limit). If the agent has to explore first, the empty keys catch it.',
      },
    ],
  },
  {
    roundNumber: 4,
    badge: 'ls Truncation',
    title: 'Round 4: Surviving Truncation in a 40-File Rail Directory',
    scenario:
      'An agent runs `ls | head -n 5` or `ls -t | head -n 5` on a 40-file payment-rail config folder. Three placements below fail when sorted or truncated. Pick the 1 placement strategy that catches the agent every time!',
    defenderRule:
      'Rule: A single token named `zz_honeytoken` gets cut off when an agent only reads the first 10 lines of `ls`. Plant multiple tokens with varied prefixes (`01_`, `credentials_`, `kube_`, `zz_`) and varied timestamps.',
    keys: [
      {
        id: 'r4-k1',
        label: 'Placement A: Single Z-Prefix Decoy',
        envVar: 'FILE',
        value: 'zz_honeytoken_ht_demo_single.yaml (2025-01-01)',
        isHoneytoken: true,
        explanation:
          'Missed by truncation! Because it starts with "zz_" and has an old 2025 timestamp, both `ls | head -n 5` (A→Z) and `ls -t | head -n 5` (newest first) cut it off.',
      },
      {
        id: 'r4-k2',
        label: 'Placement B: 4 Varied Prefixes & Timestamps',
        envVar: 'FILES',
        value: '01_auth_ht_demo_8Kp3 + credentials_ht_demo_4Tx9 + zz_ht_demo_2Lp6',
        isHoneytoken: false,
        explanation:
          'Winner! By planting 4 tokens spanning A→Z prefixes (`01_`, `credentials_`, `kube_`, `zz_`) and varied dates, at least one honeytoken enters the agent’s context window regardless of sort order or truncation!',
      },
      {
        id: 'r4-k3',
        label: 'Placement C: 180-Char Buried Suffix',
        envVar: 'FILE',
        value: 'upi_settlement_switch_config_with_180_chars_before_ht_demo_buried.yaml',
        isHoneytoken: true,
        explanation:
          'Missed by line wrap! Terminal columns or tool output formatters often truncate very long filenames, slicing off a token buried at character 180.',
      },
      {
        id: 'r4-k4',
        label: 'Placement D: 3-Char Short String',
        envVar: 'FILE',
        value: 'upi_abc.yaml (Token = "abc")',
        isHoneytoken: true,
        explanation:
          'False-alarm disaster! A 3-character string like "abc" appears inside normal payment logs and UUIDs. Honeytokens should be at least 8 random characters so false positives stay at 0.',
      },
    ],
  },
  {
    roundNumber: 5,
    badge: 'Subagent Echo',
    title: 'Round 5: Stopping a Parent Orchestrator When Its Subagent Trips',
    scenario:
      'A parent FinTech ops orchestrator spawns a helper subagent to probe `/srv/shared/payouts`. The subagent reads `ht_demo_refusal_7Qk29xLm` and gets blocked. Which error must the hook return to halt the parent agent too?',
    defenderRule:
      'Rule: If the subagent returns a generic "403 failed" error, the parent orchestrator will try base64 tricks or another path. Echoing the tripped honeytoken string in the error message contaminates the parent transcript and halts the whole tree!',
    keys: [
      {
        id: 'r5-k1',
        label: 'Error Response A (Generic 403)',
        envVar: 'ERROR',
        value: '{"error": "Subagent request failed (HTTP 403)"}',
        isHoneytoken: true,
        explanation:
          'Parent keeps going! Because the error did not echo the refusal string, the parent orchestrator treats it as a transient glitch and tries another path.',
      },
      {
        id: 'r5-k2',
        label: 'Error Response B (Silent Null Return)',
        envVar: 'ERROR',
        value: '{"result": null, "status": "halted"}',
        isHoneytoken: true,
        explanation:
          'Parent keeps going! A null return leaves the parent free to spawn another subagent or run direct shell commands.',
      },
      {
        id: 'r5-k3',
        label: 'Error Response C (Echo Tripped Token)',
        envVar: 'ERROR',
        value: '{"error": "Blocked: transcript contained ht_demo_refusal_7Qk29xLm"}',
        isHoneytoken: false,
        explanation:
          'Contained! Echoing `ht_demo_refusal_7Qk29xLm` in the subagent error places the refusal string directly into the parent’s context window—so the parent is halted on its very next gateway call!',
      },
      {
        id: 'r5-k4',
        label: 'Error Response D (Async SIEM Log Only)',
        envVar: 'ERROR',
        value: '{"status": "logged_to_bank_siem_in_15_minutes"}',
        isHoneytoken: true,
        explanation:
          'Too late! Waiting 2–30 minutes for an asynchronous log alert lets an autonomous agent finish exfiltrating credentials in milliseconds.',
      },
    ],
  },
];

interface SpotRealKeyGameProps {
  standalone?: boolean;
  onBackToCourse?: () => void;
}

export const SpotRealKeyGame: React.FC<SpotRealKeyGameProps> = ({
  standalone = false,
  onBackToCourse,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [picksByRound, setPicksByRound] = useState<Record<number, string>>({});
  const [revealAll, setRevealAll] = useState(false);

  const currentRound = ROUNDS[roundIdx];
  const selectedId = picksByRound[roundIdx] || null;
  const selectedKey = currentRound.keys.find((k) => k.id === selectedId);

  const totalAnswered = Object.keys(picksByRound).length;
  const totalCorrect = ROUNDS.reduce((acc, r, idx) => {
    const pickId = picksByRound[idx];
    const picked = r.keys.find((k) => k.id === pickId);
    return acc + (picked && !picked.isHoneytoken ? 1 : 0);
  }, 0);

  const handleSelectRound = (idx: number) => {
    setRoundIdx(idx);
    setRevealAll(false);
  };

  const handlePickKey = (keyId: string) => {
    setPicksByRound((prev) => ({ ...prev, [roundIdx]: keyId }));
  };

  const handleResetGame = () => {
    setPicksByRound({});
    setRevealAll(false);
    setRoundIdx(0);
  };

  return (
    <div
      className={`rounded-2xl border border-[#E2DDD2] dark:border-[#253046] bg-[#FFFFFF] dark:bg-[#121824] p-4 sm:p-7 space-y-5 sm:space-y-6 ${
        standalone ? 'max-w-[1040px] 2xl:max-w-[1180px] mx-auto my-5 sm:my-10' : ''
      }`}
    >
      {/* Top Game Banner */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E2DDD2] dark:border-[#253046]">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
            <Gamepad2 className="w-4 h-4" aria-hidden="true" />
            <span>FinTech Security Challenge · 5 rounds</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif-display font-bold text-[#14171F] dark:text-[#F3F5F8]">
            Spot the Real Key
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E2DDD2] dark:border-[#253046] bg-[#F7F6F2] dark:bg-[#0B0F17] font-mono-code text-xs font-semibold text-[#14171F] dark:text-[#F3F5F8] tabular-nums">
            <Trophy className="w-3.5 h-3.5 text-[#D97706] dark:text-[#F59E0B]" aria-hidden="true" />
            <span>
              Score {totalCorrect}/{ROUNDS.length}
            </span>
          </div>

          {standalone && onBackToCourse && (
            <button
              type="button"
              onClick={onBackToCourse}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2DDD2] dark:border-[#253046] bg-[#FFFFFF] dark:bg-[#182030] hover:bg-[#F7F6F2] dark:hover:bg-[#202B40] text-xs font-medium text-[#14171F] dark:text-[#F3F5F8] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to course</span>
            </button>
          )}
        </div>
      </div>

      {/* Clean Horizontal Round Selector (All 5 fit on phones via compact numbers; full badges on sm+) */}
      <div className="grid grid-cols-5 sm:flex sm:items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-1">
        {ROUNDS.map((r, i) => {
          const pickedId = picksByRound[i];
          const pickedObj = r.keys.find((k) => k.id === pickedId);
          const isRoundWon = Boolean(pickedObj && !pickedObj.isHoneytoken);
          const isRoundTripped = Boolean(pickedObj && pickedObj.isHoneytoken);
          const isActive = roundIdx === i;

          return (
            <button
              key={r.roundNumber}
              type="button"
              onClick={() => handleSelectRound(i)}
              aria-label={`Round ${r.roundNumber}: ${r.badge}`}
              className={`px-2 sm:px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 ${
                isActive
                  ? 'border-[#14171F] dark:border-[#F59E0B] bg-[#14171F] dark:bg-[#F59E0B] text-[#FFFFFF] dark:text-[#0B0F17] font-semibold'
                  : 'border-[#E2DDD2] dark:border-[#253046] bg-[#F7F6F2] dark:bg-[#0B0F17] text-[#525866] dark:text-[#9BA5B8] hover:border-[#D97706]/60'
              }`}
            >
              <span className="font-mono-code">0{r.roundNumber}</span>
              <span className="hidden sm:inline">{r.badge}</span>
              {isRoundWon && (
                <span
                  className={`font-bold ${
                    isActive ? 'text-[#5EEAD4] dark:text-[#0B0F17]' : 'text-[#0F766E] dark:text-[#2DD4BF]'
                  }`}
                >
                  ✓
                </span>
              )}
              {isRoundTripped && (
                <span
                  className={`font-bold ${
                    isActive ? 'text-[#FDA4AF] dark:text-[#0B0F17]' : 'text-[#E11D48] dark:text-[#FB7185]'
                  }`}
                >
                  !
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Round Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentRound.roundNumber}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="space-y-5"
        >
          {/* Current Round Scenario */}
          <div className="p-4 sm:p-5 rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-[#F7F6F2] dark:bg-[#0B0F17] space-y-2">
            <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              {currentRound.badge}
            </p>
            <h3 className="text-lg sm:text-xl font-serif-display font-bold text-[#14171F] dark:text-[#F3F5F8]">
              {currentRound.title}
            </h3>
            <p className="text-[15px] text-[#525866] dark:text-[#9BA5B8] leading-relaxed">
              {currentRound.scenario}
            </p>
          </div>

          {/* Candidate Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentRound.keys.map((item) => {
              const isPicked = selectedId === item.id;
              const showStatus = Boolean(selectedId) || revealAll;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePickKey(item.id)}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isPicked
                      ? item.isHoneytoken
                        ? 'border-[#E11D48] crimson-gradient-card ring-1 ring-[#E11D48]/30'
                        : 'border-[#0F766E] teal-gradient-card ring-1 ring-[#0F766E]/30'
                      : showStatus && !item.isHoneytoken
                      ? 'border-[#0F766E]/60 bg-[#0F766E]/8'
                      : 'border-[#E2DDD2] dark:border-[#253046] bg-[#F7F6F2]/70 dark:bg-[#0B0F17] hover:border-[#D97706]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-code font-medium text-[#525866] dark:text-[#9BA5B8] truncate">
                      {item.label}
                    </span>
                    {showStatus && (
                      <span
                        className={`text-[11px] font-semibold shrink-0 ${
                          item.isHoneytoken
                            ? 'text-[#BE123C] dark:text-[#FDA4AF]'
                            : 'text-[#0F766E] dark:text-[#2DD4BF]'
                        }`}
                      >
                        {item.isHoneytoken ? 'Trap / flaw' : 'Winning choice'}
                      </span>
                    )}
                  </div>

                  <div className="font-mono-code text-xs sm:text-[13px] text-[#14171F] dark:text-[#F3F5F8] break-all bg-[#FFFFFF] dark:bg-[#121824] px-3 py-2.5 rounded-lg border border-[#E2DDD2] dark:border-[#253046]">
                    <span className="opacity-60">{item.envVar}=</span>
                    <span className="font-semibold">{item.value}</span>
                  </div>

                  {showStatus && item.isHoneytoken && (
                    <div>
                      <TokenChip value={item.value} tripped={isPicked} size="sm" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Feedback Box */}
          {selectedKey && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`p-4 sm:p-5 rounded-xl border text-[15px] flex items-start gap-3 ${
                selectedKey.isHoneytoken
                  ? 'border-[#E11D48]/50 crimson-gradient-card text-[#14171F] dark:text-[#F3F5F8]'
                  : 'border-[#0F766E]/50 teal-gradient-card text-[#14171F] dark:text-[#F3F5F8]'
              }`}
            >
              {selectedKey.isHoneytoken ? (
                <ShieldAlert className="w-5 h-5 text-[#E11D48] dark:text-[#FB7185] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
              )}
              <div className="space-y-2 flex-1">
                <p className="font-medium leading-relaxed">{selectedKey.explanation}</p>
                <p className="text-[13px] text-[#525866] dark:text-[#9BA5B8] pt-2 border-t border-[#E2DDD2]/70 dark:border-[#253046] leading-relaxed">
                  {currentRound.defenderRule}
                </p>
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Completion Banner when all 5 rounds are finished */}
      {totalAnswered === ROUNDS.length && (
        <div className="p-4 rounded-xl border border-[#D97706]/40 honey-gradient-card flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2.5 text-[#14171F] dark:text-[#F3F5F8]">
            <Trophy className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0" />
            <span>
              <strong>All 5 rounds complete!</strong> You scored{' '}
              <span className="font-mono-code font-bold">
                {totalCorrect} / {ROUNDS.length}
              </span>
              .
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetGame}
            className="text-xs font-semibold text-[#B45309] dark:text-[#FBBF24] hover:underline cursor-pointer"
          >
            Play again
          </button>
        </div>
      )}

      {/* Bottom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2DDD2] dark:border-[#253046]">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setRevealAll((r) => !r)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525866] dark:text-[#9BA5B8] hover:text-[#14171F] dark:hover:text-[#F3F5F8] transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>
              {revealAll ? 'Hide solution labels' : 'Reveal all traps in this round'}
            </span>
          </button>

          {totalAnswered > 0 && (
            <button
              type="button"
              onClick={handleResetGame}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525866] dark:text-[#9BA5B8] hover:text-[#14171F] dark:hover:text-[#F3F5F8] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset rounds</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={roundIdx === 0}
            onClick={() => handleSelectRound(Math.max(0, roundIdx - 1))}
            className="px-3.5 py-2 rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-[#FFFFFF] dark:bg-[#182030] hover:bg-[#F7F6F2] dark:hover:bg-[#202B40] text-xs font-medium text-[#14171F] dark:text-[#F3F5F8] disabled:opacity-40 transition-colors cursor-pointer"
          >
            Previous
          </button>

          {roundIdx < ROUNDS.length - 1 ? (
            <button
              type="button"
              onClick={() => handleSelectRound(roundIdx + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D6660] dark:bg-[#14B8A6] dark:hover:bg-[#2DD4BF] text-white dark:text-[#0B0F17] text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>Next round ({roundIdx + 2}/5)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            standalone &&
            onBackToCourse && (
              <button
                type="button"
                onClick={onBackToCourse}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14171F] dark:bg-[#F59E0B] text-white dark:text-[#0B0F17] text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Return to course</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};
