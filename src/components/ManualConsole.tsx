import {
  CSSProperties,
  forwardRef,
  PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import {
  createManualConsoleTyper,
  createManualLine,
  findManualCommand,
  manualCommands,
  ManualConsoleLine,
  manualPrompt,
  progressBarText,
} from "../engine/manualConsole";

export type ManualConsoleHandle = {
  focus: () => void;
  blur: () => void;
  feedKey: () => void;
  backspace: () => void;
  submit: () => void;
};

type ManualConsoleProps = {
  focused: boolean;
  open: boolean;
  muted: boolean;
  onFocusChange: (focused: boolean) => void;
  onOpenChange: (open: boolean) => void;
  onCommandComplete: (command: string) => void;
  onKeySound: () => void;
  onSubmitSound: () => void;
  onSuccessSound: () => void;
  onAlertSound: () => void;
};

const introLines = () => [
  createManualLine("success", "TSRA-LAB MANUAL CONSOLE // offline input layer ready"),
  createManualLine("warning", "Simulation only. Real typed characters are never echoed."),
  createManualLine("output", "Press random keys to reveal a fake command, then Enter to execute."),
];

export const ManualConsole = forwardRef<ManualConsoleHandle, ManualConsoleProps>(function ManualConsole(
  {
    focused,
    open,
    muted,
    onFocusChange,
    onOpenChange,
    onCommandComplete,
    onKeySound,
    onSubmitSound,
    onSuccessSound,
    onAlertSound,
  },
  ref,
) {
  const [lines, setLines] = useState<ManualConsoleLine[]>(() => introLines());
  const [input, setInput] = useState("");
  const [executing, setExecuting] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [position, setPosition] = useState(() => ({
    x: typeof window === "undefined" ? 420 : Math.max(24, window.innerWidth - 780),
    y: 96,
  }));
  const typerRef = useRef(createManualConsoleTyper());
  const outputRef = useRef<HTMLDivElement>(null);
  const executionTokenRef = useRef(0);
  const executingRef = useRef(executing);
  const dragRef = useRef<{ pointerId: number; offsetX: number; offsetY: number } | null>(null);

  const appendLine = useCallback((line: ManualConsoleLine) => {
    setLines((current) => [...current.slice(-90), line]);
  }, []);

  const updateLine = useCallback((lineId: string, patch: Partial<ManualConsoleLine>) => {
    setLines((current) => current.map((line) => (line.id === lineId ? { ...line, ...patch } : line)));
  }, []);

  const resetInputAfterCommand = useCallback(() => {
    typerRef.current.prepareNext();
    typerRef.current.clearInput();
    setInput("");
  }, []);

  const runCommand = useCallback(
    async (submitted: string) => {
      if (executingRef.current) {
        return;
      }

      const commandText = submitted.trim();
      appendLine(createManualLine("input", commandText));
      setInput("");
      typerRef.current.clearInput();
      onSubmitSound();

      if (!commandText) {
        resetInputAfterCommand();
        return;
      }

      const command = findManualCommand(commandText);

      if (!command) {
        appendLine(createManualLine("warning", `[SAFE] command not in offline pool: ${commandText}`));
        appendLine(createManualLine("output", "Run help to show local fixture commands."));
        onAlertSound();
        resetInputAfterCommand();
        return;
      }

      if (command.command === "clear") {
        setLines([]);
        resetInputAfterCommand();
        onCommandComplete(command.command);
        return;
      }

      setExecuting(true);
      executingRef.current = true;
      const token = ++executionTokenRef.current;

      for (const item of command.output) {
        if (executionTokenRef.current !== token) {
          return;
        }

        if (item.type === "line") {
          await new Promise((resolve) => setTimeout(resolve, item.delayMs ?? 220));
          appendLine(createManualLine(item.kind, item.text));
          continue;
        }

        const progressLine = createManualLine("progress", item.text, 0);
        appendLine(progressLine);
        const started = performance.now();

        while (executionTokenRef.current === token) {
          const elapsed = performance.now() - started;
          const progress = Math.min(100, Math.round((elapsed / item.durationMs) * 100));
          updateLine(progressLine.id, { progress });

          if (progress >= 100) {
            break;
          }

          await new Promise((resolve) => setTimeout(resolve, 75));
        }
      }

      if (executionTokenRef.current !== token) {
        return;
      }

      setExecuting(false);
      executingRef.current = false;
      resetInputAfterCommand();
      onSuccessSound();
      onCommandComplete(command.command);
    },
    [appendLine, onAlertSound, onCommandComplete, onSubmitSound, onSuccessSound, resetInputAfterCommand, updateLine],
  );

  const feedKey = useCallback(() => {
    if (executingRef.current) {
      return;
    }

    setInput(typerRef.current.reveal());
    onKeySound();
  }, [onKeySound]);

  const backspace = useCallback(() => {
    if (executingRef.current) {
      return;
    }

    setInput(typerRef.current.backspace());
    onKeySound();
  }, [onKeySound]);

  const submit = useCallback(() => {
    void runCommand(input || typerRef.current.getInput());
  }, [input, runCommand]);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => onFocusChange(true),
      blur: () => onFocusChange(false),
      feedKey,
      backspace,
      submit,
    }),
    [backspace, feedKey, onFocusChange, submit],
  );

  useEffect(() => {
    executingRef.current = executing;
  }, [executing]);

  useEffect(() => {
    outputRef.current?.scrollTo({
      top: outputRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [lines, input]);

  useEffect(() => {
    return () => {
      executionTokenRef.current += 1;
    };
  }, []);

  const startDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (maximized || (event.target as HTMLElement).closest("button")) {
      return;
    }

    dragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - position.x,
      offsetY: event.clientY - position.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) {
      return;
    }

    setPosition({
      x: Math.max(12, Math.min(window.innerWidth - 360, event.clientX - dragRef.current.offsetX)),
      y: Math.max(12, Math.min(window.innerHeight - 120, event.clientY - dragRef.current.offsetY)),
    });
  };

  const stopDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  const consoleStyle = maximized
    ? ({
        top: 84,
        right: 18,
        bottom: 18,
        left: 18,
      } as CSSProperties)
    : ({
        left: position.x,
        top: position.y,
        width: "min(760px, calc(100vw - 28px))",
        height: "min(390px, calc(100vh - 130px))",
      } as CSSProperties);

  if (!open) {
    return null;
  }

  return (
    <section
      className={`manual-console ${focused ? "focused" : ""} ${maximized ? "maximized" : ""}`}
      onMouseDown={() => onFocusChange(true)}
      onPointerCancel={stopDrag}
      onPointerMove={moveDrag}
      onPointerUp={stopDrag}
      style={consoleStyle}
    >
      <header className="manual-console-header" onPointerDown={startDrag}>
        <div>
          <span className="eyebrow">manual console</span>
          <h2>TSRA-LAB MANUAL CONSOLE</h2>
        </div>
        <div className="manual-console-right">
          <div className="manual-console-meta">
            <span>OFFLINE</span>
            <span>SIMULATION ONLY</span>
            <span>{muted ? "MUTED" : "AUDIO ARMED"}</span>
          </div>
          <div className="manual-window-actions">
            <button onClick={() => setMaximized((current) => !current)} title={maximized ? "Restore" : "Maximize"} type="button">
              {maximized ? <Minimize2 size={14} aria-hidden="true" /> : <Maximize2 size={14} aria-hidden="true" />}
            </button>
            <button onClick={() => onOpenChange(false)} title="Close console" type="button">
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div className="manual-console-body" ref={outputRef}>
        {lines.map((line) => (
          <div className={`manual-line manual-${line.kind}`} key={line.id}>
            {line.kind === "input" ? <span className="manual-prompt">{manualPrompt}</span> : null}
            <span>
              {line.kind === "progress" ? `${line.text} ${progressBarText(line.progress ?? 0)}` : line.text}
            </span>
          </div>
        ))}
        <div className={`manual-line manual-current ${executing ? "executing" : ""}`}>
          <span className="manual-prompt">{manualPrompt}</span>
          <span>{input}</span>
          <i />
        </div>
      </div>

      <footer className="manual-console-footer">
        <span>T focus/open</span>
        <span>Esc blur</span>
        <span>clear affects console only</span>
        <span>{manualCommands.length} fake commands</span>
      </footer>
    </section>
  );
});
