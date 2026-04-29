import { Maximize, Pause, Play, RotateCcw, Terminal, Volume2, VolumeX } from "lucide-react";

type GlobalControlsProps = {
  paused: boolean;
  muted: boolean;
  onPauseToggle: () => void;
  onReset: () => void;
  onMuteToggle: () => void;
  onFullscreen: () => void;
  onConsoleOpen: () => void;
};

export function GlobalControls({
  paused,
  muted,
  onPauseToggle,
  onReset,
  onMuteToggle,
  onFullscreen,
  onConsoleOpen,
}: GlobalControlsProps) {
  return (
    <nav className="global-controls" aria-label="Global controls">
      <button onClick={onPauseToggle} type="button" title="Space">
        {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        <span>{paused ? "Resume" : "Pause"}</span>
      </button>
      <button onClick={onReset} type="button" title="R">
        <RotateCcw size={16} aria-hidden="true" />
        <span>Reset</span>
      </button>
      <button onClick={onMuteToggle} type="button" title="M">
        {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
        <span>{muted ? "Muted" : "Sound"}</span>
      </button>
      <button onClick={onFullscreen} type="button" title="F">
        <Maximize size={16} aria-hidden="true" />
        <span>Full</span>
      </button>
      <button onClick={onConsoleOpen} type="button" title="T">
        <Terminal size={16} aria-hidden="true" />
        <span>Console</span>
      </button>
    </nav>
  );
}
