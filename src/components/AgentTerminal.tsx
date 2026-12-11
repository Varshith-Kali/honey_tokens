import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, RotateCcw, SkipForward, Terminal, ShieldAlert } from 'lucide-react';
import { TerminalScriptLine } from '../types/course';
import { TokenChip } from './TokenChip';

interface AgentTerminalProps {
  lines: TerminalScriptLine[];
  title?: string;
  autoPlay?: boolean;
  onTokenEncountered?: (tokenValue: string) => void;
  onBlocked?: () => void;
  onReset?: () => void;
  compact?: boolean;
}

export const AgentTerminal: React.FC<AgentTerminalProps> = ({
  lines,
  title = 'agent-sandbox-pod — bash',
  autoPlay = true,
  onTokenEncountered,
  onBlocked,
  onReset,
  compact = false,
}) => {
  const [visibleCount, setVisibleCount] = useState<number>(autoPlay ? 0 : lines.length);
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);

  useEffect(() => {
    setVisibleCount(autoPlay ? 0 : lines.length);
    setIsPlaying(autoPlay);
  }, [lines, autoPlay]);

  useEffect(() => {
    if (!isPlaying) return;
    if (visibleCount >= lines.length) {
      setIsPlaying(false);
      return;
    }

    const nextLine = lines[visibleCount];
    const delay = nextLine?.delayMs ?? 650;

    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => {
        const updated = prev + 1;
        const lineJustRevealed = lines[updated - 1];
        if (lineJustRevealed?.type === 'token' && onTokenEncountered) {
          onTokenEncountered(lineJustRevealed.tokenValue || lineJustRevealed.text);
        }
        if (
          (lineJustRevealed?.type === 'blocked' || lineJustRevealed?.type === 'alert') &&
          onBlocked
        ) {
          onBlocked();
        }
        return updated;
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isPlaying, visibleCount, lines, onTokenEncountered, onBlocked]);

  const handleStep = () => {
    setIsPlaying(false);
    if (visibleCount < lines.length) {
      const nextIdx = visibleCount;
      const lineJustRevealed = lines[nextIdx];
      setVisibleCount(nextIdx + 1);
      if (lineJustRevealed?.type === 'token' && onTokenEncountered) {
        onTokenEncountered(lineJustRevealed.tokenValue || lineJustRevealed.text);
      }
      if (
        (lineJustRevealed?.type === 'blocked' || lineJustRevealed?.type === 'alert') &&
        onBlocked
      ) {
        onBlocked();
      }
    }
  };

  const handleReplay = () => {
    if (onReset) onReset();
    setVisibleCount(0);
    setIsPlaying(true);
  };

  const visibleLines = lines.slice(0, visibleCount);
  const hasBlocked = visibleLines.some((l) => l.type === 'blocked' || l.type === 'alert');

  return (
    <div
      className={`rounded-xl overflow-hidden border transition-colors duration-200 bg-[#11151E] text-[#F2F0EB] ${
        hasBlocked
          ? 'border-[#E11D48]/80 shadow-[0_0_0_2px_rgba(225,29,72,0.16)]'
          : 'border-[#272D3B]'
      }`}
    >
      {/* Terminal Top Bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#161B26] border-b border-[#272D3B]">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" aria-hidden="true" />
          <span className="font-mono-code text-xs text-[#C7CCD6] truncate">{title}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            disabled={visibleCount >= lines.length}
            aria-label={isPlaying ? 'Pause terminal simulation' : 'Play terminal simulation'}
            title={isPlaying ? 'Pause' : 'Play'}
            className="inline-flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-md text-[11px] font-medium bg-[#1F2636] hover:bg-[#2A3347] text-[#F2F0EB] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 sm:w-3 sm:h-3" /> : <Play className="w-3.5 h-3.5 sm:w-3 sm:h-3" />}
            <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={handleStep}
            disabled={visibleCount >= lines.length}
            aria-label="Step one terminal line forward"
            title="Step"
            className="inline-flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-md text-[11px] font-medium bg-[#1F2636] hover:bg-[#2A3347] text-[#F2F0EB] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <SkipForward className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
            <span className="hidden sm:inline">Step</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay terminal simulation"
            title="Replay"
            className="inline-flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-md text-[11px] font-medium bg-[#1F2636] hover:bg-[#2A3347] text-[#F2F0EB] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
            <span className="hidden sm:inline">Replay</span>
          </button>
        </div>
      </div>

      {/* Terminal Body */}
      <div
        className={`p-4 font-mono-code text-xs sm:text-[13px] leading-relaxed space-y-2.5 ${
          compact ? 'min-h-[175px]' : 'min-h-[220px]'
        }`}
        aria-live="polite"
      >
        {visibleLines.length === 0 && (
          <div className="text-[#7E8799] italic">Waiting for agent session to start...</div>
        )}

        {visibleLines.map((line, index) => {
          if (line.type === 'cmd') {
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-start gap-2 text-[#F2F0EB]"
              >
                <span className="text-[#14B8A6] font-bold select-none">$</span>
                <span className="break-all">{line.text}</span>
              </motion.div>
            );
          }

          if (line.type === 'token') {
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="py-1 flex flex-wrap items-center gap-2"
              >
                <span className="text-[#C7CCD6]">{line.text}</span>
                <TokenChip
                  value={line.tokenValue || 'ht_demo_7Qk29xLmP4'}
                  tripped={Boolean(line.tokenTripped || hasBlocked)}
                  size="sm"
                />
              </motion.div>
            );
          }

          if (line.type === 'blocked' || line.type === 'alert') {
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                className="mt-2 p-3 rounded-lg border border-[#E11D48]/60 bg-[#E11D48]/14 flex items-start gap-2.5"
              >
                <ShieldAlert
                  className="w-4 h-4 text-[#FB7185] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-sans font-semibold text-[#FDA4AF]">
                    {line.type === 'blocked' ? 'Inference hook denied request' : 'Security alert fired'}
                  </div>
                  <div className="text-xs font-sans text-[#F2F0EB]/90 leading-relaxed">
                    {line.text}
                  </div>
                </div>
              </motion.div>
            );
          }

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.16 }}
              className="text-[#9AA1AE] whitespace-pre-wrap break-all pl-4"
            >
              {line.text}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
