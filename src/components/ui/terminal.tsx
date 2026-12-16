'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const KEY_SOUNDS_DOWN: Record<string, [number, number]> = {
  A: [31542, 85],
  B: [40621, 107],
  C: [39632, 95],
  D: [32492, 85],
  E: [23317, 83],
  F: [32973, 87],
  G: [33453, 94],
  H: [33986, 93],
  I: [25795, 91],
  J: [34425, 88],
  K: [34932, 90],
  L: [35410, 95],
  M: [41610, 93],
  N: [41103, 90],
  O: [26309, 84],
  P: [26804, 83],
  Q: [22245, 95],
  R: [23817, 92],
  S: [32031, 88],
  T: [24297, 92],
  U: [25313, 95],
  V: [40136, 94],
  W: [22790, 89],
  X: [39148, 76],
  Y: [24811, 93],
  Z: [38694, 80],
  ' ': [51541, 144],
  '-': [42594, 90],
  '@': [23317, 83],
  '/': [42594, 90],
  '.': [42594, 90],
  ':': [42594, 90],
  '0': [26309, 84],
  '1': [25313, 95],
  '2': [23317, 83],
  '3': [23817, 92],
  '4': [24297, 92],
  '5': [24811, 93],
  '6': [25313, 95],
  '7': [25795, 91],
  '8': [26309, 84],
  '9': [26804, 83],
  Enter: [19065, 110],
};

const KEY_SOUNDS_UP: Record<string, [number, number]> = {
  A: [31632, 80],
  B: [40736, 95],
  C: [39732, 85],
  D: [32577, 80],
  E: [23402, 80],
  F: [33063, 80],
  G: [33553, 85],
  H: [34081, 85],
  I: [25890, 85],
  J: [34515, 85],
  K: [35027, 85],
  L: [35510, 85],
  M: [41710, 85],
  N: [41198, 85],
  O: [26394, 80],
  P: [26889, 80],
  Q: [22345, 85],
  R: [23912, 85],
  S: [32121, 80],
  T: [24392, 85],
  U: [25413, 85],
  V: [40236, 85],
  W: [22880, 85],
  X: [39228, 70],
  Y: [24911, 85],
  Z: [38779, 75],
  ' ': [51691, 130],
  '-': [42689, 85],
  '@': [23402, 80],
  '/': [42689, 85],
  '.': [42689, 85],
  ':': [42689, 85],
  '0': [26394, 80],
  '1': [25413, 85],
  '2': [23402, 80],
  '3': [23912, 85],
  '4': [24392, 85],
  '5': [24911, 85],
  '6': [25413, 85],
  '7': [25890, 85],
  '8': [26394, 80],
  '9': [26889, 80],
  Enter: [19180, 100],
};

function useAudio(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const readyRef = useRef(false);

  useEffect(() => {
    readyRef.current = false;
    if (!enabled) {
      return;
    }

    const controller = new AbortController();
    let context: AudioContext | null = null;
    let started = false;

    const removeListeners = () => {
      window.removeEventListener('click', initAudio);
      window.removeEventListener('keydown', initAudio);
    };

    // Keep automatic demos silent until the user clicks, taps, or presses a key.
    async function initAudio() {
      if (started) {
        return;
      }
      started = true;
      removeListeners();

      try {
        context = new AudioContext();
        ctxRef.current = context;
        // Resume during the user gesture, before the download completes.
        void context.resume().catch(() => {});
        const response = await fetch('/sounds/sound.ogg', {
          signal: controller.signal,
        });
        if (!response.ok || controller.signal.aborted) {
          return;
        }
        const bytes = await response.arrayBuffer();
        if (controller.signal.aborted) {
          return;
        }
        const buffer = await context.decodeAudioData(bytes);
        if (controller.signal.aborted) {
          return;
        }
        bufferRef.current = buffer;
        readyRef.current = true;
      } catch {
        // A failed download or an unmounted demo must not stop the animation.
      }
    }

    window.addEventListener('click', initAudio, { once: true });
    window.addEventListener('keydown', initAudio, { once: true });

    return () => {
      removeListeners();
      controller.abort();
      readyRef.current = false;
      bufferRef.current = null;
      ctxRef.current = null;
      if (context) {
        void context.close().catch(() => {});
      }
    };
  }, [enabled]);

  const playSound = (sound: [number, number] | undefined) => {
    if (!readyRef.current || !ctxRef.current || !bufferRef.current || !sound) {
      return;
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    const src = ctxRef.current.createBufferSource();
    src.buffer = bufferRef.current;
    src.connect(ctxRef.current.destination);
    src.start(0, sound[0] / 1000, sound[1] / 1000);
  };

  const down = (key: string) =>
    playSound(KEY_SOUNDS_DOWN[key.toUpperCase()] || KEY_SOUNDS_DOWN[key]);
  const up = (key: string) =>
    playSound(KEY_SOUNDS_UP[key.toUpperCase()] || KEY_SOUNDS_UP[key]);

  return { down, up };
}

function useInView(ref: React.RefObject<HTMLElement | null>, once = true) {
  const [inView, setInView] = useState(false);
  const triggered = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || (once && triggered.current)) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !triggered.current) {
          setInView(true);
          if (once) {
            triggered.current = true;
            observer.disconnect();
          }
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, once]);

  return inView;
}

type TokenType =
  | 'command'
  | 'flag'
  | 'string'
  | 'number'
  | 'operator'
  | 'path'
  | 'variable'
  | 'comment'
  | 'default';

interface Token {
  type: TokenType;
  value: string;
}

function tokenizeBash(text: string): Token[] {
  const tokens: Token[] = [];
  const words = text.split(/(\s+)/);

  let isFirstWord = true;

  for (const word of words) {
    if (/^\s+$/.test(word)) {
      tokens.push({ type: 'default', value: word });
      continue;
    }

    if (word.startsWith('#')) {
      tokens.push({ type: 'comment', value: word });
      continue;
    }

    if (word.startsWith('$')) {
      tokens.push({ type: 'variable', value: word });
      isFirstWord = false;
      continue;
    }

    if (word.startsWith('--') || word.startsWith('-')) {
      tokens.push({ type: 'flag', value: word });
      isFirstWord = false;
      continue;
    }

    if (/^["'].*["']$/.test(word)) {
      tokens.push({ type: 'string', value: word });
      isFirstWord = false;
      continue;
    }

    if (/^\d+$/.test(word)) {
      tokens.push({ type: 'number', value: word });
      isFirstWord = false;
      continue;
    }

    if (/^[|>&<]+$/.test(word)) {
      tokens.push({ type: 'operator', value: word });
      isFirstWord = true;
      continue;
    }

    if (word.includes('/') || word.startsWith('.') || word.startsWith('~')) {
      tokens.push({ type: 'path', value: word });
      isFirstWord = false;
      continue;
    }

    if (isFirstWord) {
      tokens.push({ type: 'command', value: word });
      isFirstWord = false;
      continue;
    }

    tokens.push({ type: 'default', value: word });
  }

  return tokens;
}

const tokenColors: Record<TokenType, string> = {
  command: 'text-brand-teal',
  flag: 'text-brand-muted-dark',
  string: 'text-brand-orange',
  number: 'text-brand-olive',
  operator: 'text-brand-orange',
  path: 'text-brand-teal',
  variable: 'text-brand-olive',
  comment: 'text-brand-muted',
  default: 'text-brand-muted-dark',
};

function SyntaxHighlightedText({ text }: { text: string }) {
  const tokens = tokenizeBash(text);

  return (
    <>
      {tokens.map((token, i) => (
        <span className={tokenColors[token.type]} key={i}>
          {token.value}
        </span>
      ))}
    </>
  );
}

interface TerminalLine {
  type: 'command' | 'output';
  content: string;
}

export interface TerminalProps {
  commands: string[];
  outputs?: Record<number, string[]>;
  username?: string;
  className?: string;
  typingSpeed?: number;
  delayBetweenCommands?: number;
  initialDelay?: number;
  enableSound?: boolean;
}

export function Terminal({
  commands = ['npx shadcn@latest init'],
  outputs = {},
  username = 'Elixir-On-Cloud',
  className,
  typingSpeed = 50,
  delayBetweenCommands = 800,
  initialDelay = 500,
  enableSound = true,
}: TerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef);
  const { down, up } = useAudio(enableSound);

  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [currentText, setCurrentText] = useState('');
  const [commandIdx, setCommandIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [outputIdx, setOutputIdx] = useState(-1);
  const [phase, setPhase] = useState<
    'idle' | 'typing' | 'executing' | 'outputting' | 'pausing' | 'done'
  >('idle');
  const [cursorVisible, setCursorVisible] = useState(true);

  const currentCommand = commands[commandIdx] || '';
  const currentOutputs = useMemo(
    () => outputs[commandIdx] || [],
    [outputs, commandIdx],
  );
  const isLastCommand = commandIdx === commands.length - 1;

  useEffect(() => {
    if (!inView || phase !== 'idle') {
      return;
    }
    const t = setTimeout(() => setPhase('typing'), initialDelay);
    return () => clearTimeout(t);
  }, [inView, phase, initialDelay]);

  useEffect(() => {
    if (phase !== 'typing') {
      return;
    }

    if (charIdx < currentCommand.length) {
      const char = currentCommand[charIdx];
      down(char);
      const t = setTimeout(
        () => {
          up(char);
          setCurrentText(currentCommand.slice(0, charIdx + 1));
          setCharIdx((c) => c + 1);
        },
        typingSpeed + Math.random() * 30,
      );
      return () => clearTimeout(t);
    }
    down('Enter');
    const t = setTimeout(() => {
      up('Enter');
      setPhase('executing');
    }, 80);
    return () => clearTimeout(t);
  }, [phase, charIdx, currentCommand, typingSpeed, down, up]);

  useEffect(() => {
    if (phase !== 'executing') {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- steps the animation's state machine
    setLines((prev) => [...prev, { type: 'command', content: currentCommand }]);
    setCurrentText('');

    if (currentOutputs.length > 0) {
      setOutputIdx(0);
      setPhase('outputting');
    } else if (isLastCommand) {
      setPhase('done');
    } else {
      setPhase('pausing');
    }
  }, [phase, currentCommand, currentOutputs.length, isLastCommand]);

  useEffect(() => {
    if (phase !== 'outputting') {
      return;
    }

    if (outputIdx >= 0 && outputIdx < currentOutputs.length) {
      const t = setTimeout(() => {
        setLines((prev) => [
          ...prev,
          { type: 'output', content: currentOutputs[outputIdx] },
        ]);
        setOutputIdx((i) => i + 1);
      }, 150);
      return () => clearTimeout(t);
    } else if (outputIdx >= currentOutputs.length) {
      const t = setTimeout(() => {
        if (isLastCommand) {
          setPhase('done');
        } else {
          setPhase('pausing');
        }
      }, 300);
      return () => clearTimeout(t);
    }
  }, [phase, outputIdx, currentOutputs, isLastCommand]);

  useEffect(() => {
    if (phase !== 'pausing') {
      return;
    }
    const t = setTimeout(() => {
      setCharIdx(0);
      setOutputIdx(-1);
      setCommandIdx((c) => c + 1);
      setPhase('typing');
    }, delayBetweenCommands);
    return () => clearTimeout(t);
  }, [phase, delayBetweenCommands]);

  useEffect(() => {
    const interval = setInterval(() => setCursorVisible((v) => !v), 530);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [lines, phase]);

  const prompt = (
    <span className="text-brand-muted">
      <span className="text-brand-teal">{username}</span>
      <span className="text-brand-olive">:</span>
      <span className="text-brand-teal">~</span>
      <span className="text-brand-muted">$</span>{' '}
    </span>
  );

  return (
    <div
      className={cn(
        'mx-auto w-full max-w-xl px-4 font-mono text-xs',
        className,
      )}
      ref={containerRef}
    >
      <div className="overflow-hidden rounded-lg border border-brand-royal bg-brand-royal-deep shadow-2xl">
        {/* Title Bar */}
        <div className="flex items-center gap-2 bg-brand-royal px-4 py-3">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full bg-brand-orange transition-colors hover:bg-brand-orange/80" />
            <div className="h-3 w-3 rounded-full bg-brand-olive transition-colors hover:bg-brand-olive/80" />
            <div className="h-3 w-3 rounded-full bg-brand-teal transition-colors hover:bg-brand-teal/80" />
          </div>
          <div className="min-w-0 flex-1 truncate text-center">
            <span className="text-xs text-brand-muted-dark">
              {username} — bash
            </span>
          </div>
          <div className="hidden w-[52px] sm:block" />
        </div>

        {/* Terminal Content */}
        <div
          className="no-visible-scrollbar h-80 overflow-y-auto p-4 font-mono"
          ref={contentRef}
        >
          {lines.map((line, i) => (
            <div className="leading-relaxed whitespace-pre-wrap" key={i}>
              {line.type === 'command' ? (
                <span>
                  {prompt}
                  <SyntaxHighlightedText text={line.content} />
                </span>
              ) : (
                <span className="text-brand-muted-dark">{line.content}</span>
              )}
            </div>
          ))}

          {phase === 'typing' && (
            <div className="leading-relaxed whitespace-pre-wrap">
              {prompt}
              <SyntaxHighlightedText text={currentText} />
              <span className="ml-0.5 inline-block h-4 w-2 bg-brand-muted-dark align-middle" />
            </div>
          )}

          {(phase === 'done' ||
            phase === 'pausing' ||
            phase === 'outputting') && (
            <div className="leading-relaxed whitespace-pre-wrap">
              {prompt}
              <span
                className={cn(
                  'inline-block h-4 w-2 bg-brand-muted-dark align-middle transition-opacity duration-100',
                  !cursorVisible && 'opacity-0',
                )}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
