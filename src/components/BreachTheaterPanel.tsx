import { useEffect, useState } from "react";
import { breachPhases } from "../data/simulationData";
import { clamp, percent, progressStep } from "../engine/simulator";

type BreachTheaterPanelProps = {
  paused: boolean;
  resetToken: number;
  onEvent: (text: string) => void;
  onComplete: () => void;
};

export function BreachTheaterPanel({ paused, resetToken, onEvent, onComplete }: BreachTheaterPanelProps) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [completeHold, setCompleteHold] = useState(0);
  const phase = breachPhases[phaseIndex];
  const accessGranted = phaseIndex === breachPhases.length - 1 && progress >= 100;

  useEffect(() => {
    setPhaseIndex(0);
    setProgress(0);
    setCompleteHold(0);
    onEvent("Breach theater reset to phase 1");
  }, [onEvent, resetToken]);

  useEffect(() => {
    onEvent(`Breach theater entered phase ${phaseIndex + 1}: ${phase.name}`);
  }, [onEvent, phase.name, phaseIndex]);

  useEffect(() => {
    if (paused) {
      return undefined;
    }

    const interval = setInterval(() => {
      if (accessGranted) {
        setCompleteHold((current) => {
          if (current > 12) {
            onEvent("Breach theater loop complete; fictional access reset");
            onComplete();
            setPhaseIndex(0);
            setProgress(0);
            return 0;
          }

          return current + 1;
        });
        return;
      }

      setProgress((current) => {
        const dramaticBoost = phaseIndex === breachPhases.length - 1 ? progressStep(4.8, 4.8) : progressStep(1.7, 3.1);
        const next = clamp(current + dramaticBoost);

        if (next >= 100) {
          if (phaseIndex < breachPhases.length - 1) {
            setPhaseIndex((index) => index + 1);
            return 0;
          }

          onEvent("ACCESS GRANTED: FICTIONAL SIMULATION");
          onComplete();
          return 100;
        }

        return next;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [accessGranted, onComplete, onEvent, paused, phaseIndex]);

  return (
    <section className="dashboard-panel breach-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">module 03</span>
          <h2>System Breach Theater</h2>
        </div>
        <span className="module-chip">THEATER ONLY</span>
      </div>

      <div className="breach-stage">
        <div className={`access-orb ${accessGranted ? "granted" : ""}`}>
          <span>{accessGranted ? "ACCESS" : "LOCK"}</span>
          <strong>{accessGranted ? "GRANTED" : "VISUAL"}</strong>
          <em>{accessGranted ? "FICTIONAL SIMULATION" : "NO REAL TARGET"}</em>
        </div>
      </div>

      <div className="phase-stack">
        {breachPhases.map((item, index) => (
          <div className={`phase-row ${index === phaseIndex ? "active" : ""} ${index < phaseIndex || accessGranted ? "done" : ""}`} key={item.name}>
            <span>{(index + 1).toString().padStart(2, "0")}</span>
            <strong>{item.name}</strong>
            <em>{index === phaseIndex ? percent(progress) : index < phaseIndex || accessGranted ? "100%" : "standby"}</em>
          </div>
        ))}
      </div>

      <div className="breach-progress">
        <div style={{ width: `${accessGranted ? 100 : progress}%` }} />
      </div>
      <p className="breach-detail">{phase.detail}</p>
    </section>
  );
}
