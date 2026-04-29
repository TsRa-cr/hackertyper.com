import { safetyChips } from "../data/simulationData";
import { SafetyBadge } from "./SafetyBadge";

export function HeaderBar() {
  return (
    <header className="header-bar">
      <div>
        <span className="eyebrow">movie-style workstation</span>
        <h1>TSRA-LAB // OFFLINE CYBER SIMULATOR</h1>
      </div>
      <div className="header-chip-row" aria-label="Safety status">
        {safetyChips.map((chip) => (
          <SafetyBadge key={chip} label={chip} tone={chip.includes("0") ? "warning" : "accent"} />
        ))}
      </div>
    </header>
  );
}
