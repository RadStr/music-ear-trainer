export interface Envelope {
  readonly attack: number;
  readonly decay: number;
  readonly sustain: number;
  readonly release: number;
}

export const DEFAULT_ENVELOPE: Envelope = {
  attack: 0.04,
  decay: 0,
  sustain: 1,
  release: 3.95,
};

export type PlayMethod = (
  context: AudioContext,
  frequency: number,
) => AudioScheduledSourceNode;

export interface PlayingAudio {
  readonly ready: Promise<void>;
  readonly release: () => void;
}
