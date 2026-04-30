import * as Tone from "tone";

let isInitialized = false;

// Synths
let bgmSynth: Tone.PolySynth;
let sfxSynth: Tone.Synth;
let bumpSynth: Tone.MembraneSynth;
let stepSynth: Tone.NoiseSynth;

// Sequences
let bgmSequence: Tone.Sequence;

export async function initAudio() {
  if (isInitialized) return;
  await Tone.start();

  // 1. Setup BGM Synth (Retro Square wave)
  bgmSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "square" },
    envelope: { attack: 0.05, decay: 0.1, sustain: 0.3, release: 0.8 },
  }).toDestination();
  bgmSynth.volume.value = -15;

  // 2. Setup SFX Synths
  sfxSynth = new Tone.Synth({
    oscillator: { type: "triangle" },
    envelope: { attack: 0.01, decay: 0.1, sustain: 0.0, release: 0.1 },
  }).toDestination();
  sfxSynth.volume.value = -10;

  bumpSynth = new Tone.MembraneSynth({
    pitchDecay: 0.05,
    octaves: 2,
    oscillator: { type: "sine" },
    envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.1 },
  }).toDestination();
  bumpSynth.volume.value = -10;

  stepSynth = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.005, decay: 0.05, sustain: 0, release: 0.05 },
  }).toDestination();
  stepSynth.volume.value = -25;

  // 3. Create BGM Loop
  const melody = [
    ["C4", "E4"],
    null,
    ["G4", "C5"],
    null,
    ["A3", "C4"],
    null,
    ["E4", "A4"],
    null,
    ["F3", "A3"],
    null,
    ["C4", "F4"],
    null,
    ["G3", "B3"],
    ["B3", "D4"],
    ["D4", "F4"],
    ["G4", "B4"],
  ];

  bgmSequence = new Tone.Sequence(
    (time, chord) => {
      if (chord) {
        bgmSynth.triggerAttackRelease(chord, "8n", time);
      }
    },
    melody,
    "8n",
  );
  bgmSequence.loop = true;

  Tone.Transport.bpm.value = 120;
  bgmSequence.start(0);
  Tone.Transport.start();

  isInitialized = true;
}

export function playClick() {
  if (!isInitialized) return;
  sfxSynth.triggerAttackRelease("C5", "16n");
}

export function playBump() {
  if (!isInitialized) return;
  bumpSynth.triggerAttackRelease("C2", "8n");
}

export function playWin() {
  if (!isInitialized) return;
  const now = Tone.now();
  sfxSynth.triggerAttackRelease("C4", "16n", now);
  sfxSynth.triggerAttackRelease("E4", "16n", now + 0.1);
  sfxSynth.triggerAttackRelease("G4", "16n", now + 0.2);
  sfxSynth.triggerAttackRelease("C5", "8n", now + 0.3);
}

let lastStepTime = 0;
export function playStep() {
  if (!isInitialized) return;
  const now = Tone.now();
  if (now - lastStepTime > 0.3) {
    stepSynth.triggerAttackRelease("32n");
    lastStepTime = now;
  }
}
