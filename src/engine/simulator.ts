export const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

export const progressStep = (base: number, variance: number) => base + Math.random() * variance;

export const signalBars = (count: number) =>
  Array.from({ length: count }, () => Math.max(12, Math.round(28 + Math.random() * 72)));

export const dataBlocks = (count: number) =>
  Array.from({ length: count }, (_, index) => {
    const left = (index * 37 + Math.floor(Math.random() * 999)).toString(16).toUpperCase().padStart(4, "0");
    const right = (index * 91 + Math.floor(Math.random() * 4095)).toString(16).toUpperCase().padStart(4, "0");
    return `${left}:${right}:LOCAL-FIXTURE`;
  });

export const percent = (value: number) => `${Math.round(clamp(value)).toString().padStart(3, " ")}%`;
