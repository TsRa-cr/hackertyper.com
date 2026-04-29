export type DashboardAudio = {
  playKey: () => void;
  playSubmit: () => void;
  playSuccess: () => void;
  playAlert: () => void;
  setMuted: (muted: boolean) => void;
};

type ToneOptions = {
  frequency: number;
  endFrequency?: number;
  gain: number;
  duration: number;
  type?: OscillatorType;
};

export const createDashboardAudio = (): DashboardAudio => {
  let context: AudioContext | null = null;
  let muted = false;

  const getContext = () => {
    if (!context) {
      context = new AudioContext();
    }

    if (context.state === "suspended") {
      void context.resume();
    }

    return context;
  };

  const playTone = ({ frequency, endFrequency, gain: volume, duration, type = "triangle" }: ToneOptions) => {
    if (muted) {
      return;
    }

    const audio = getContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency ?? frequency, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.01);
  };

  return {
    playKey: () => {
      playTone({
        frequency: 150 + Math.random() * 90,
        endFrequency: 90 + Math.random() * 70,
        gain: 0.038,
        duration: 0.045,
        type: Math.random() > 0.84 ? "square" : "triangle",
      });
    },
    playSubmit: () => {
      playTone({ frequency: 116, endFrequency: 74, gain: 0.065, duration: 0.09, type: "sine" });
    },
    playSuccess: () => {
      playTone({ frequency: 440, endFrequency: 660, gain: 0.044, duration: 0.12, type: "sine" });
    },
    playAlert: () => {
      playTone({ frequency: 220, endFrequency: 180, gain: 0.055, duration: 0.1, type: "sawtooth" });
    },
    setMuted: (nextMuted: boolean) => {
      muted = nextMuted;
    },
  };
};
