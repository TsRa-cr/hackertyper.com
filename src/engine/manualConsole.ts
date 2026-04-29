export type ManualLineKind = "input" | "output" | "success" | "warning" | "progress";

export type ManualConsoleLine = {
  id: string;
  kind: ManualLineKind;
  text: string;
  progress?: number;
};

export type ManualCommand = {
  command: string;
  description: string;
  output: Array<
    | {
        type: "line";
        kind: Exclude<ManualLineKind, "input" | "progress">;
        text: string;
        delayMs?: number;
      }
    | {
        type: "progress";
        text: string;
        durationMs: number;
      }
  >;
};

let lineId = 0;

export const manualPrompt = "operator@tsra-lab:~$";

export const createManualLine = (
  kind: ManualLineKind,
  text: string,
  progress?: number,
): ManualConsoleLine => ({
  id: `manual-${Date.now()}-${lineId++}`,
  kind,
  text,
  progress,
});

export const manualCommands: ManualCommand[] = [
  {
    command: "scan --offline-fixtures",
    description: "Scan local documentation fixtures without packets",
    output: [
      { type: "line", kind: "output", text: "[INFO] scanning local documentation fixtures" },
      { type: "progress", text: "[PROGRESS] offline fixture scan", durationMs: 1500 },
      { type: "line", kind: "warning", text: "[SAFE] packets sent: 0" },
      { type: "line", kind: "success", text: "[OK] mock host map generated" },
    ],
  },
  {
    command: "extract --local-archive",
    description: "Extract a fictional local fixture archive",
    output: [
      { type: "line", kind: "output", text: "[INFO] reading local fixture archive" },
      { type: "progress", text: "[PROGRESS] extraction", durationMs: 1800 },
      { type: "line", kind: "output", text: "[INFO] source: local fixture; network disabled" },
      { type: "line", kind: "success", text: "[OK] archive simulation complete" },
    ],
  },
  {
    command: "verify --checksum-demo",
    description: "Verify a mock checksum for local fixtures",
    output: [
      { type: "line", kind: "output", text: "[INFO] calculating mock checksum" },
      { type: "progress", text: "[PROGRESS] checksum demo", durationMs: 1200 },
      { type: "line", kind: "success", text: "[OK] fixture integrity verified" },
    ],
  },
  {
    command: "monitor --simulation-grid",
    description: "Monitor the dashboard simulation grid",
    output: [
      { type: "line", kind: "output", text: "[INFO] recon module: running offline" },
      { type: "line", kind: "output", text: "[INFO] data module: local fixture pipeline active" },
      { type: "line", kind: "output", text: "[INFO] breach theater: cinematic loop active" },
      { type: "line", kind: "success", text: "[OK] simulation grid nominal" },
    ],
  },
  {
    command: "render --access-theater",
    description: "Render a harmless access theater sequence",
    output: [
      { type: "line", kind: "output", text: "[INFO] rendering fictional access theater" },
      { type: "progress", text: "[PROGRESS] visual layer", durationMs: 1400 },
      { type: "line", kind: "success", text: "[OK] theater render complete; no real target" },
    ],
  },
  {
    command: "status",
    description: "Show manual console safety status",
    output: [
      { type: "line", kind: "output", text: "TSRA-LAB MANUAL CONSOLE" },
      { type: "line", kind: "output", text: "network: offline" },
      { type: "line", kind: "output", text: "sockets opened: 0" },
      { type: "line", kind: "output", text: "packets sent: 0" },
      { type: "line", kind: "output", text: "dashboard modules: running" },
      { type: "line", kind: "success", text: "simulation boundary: enabled" },
    ],
  },
  {
    command: "help",
    description: "Show available fake commands and keyboard controls",
    output: [
      { type: "line", kind: "output", text: "Available fake commands:" },
      { type: "line", kind: "output", text: "scan --offline-fixtures      local fixture scan, packets: 0" },
      { type: "line", kind: "output", text: "extract --local-archive      local archive simulation" },
      { type: "line", kind: "output", text: "verify --checksum-demo       mock checksum verification" },
      { type: "line", kind: "output", text: "monitor --simulation-grid    dashboard module status" },
      { type: "line", kind: "output", text: "render --access-theater      visual theater render" },
      { type: "line", kind: "output", text: "status | help | clear" },
      { type: "line", kind: "warning", text: "Keys: T focus console, Escape blur, Space pause dashboard, R reset, M mute, F fullscreen" },
    ],
  },
  {
    command: "clear",
    description: "Clear only the manual console output",
    output: [],
  },
];

const harmlessSuffixes = [" --demo", " --safe", " --local", " --no-network"];

export const createManualConsoleTyper = () => {
  let commandIndex = 0;
  let baseCommand = manualCommands[commandIndex].command;
  let target = baseCommand;
  let input = "";

  const prepareNext = () => {
    commandIndex = (commandIndex + 1) % manualCommands.length;
    baseCommand = manualCommands[commandIndex].command;
    target = baseCommand;
    input = "";
  };

  return {
    reveal: () => {
      if (input.length >= target.length && target === baseCommand) {
        target += harmlessSuffixes[Math.floor(Math.random() * harmlessSuffixes.length)];
      }

      const amount = 1 + Math.floor(Math.random() * 3);
      input = target.slice(0, Math.min(target.length, input.length + amount));
      return input;
    },
    backspace: () => {
      input = input.slice(0, Math.max(0, input.length - 1));
      return input;
    },
    clearInput: () => {
      input = "";
    },
    prepareNext,
    getInput: () => input,
  };
};

export const findManualCommand = (input: string) => {
  const trimmed = input.trim();
  return manualCommands.find((command) => command.command === trimmed || trimmed.startsWith(`${command.command} --`));
};

export const progressBarText = (progress: number, width = 18) => {
  const safe = Math.max(0, Math.min(100, Math.round(progress)));
  const filled = Math.round((safe / 100) * width);
  return `[${"█".repeat(filled)}${"░".repeat(width - filled)}] ${safe}%`;
};
