import { useCallback, useEffect, useRef, useState } from "react";

const BPM = 100;
const COUNTS_PER_LOOP = 16;
const STAGE_START = 0.19;
const STAGE_END = 0.315;
const FADE_OUT_SECONDS = 1.15;

function createFunkLoopBuffer(context) {
  const secondsPerCount = 60 / BPM;
  const duration = secondsPerCount * COUNTS_PER_LOOP;
  const sampleRate = context.sampleRate;
  const frameCount = Math.ceil(duration * sampleRate);
  const buffer = context.createBuffer(2, frameCount, sampleRate);
  const channels = [buffer.getChannelData(0), buffer.getChannelData(1)];
  let noiseSeed = 0x2f6e2b1;

  const noise = () => {
    noiseSeed = (noiseSeed * 1664525 + 1013904223) >>> 0;
    return (noiseSeed / 0xffffffff) * 2 - 1;
  };

  const mix = (frame, value, pan = 0) => {
    if (frame < 0 || frame >= frameCount) return;
    const left = Math.sqrt((1 - pan) * 0.5);
    const right = Math.sqrt((1 + pan) * 0.5);
    channels[0][frame] += value * left;
    channels[1][frame] += value * right;
  };

  const frameAtCount = (count) => Math.floor(count * secondsPerCount * sampleRate);

  const addKick = (count, strength = 1) => {
    const start = frameAtCount(count);
    const length = Math.floor(0.34 * sampleRate);
    let phase = 0;
    for (let index = 0; index < length; index += 1) {
      const time = index / sampleRate;
      const frequency = 44 + 112 * Math.exp(-time * 27);
      phase += (Math.PI * 2 * frequency) / sampleRate;
      const attack = Math.min(1, time * 180);
      const envelope = attack * Math.exp(-time * 14.5);
      const click = index < sampleRate * 0.008 ? noise() * (1 - index / (sampleRate * 0.008)) * 0.16 : 0;
      mix(start + index, (Math.sin(phase) * 0.88 + click) * envelope * strength, 0);
    }
  };

  const addSnare = (count, strength = 1) => {
    const start = frameAtCount(count);
    const length = Math.floor(0.24 * sampleRate);
    let previousNoise = 0;
    for (let index = 0; index < length; index += 1) {
      const time = index / sampleRate;
      const rawNoise = noise();
      const brightNoise = rawNoise - previousNoise * 0.66;
      previousNoise = rawNoise;
      const envelope = Math.min(1, time * 240) * Math.exp(-time * 18);
      const body = Math.sin(Math.PI * 2 * 186 * time) * Math.exp(-time * 25) * 0.34;
      mix(start + index, (brightNoise * 0.5 + body) * envelope * strength, index % 2 ? 0.08 : -0.08);
    }
  };

  const addClap = (count, strength = 1) => {
    const start = frameAtCount(count);
    [0, 0.012, 0.026].forEach((offset, burstIndex) => {
      const burstStart = start + Math.floor(offset * sampleRate);
      const length = Math.floor(0.09 * sampleRate);
      let previousNoise = 0;
      for (let index = 0; index < length; index += 1) {
        const time = index / sampleRate;
        const rawNoise = noise();
        const brightNoise = rawNoise - previousNoise * 0.78;
        previousNoise = rawNoise;
        const envelope = Math.min(1, time * 520) * Math.exp(-time * (45 + burstIndex * 6));
        mix(burstStart + index, brightNoise * envelope * 0.15 * strength, burstIndex % 2 ? 0.16 : -0.16);
      }
    });
  };

  const addHat = (count, open = false, strength = 1, pan = 0) => {
    const start = frameAtCount(count);
    const length = Math.floor((open ? 0.2 : 0.065) * sampleRate);
    let previousNoise = 0;
    for (let index = 0; index < length; index += 1) {
      const time = index / sampleRate;
      const rawNoise = noise();
      const brightNoise = rawNoise - previousNoise * 0.88;
      previousNoise = rawNoise;
      const envelope = Math.min(1, time * 420) * Math.exp(-time * (open ? 17 : 70));
      mix(start + index, brightNoise * envelope * 0.22 * strength, pan);
    }
  };

  const addBass = (count, frequency, countLength = 0.7, strength = 1) => {
    const start = frameAtCount(count);
    const length = Math.floor(countLength * secondsPerCount * sampleRate);
    let phase = 0;
    for (let index = 0; index < length; index += 1) {
      const time = index / sampleRate;
      phase += (Math.PI * 2 * frequency) / sampleRate;
      const attack = Math.min(1, time * 90);
      const envelope = attack * Math.exp(-time * 5.8) * Math.max(0, 1 - index / length);
      const tone = Math.sin(phase) + Math.sin(phase * 2) * 0.24 + Math.sin(phase * 3) * 0.08;
      mix(start + index, tone * envelope * 0.34 * strength, -0.04);
    }
  };

  const addGuitarChop = (count, strength = 1, pan = 0) => {
    const start = frameAtCount(count);
    const length = Math.floor(0.105 * sampleRate);
    const chord = [164.81, 220, 246.94, 329.63];
    for (let index = 0; index < length; index += 1) {
      const time = index / sampleRate;
      const envelope = Math.min(1, time * 320) * Math.exp(-time * 38);
      const tone = chord.reduce((sum, frequency, chordIndex) => (
        sum + Math.sin(Math.PI * 2 * frequency * time + chordIndex * 0.28)
      ), 0) / chord.length;
      const pick = index < sampleRate * 0.01 ? noise() * (1 - index / (sampleRate * 0.01)) * 0.18 : 0;
      mix(start + index, (tone * 0.28 + pick) * envelope * strength, pan);
    }
  };

  const addBrassStab = (count, strength = 1, pan = 0) => {
    const start = frameAtCount(count);
    const length = Math.floor(0.19 * sampleRate);
    const chord = [196, 246.94, 293.66, 392];
    for (let index = 0; index < length; index += 1) {
      const time = index / sampleRate;
      const attack = Math.min(1, time * 150);
      const envelope = attack * Math.exp(-time * 16) * Math.max(0, 1 - index / length);
      const tone = chord.reduce((sum, frequency, chordIndex) => {
        const phase = Math.PI * 2 * frequency * time;
        return sum + Math.sin(phase) + Math.sin(phase * 2 + chordIndex * 0.16) * 0.24;
      }, 0) / chord.length;
      mix(start + index, tone * envelope * 0.34 * strength, pan);
    }
  };

  const addSynthAccent = (count, frequency, strength = 1, pan = 0) => {
    const start = frameAtCount(count);
    const length = Math.floor(0.15 * sampleRate);
    for (let index = 0; index < length; index += 1) {
      const time = index / sampleRate;
      const envelope = Math.min(1, time * 230) * Math.exp(-time * 25);
      const phase = Math.PI * 2 * frequency * time;
      const tone = Math.sin(phase) * 0.72 + Math.sin(phase * 2) * 0.2 + Math.sin(phase * 3) * 0.08;
      mix(start + index, tone * envelope * 0.23 * strength, pan);
    }
  };

  const addTambourine = (count, strength = 1, pan = 0) => {
    const start = frameAtCount(count);
    const length = Math.floor(0.075 * sampleRate);
    let previousNoise = 0;
    for (let index = 0; index < length; index += 1) {
      const time = index / sampleRate;
      const rawNoise = noise();
      const metallicNoise = rawNoise - previousNoise * 0.94;
      previousNoise = rawNoise;
      const ring = Math.sin(Math.PI * 2 * 6200 * time) * 0.18 + Math.sin(Math.PI * 2 * 8300 * time) * 0.12;
      const envelope = Math.min(1, time * 620) * Math.exp(-time * 46);
      mix(start + index, (metallicNoise * 0.2 + ring) * envelope * strength, pan);
    }
  };

  [0, 1.75, 2.5, 3.25, 4, 5.5, 6.75, 7.5, 8, 9.75, 10.5, 11.5, 12, 13.5, 14.75]
    .forEach((count) => addKick(count, count === 12 ? 1.34 : count === 4 ? 1.18 : count >= 8 && count < 12 ? 0.84 : 1));
  [1, 3, 5, 7, 9, 11, 13, 15].forEach((count) => {
    const strength = count === 13 ? 1.12 : 0.94;
    addSnare(count, strength);
    addClap(count, strength);
  });
  for (let count = 0; count < COUNTS_PER_LOOP; count += 0.25) {
    const sixteenth = Math.round(count * 4) % 4;
    const open = count === 3.75 || count === 7.75 || count === 11.75 || count === 15.5;
    addHat(count, open, sixteenth === 0 ? 0.82 : sixteenth === 2 ? 0.56 : 0.38, sixteenth % 2 ? 0.18 : -0.18);
  }

  [
    [0, 41.2, 0.62, 1], [0.75, 49, 0.36, 0.76], [1.5, 55, 0.44, 0.86], [2.5, 61.74, 0.34, 0.72],
    [3.25, 49, 0.5, 0.84], [4, 41.2, 0.64, 1.12], [4.75, 55, 0.4, 0.78], [6, 61.74, 0.5, 0.88],
    [6.75, 55, 0.36, 0.72], [7.5, 49, 0.36, 0.78], [8, 41.2, 0.58, 0.9], [8.75, 49, 0.32, 0.72],
    [9.5, 55, 0.42, 0.84], [10.5, 65.41, 0.3, 0.7], [11.25, 61.74, 0.4, 0.8], [12, 41.2, 0.66, 1.22],
    [12.75, 55, 0.36, 0.76], [14, 61.74, 0.42, 0.86], [14.75, 49, 0.34, 0.76], [15.5, 55, 0.25, 0.64],
  ].forEach(([count, frequency, length, strength]) => addBass(count, frequency, length, strength));

  [0.5, 1.5, 2.75, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.75, 11.5, 12.5, 13.5, 14.5, 15.5]
    .forEach((count, index) => addGuitarChop(count, count === 12.5 ? 1.18 : 0.82, index % 2 ? 0.42 : -0.42));

  addBrassStab(4, 1.05, -0.08);
  addBrassStab(6.5, 0.72, 0.1);
  addBrassStab(12, 1.42, 0);
  addBrassStab(15, 0.78, 0.08);

  [[8.5, 329.63], [9.25, 392], [10.25, 293.66], [11.25, 440]]
    .forEach(([count, frequency], index) => addSynthAccent(count, frequency, index === 3 ? 1.12 : 0.88, index % 2 ? 0.34 : -0.34));

  for (let count = 12; count < 15.75; count += 0.5) {
    addTambourine(count, count % 1 === 0 ? 0.82 : 0.58, count % 1 === 0 ? -0.24 : 0.24);
  }

  channels.forEach((channel) => {
    for (let index = 0; index < channel.length; index += 1) {
      channel[index] = Math.tanh(channel[index] * 1.08) * 0.76;
    }
  });

  return buffer;
}

export function useFunkStageAudio(progress) {
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [supported] = useState(() => typeof window !== "undefined" && Boolean(window.AudioContext || window.webkitAudioContext));
  const contextRef = useRef(null);
  const bufferRef = useRef(null);
  const sourceRef = useRef(null);
  const gainRef = useRef(null);
  const stageActive = progress >= STAGE_START && progress < STAGE_END;

  const ensureContext = useCallback(() => {
    if (contextRef.current) return contextRef.current;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    const context = new AudioContextClass();
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.knee.value = 12;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.006;
    compressor.release.value = 0.18;
    compressor.connect(context.destination);
    contextRef.current = context;
    gainRef.current = { output: compressor, session: null };
    bufferRef.current = createFunkLoopBuffer(context);
    return context;
  }, []);

  const stopLoop = useCallback(() => {
    const context = contextRef.current;
    const source = sourceRef.current;
    const sessionGain = gainRef.current?.session;
    if (!context || !source || !sessionGain) {
      setPlaying(false);
      return;
    }
    const now = context.currentTime;
    sessionGain.gain.cancelScheduledValues(now);
    sessionGain.gain.setValueAtTime(sessionGain.gain.value, now);
    sessionGain.gain.linearRampToValueAtTime(0, now + FADE_OUT_SECONDS);
    try {
      source.stop(now + FADE_OUT_SECONDS + 0.03);
    } catch {
      // The source may already have stopped while the page was hidden.
    }
    sourceRef.current = null;
    gainRef.current.session = null;
    setPlaying(false);
  }, []);

  const startLoop = useCallback(async () => {
    if (sourceRef.current) return;
    const context = ensureContext();
    if (!context || !bufferRef.current) return;
    if (context.state === "suspended") await context.resume();
    const source = context.createBufferSource();
    const sessionGain = context.createGain();
    const now = context.currentTime;
    source.buffer = bufferRef.current;
    source.loop = true;
    sessionGain.gain.setValueAtTime(0, now);
    sessionGain.gain.linearRampToValueAtTime(0.34, now + 0.16);
    source.connect(sessionGain);
    sessionGain.connect(gainRef.current.output);
    source.onended = () => {
      source.disconnect();
      sessionGain.disconnect();
    };
    sourceRef.current = source;
    gainRef.current.session = sessionGain;
    source.start(now + 0.025);
    setPlaying(true);
  }, [ensureContext]);

  useEffect(() => {
    if (enabled && stageActive && document.visibilityState === "visible") startLoop();
    else stopLoop();
  }, [enabled, stageActive, startLoop, stopLoop]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") stopLoop();
      else if (enabled && stageActive) startLoop();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [enabled, stageActive, startLoop, stopLoop]);

  useEffect(() => () => {
    stopLoop();
    contextRef.current?.close();
  }, [stopLoop]);

  const toggle = useCallback(async () => {
    if (enabled) {
      setEnabled(false);
      stopLoop();
      return;
    }
    const context = ensureContext();
    if (!context) return;
    await context.resume();
    setEnabled(true);
  }, [enabled, ensureContext, stopLoop]);

  return { enabled, playing, stageActive, supported, toggle };
}
