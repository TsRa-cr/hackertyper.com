import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createDashboardAudio, DashboardAudio } from "./engine/audio";
import { createDashboardEvent, DashboardEvent, trimEvents } from "./engine/events";
import { BreachTheaterPanel } from "./components/BreachTheaterPanel";
import { DataExtractionPanel } from "./components/DataExtractionPanel";
import { EventTicker } from "./components/EventTicker";
import { GlobalControls } from "./components/GlobalControls";
import { HeaderBar } from "./components/HeaderBar";
import { ManualConsole, ManualConsoleHandle } from "./components/ManualConsole";
import { NetworkReconPanel } from "./components/NetworkReconPanel";

function App() {
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [consoleFocused, setConsoleFocused] = useState(false);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [events, setEvents] = useState<DashboardEvent[]>(() => [
    createDashboardEvent("System", "Dashboard online: local fixtures only"),
    createDashboardEvent("System", "Safety boundary confirmed: no sockets opened"),
  ]);
  const audioRef = useRef<DashboardAudio | null>(null);
  const manualConsoleRef = useRef<ManualConsoleHandle | null>(null);

  const audio = useMemo(() => {
    audioRef.current ??= createDashboardAudio();
    return audioRef.current;
  }, []);

  const addEvent = useCallback((source: DashboardEvent["source"], text: string) => {
    setEvents((current) => trimEvents([...current, createDashboardEvent(source, text)]));
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen();
      return;
    }

    void document.exitFullscreen();
  }, []);

  const resetAll = useCallback(() => {
    setResetToken((current) => current + 1);
    setEvents([
      createDashboardEvent("System", "Reset issued: all modules returned to offline start state"),
      createDashboardEvent("System", "Safety boundary confirmed: no sockets opened"),
    ]);
    audio.playSubmit();
  }, [audio]);

  const togglePaused = useCallback(() => {
    setPaused((current) => {
      const next = !current;
      addEvent("System", next ? "Simulation paused" : "Simulation resumed");
      return next;
    });
    audio.playKey();
  }, [addEvent, audio]);

  const toggleMuted = useCallback(() => {
    setMuted((current) => !current);
  }, []);

  const focusConsole = useCallback(() => {
    setConsoleOpen(true);
    setConsoleFocused(true);
    manualConsoleRef.current?.focus();
  }, []);

  useEffect(() => {
    audio.setMuted(muted);
  }, [audio, muted]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();

      if (event.code === "Space") {
        event.preventDefault();
        togglePaused();
        return;
      }

      if (key === "escape") {
        event.preventDefault();
        setConsoleFocused(false);
        manualConsoleRef.current?.blur();
        return;
      }

      if (key === "t" && !consoleFocused) {
        event.preventDefault();
        focusConsole();
        return;
      }

      if (key === "r") {
        event.preventDefault();
        resetAll();
        return;
      }

      if (key === "m") {
        event.preventDefault();
        toggleMuted();
        return;
      }

      if (key === "f") {
        event.preventDefault();
        toggleFullscreen();
        return;
      }

      if (!consoleFocused || !consoleOpen) {
        return;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        manualConsoleRef.current?.submit();
        return;
      }

      if (event.key === "Backspace") {
        event.preventDefault();
        manualConsoleRef.current?.backspace();
        return;
      }

      if (event.key.length === 1 || event.key === " ") {
        event.preventDefault();
        manualConsoleRef.current?.feedKey();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [consoleFocused, consoleOpen, focusConsole, resetAll, toggleFullscreen, toggleMuted, togglePaused]);

  return (
    <main className="dashboard-shell">
      <div className="dashboard-grid" aria-hidden="true" />
      <div className="dashboard-noise" aria-hidden="true" />

      <HeaderBar />
      <GlobalControls
        paused={paused}
        muted={muted}
        onPauseToggle={togglePaused}
        onReset={resetAll}
        onMuteToggle={toggleMuted}
        onFullscreen={toggleFullscreen}
        onConsoleOpen={focusConsole}
      />

      <section className="dashboard-main" aria-label="Offline cyber simulator modules">
        <NetworkReconPanel
          paused={paused}
          resetToken={resetToken}
          onEvent={(text) => addEvent("Recon", text)}
          onPulse={() => audio.playKey()}
        />
        <div className="dashboard-right-stack">
          <DataExtractionPanel
            paused={paused}
            resetToken={resetToken}
            onEvent={(text) => addEvent("Data", text)}
            onComplete={() => audio.playSuccess()}
          />
          <BreachTheaterPanel
            paused={paused}
            resetToken={resetToken}
            onEvent={(text) => addEvent("Breach", text)}
            onComplete={() => audio.playAlert()}
          />
        </div>
      </section>

      <EventTicker events={events} />

      <ManualConsole
        focused={consoleFocused}
        muted={muted}
        onAlertSound={() => audio.playAlert()}
        onCommandComplete={(command) => addEvent("System", `Manual console completed ${command}`)}
        onFocusChange={(focused) => {
          setConsoleFocused(focused);
          if (focused) {
            setConsoleOpen(true);
          }
        }}
        onOpenChange={(open) => {
          setConsoleOpen(open);
          if (!open) {
            setConsoleFocused(false);
          }
        }}
        onKeySound={() => audio.playKey()}
        onSubmitSound={() => audio.playSubmit()}
        onSuccessSound={() => audio.playSuccess()}
        open={consoleOpen}
        ref={manualConsoleRef}
      />
    </main>
  );
}

export default App;
