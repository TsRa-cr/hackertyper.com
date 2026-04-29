export type ReconHost = {
  name: string;
  signal: string;
  services: Array<{
    port: string;
    state: "open" | "closed" | "filtered";
    service: string;
  }>;
};

export type FixtureFile = {
  name: string;
  size: string;
  speed: string;
  checksum: string;
};

export type BreachPhase = {
  name: string;
  detail: string;
  durationMs: number;
};

export const reconHosts: ReconHost[] = [
  {
    name: "docs-node.local",
    signal: "simulated",
    services: [
      { port: "22/mock", state: "closed", service: "ssh-demo" },
      { port: "80/mock", state: "open", service: "http-fixture" },
      { port: "443/mock", state: "filtered", service: "tls-example" },
    ],
  },
  {
    name: "archive-gateway.local",
    signal: "simulated",
    services: [
      { port: "21/mock", state: "closed", service: "archive-demo" },
      { port: "8080/mock", state: "open", service: "fixture-index" },
      { port: "8443/mock", state: "filtered", service: "sealed-console" },
    ],
  },
  {
    name: "training-proxy.local",
    signal: "simulated",
    services: [
      { port: "53/mock", state: "filtered", service: "resolver-demo" },
      { port: "3128/mock", state: "open", service: "training-proxy" },
      { port: "9000/mock", state: "closed", service: "lab-metrics" },
    ],
  },
  {
    name: "sandbox-relay.local",
    signal: "simulated",
    services: [
      { port: "25/mock", state: "closed", service: "mail-fixture" },
      { port: "7001/mock", state: "open", service: "relay-visual" },
      { port: "9443/mock", state: "filtered", service: "mock-admin" },
    ],
  },
];

export const fixtureFiles: FixtureFile[] = [
  {
    name: "mock_trace_archive.tar",
    size: "48.2 MB",
    speed: "8.4 MB/s",
    checksum: "A7F0-LOCAL",
  },
  {
    name: "training_logs_bundle.json",
    size: "12.8 MB",
    speed: "4.1 MB/s",
    checksum: "C19D-FIXTURE",
  },
  {
    name: "sandbox_memory_map.bin",
    size: "96.0 MB",
    speed: "11.7 MB/s",
    checksum: "90BE-MOCK",
  },
  {
    name: "visual_report_pack.zip",
    size: "33.5 MB",
    speed: "6.9 MB/s",
    checksum: "51AA-VISUAL",
  },
  {
    name: "offline_fixture_index.db",
    size: "7.4 MB",
    speed: "3.2 MB/s",
    checksum: "D02C-OFFLINE",
  },
];

export const breachPhases: BreachPhase[] = [
  {
    name: "INITIATE VISUAL BREACH",
    detail: "Warming fictional operator matrix",
    durationMs: 1800,
  },
  {
    name: "SYNC FICTIONAL KEYS",
    detail: "Aligning mock neon key shards",
    durationMs: 2100,
  },
  {
    name: "BYPASS THEATER LOCK",
    detail: "Dissolving cinematic barrier layer",
    durationMs: 2300,
  },
  {
    name: "DECRYPT MOCK LAYER",
    detail: "Rotating harmless visual cipher",
    durationMs: 1900,
  },
  {
    name: "ACCESS GRANTED",
    detail: "Fictional simulation boundary intact",
    durationMs: 1600,
  },
];

export const safetyChips = ["OFFLINE", "SIMULATION ONLY", "SOCKETS: 0", "PACKETS SENT: 0"];
