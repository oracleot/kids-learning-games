import { useCallback } from 'react';

const PEN = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 659.26, 784.00];

function getAC() {
  if (!window.ac) {
    window.ac = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (window.ac.state === 'suspended') {
    window.ac.resume();
  }
  return window.ac;
}

function playNote(freq, start, dur, vol = 0.2, type = 'triangle') {
  const ac = getAC();
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.connect(env);
  env.connect(ac.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(vol, start + 0.025);
  env.gain.setValueAtTime(vol, start + dur * 0.55);
  env.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.start(start);
  osc.stop(start + dur + 0.01);
}

export function useAudio() {

  const playCorrectMelody = useCallback(() => {
    const ac = getAC();
    const t0 = ac.currentTime + 0.05;
    const seq = [
      [PEN[0], 0.00, 0.14],
      [PEN[2], 0.16, 0.14],
      [PEN[4], 0.32, 0.14],
      [PEN[5], 0.50, 0.28],
    ];
    seq.forEach(([f, off, dur]) => {
      playNote(f, t0 + off, dur, 0.22, 'triangle');
      playNote(f * 0.5, t0 + off, dur, 0.08, 'sine');
    });
  }, []);

  const playWrongSound = useCallback(() => {
    const ac = getAC();
    const t0 = ac.currentTime + 0.04;
    playNote(311.13, t0, 0.13, 0.16, 'sine');
    playNote(246.94, t0 + 0.18, 0.20, 0.12, 'sine');
  }, []);

  const playRoundWinMelody = useCallback(() => {
    const ac = getAC();
    const t0 = ac.currentTime + 0.05;
    const seq = [
      [PEN[0], 0.00, 0.10],
      [PEN[2], 0.12, 0.10],
      [PEN[4], 0.24, 0.10],
      [PEN[0], 0.38, 0.10],
      [PEN[2], 0.50, 0.10],
      [PEN[4], 0.62, 0.10],
      [PEN[5], 0.76, 0.36],
    ];
    seq.forEach(([f, off, dur]) => {
      playNote(f, t0 + off, dur, 0.22, 'triangle');
      playNote(f * 0.5, t0 + off, dur, 0.10, 'sine');
    });
  }, []);

  const playLetterTap = useCallback((idx) => {
    const ac = getAC();
    const t0 = ac.currentTime + 0.02;
    playNote(PEN[idx % PEN.length], t0, 0.13, 0.18, 'triangle');
  }, []);

  return { playCorrectMelody, playWrongSound, playRoundWinMelody, playLetterTap };
}