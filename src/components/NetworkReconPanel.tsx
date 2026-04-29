import { useEffect, useState } from "react";
import { reconHosts } from "../data/simulationData";
import { clamp, progressStep, signalBars } from "../engine/simulator";

type NetworkReconPanelProps = {
  paused: boolean;
  resetToken: number;
  onEvent: (text: string) => void;
  onPulse: () => void;
};

export function NetworkReconPanel({ paused, resetToken, onEvent, onPulse }: NetworkReconPanelProps) {
  const [hostIndex, setHostIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [bars, setBars] = useState(() => signalBars(18));
  const host = reconHosts[hostIndex];

  useEffect(() => {
    setHostIndex(0);
    setProgress(0);
    setBars(signalBars(18));
    onEvent("Recon initialized offline documentation space");
  }, [onEvent, resetToken]);

  useEffect(() => {
    if (paused) {
      return undefined;
    }

    const interval = setInterval(() => {
      setBars(signalBars(18));
      setProgress((current) => {
        const next = clamp(current + progressStep(2.6, 3.4));

        if (next >= 100) {
          onEvent(`Recon completed ${host.name}; packets sent: 0`);
          onPulse();
          setHostIndex((index) => (index + 1) % reconHosts.length);
          return 0;
        }

        return next;
      });
    }, 130);

    return () => clearInterval(interval);
  }, [host.name, onEvent, onPulse, paused]);

  return (
    <section className="dashboard-panel recon-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">module 01</span>
          <h2>Network Recon</h2>
        </div>
        <span className="module-chip">NO PACKETS SENT</span>
      </div>

      <div className="recon-layout">
        <div className="radar-wrap">
          <div className="radar">
            <div className="radar-ring ring-one" />
            <div className="radar-ring ring-two" />
            <div className="radar-ring ring-three" />
            <div className="radar-sweep" />
            <span className="radar-core">{Math.round(progress)}%</span>
          </div>
          <div className="scan-caption">OFFLINE DOCUMENTATION SPACE</div>
        </div>

        <div className="host-stack">
          {reconHosts.map((item, index) => (
            <div className={`host-card ${index === hostIndex ? "active" : ""}`} key={item.name}>
              <strong>{item.name}</strong>
              <span>{index === hostIndex ? "SCANNING" : "QUEUED"}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="scan-progress">
        <div style={{ width: `${progress}%` }} />
      </div>

      <div className="recon-details">
        <div className="current-host">
          <span>Host</span>
          <strong>{host.name}</strong>
          <em>Signal: {host.signal}</em>
        </div>
        <div className="signal-bars" aria-label="Simulated signal bars">
          {bars.map((height, index) => (
            <span key={`${height}-${index}`} style={{ height: `${height}%` }} />
          ))}
        </div>
      </div>

      <table className="mock-table">
        <thead>
          <tr>
            <th>PORT</th>
            <th>STATE</th>
            <th>SERVICE</th>
          </tr>
        </thead>
        <tbody>
          {host.services.map((service) => (
            <tr key={service.port}>
              <td>{service.port}</td>
              <td>{service.state}</td>
              <td>{service.service}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
