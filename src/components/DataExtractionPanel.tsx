import { useEffect, useMemo, useState } from "react";
import { fixtureFiles } from "../data/simulationData";
import { clamp, dataBlocks, percent, progressStep } from "../engine/simulator";

type TransferStage = "transfer" | "verify" | "complete";

type DataExtractionPanelProps = {
  paused: boolean;
  resetToken: number;
  onEvent: (text: string) => void;
  onComplete: () => void;
};

export function DataExtractionPanel({ paused, resetToken, onEvent, onComplete }: DataExtractionPanelProps) {
  const [fileIndex, setFileIndex] = useState(0);
  const [stage, setStage] = useState<TransferStage>("transfer");
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [blocks, setBlocks] = useState(() => dataBlocks(5));
  const [completeHold, setCompleteHold] = useState(0);
  const activeFile = fixtureFiles[fileIndex];

  const queue = useMemo(
    () => fixtureFiles.map((file, index) => ({ ...file, active: index === fileIndex, complete: completed.includes(file.name) })),
    [completed, fileIndex],
  );

  useEffect(() => {
    setFileIndex(0);
    setStage("transfer");
    setProgress(0);
    setCompleted([]);
    setBlocks(dataBlocks(5));
    setCompleteHold(0);
    onEvent("Data pipeline mounted local fixture queue");
  }, [onEvent, resetToken]);

  useEffect(() => {
    if (paused) {
      return undefined;
    }

    const interval = setInterval(() => {
      setBlocks(dataBlocks(5));

      if (stage === "complete") {
        setCompleteHold((current) => {
          if (current > 5) {
            setStage("transfer");
            setFileIndex((index) => (index + 1) % fixtureFiles.length);
            setProgress(0);
            return 0;
          }

          return current + 1;
        });
        return;
      }

      setProgress((current) => {
        const next = clamp(current + (stage === "transfer" ? progressStep(1.8, 2.8) : progressStep(4.2, 4.4)));

        if (next < 100) {
          return next;
        }

        if (stage === "transfer") {
          setStage("verify");
          onEvent(`Data pipeline staged ${activeFile.name} for checksum verification`);
          return 0;
        }

        if (stage === "verify") {
          setStage("complete");
          setCompleteHold(0);
          setCompleted((items) => [activeFile.name, ...items.filter((item) => item !== activeFile.name)].slice(0, 5));
          onEvent(`Data pipeline verified ${activeFile.name}; source local fixture`);
          onComplete();
          return 100;
        }

        setStage("transfer");
        setFileIndex((index) => (index + 1) % fixtureFiles.length);
        return 0;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [activeFile.name, onComplete, onEvent, paused, stage]);

  return (
    <section className="dashboard-panel data-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">module 02</span>
          <h2>Data Extraction</h2>
        </div>
        <span className="module-chip">SOURCE: LOCAL FIXTURE</span>
      </div>

      <div className="transfer-card">
        <div>
          <span>Current file</span>
          <strong>{activeFile.name}</strong>
          <em>
            {activeFile.size} · {activeFile.speed} · NETWORK: DISABLED
          </em>
        </div>
        <b>{stage === "transfer" ? percent(progress) : stage === "verify" ? "VERIFY" : "DONE"}</b>
      </div>

      <div className="download-bar">
        <div style={{ width: `${stage === "complete" ? 100 : progress}%` }} />
      </div>

      <div className="pipeline-grid">
        <div className="file-queue">
          {queue.map((file) => (
            <div className={`queue-row ${file.active ? "active" : ""} ${file.complete ? "complete" : ""}`} key={file.name}>
              <span>{file.name}</span>
              <em>{file.complete ? "complete" : file.active ? stage : "queued"}</em>
            </div>
          ))}
        </div>
        <div className="data-stream">
          {blocks.map((block) => (
            <span key={block}>{block}</span>
          ))}
        </div>
      </div>

      <div className="checksum-row">
        <span>checksum</span>
        <strong>{stage === "verify" || stage === "complete" ? activeFile.checksum : "pending"}</strong>
        <em>{stage === "complete" ? "verified" : "local-only"}</em>
      </div>
    </section>
  );
}
