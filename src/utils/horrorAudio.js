/**
 * horrorAudio.js
 * Synthesizes a cinematic horror sound effect using the browser's Web Audio API:
 * 1. Deep cinematic sub-bass impact (thud/drop)
 * 2. Faint supernatural whisper / breath formant
 * 3. Eerie distorted atmospheric tone (dissonant tritone chord with soft saturation)
 * 4. Short fading echo delay network
 *
 * Volume is strictly controlled (~0.35 max) to prevent loud screams or harsh frequencies.
 */

function createDistortionCurve(amount = 20) {
  const k = amount;
  const n_samples = 44100;
  const curve = new Float32Array(n_samples);
  const deg = Math.PI / 180;
  for (let i = 0; i < n_samples; ++i) {
    const x = (i * 2) / n_samples - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

export function playCinematicScareAudio(isSoundEnabled = true) {
  if (!isSoundEnabled || typeof window === 'undefined') {
    return { stop: () => {} };
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return { stop: () => {} };
  }

  let ctx;
  try {
    ctx = new AudioCtx();
  } catch {
    return { stop: () => {} };
  }

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.35, now);
  masterGain.connect(ctx.destination);

  // Echo / delay feedback network for short fading echo
  const delay = ctx.createDelay();
  delay.delayTime.setValueAtTime(0.18, now);

  const feedback = ctx.createGain();
  feedback.gain.setValueAtTime(0.32, now);

  const delayFilter = ctx.createBiquadFilter();
  delayFilter.type = 'lowpass';
  delayFilter.frequency.setValueAtTime(900, now);

  delay.connect(delayFilter);
  delayFilter.connect(feedback);
  feedback.connect(delay);
  delayFilter.connect(masterGain);

  // 1. Deep cinematic impact (sub-bass drop + transient)
  const subOsc = ctx.createOscillator();
  const subGain = ctx.createGain();
  const subFilter = ctx.createBiquadFilter();

  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime(88, now);
  subOsc.frequency.exponentialRampToValueAtTime(32, now + 0.55);

  subFilter.type = 'lowpass';
  subFilter.frequency.setValueAtTime(140, now);

  subGain.gain.setValueAtTime(0.001, now);
  subGain.gain.linearRampToValueAtTime(0.48, now + 0.04);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

  subOsc.connect(subFilter);
  subFilter.connect(subGain);
  subGain.connect(masterGain);
  subGain.connect(delay);

  subOsc.start(now);
  subOsc.stop(now + 1.3);

  // Transient impact click/thump (filtered noise burst)
  try {
    const bufferSize = Math.floor(ctx.sampleRate * 0.06);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(240, now);
    noiseFilter.Q.setValueAtTime(2.2, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.24, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    noise.start(now);
    noise.stop(now + 0.06);
  } catch {
    // Noise buffer fallback
  }

  // 2. Faint supernatural whisper (formant filtered sweeping noise + subtle whisper audio)
  try {
    const whisperBufSize = Math.floor(ctx.sampleRate * 1.2);
    const whisperBuf = ctx.createBuffer(1, whisperBufSize, ctx.sampleRate);
    const data = whisperBuf.getChannelData(0);
    for (let i = 0; i < whisperBufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.4;
    }
    const whisperSrc = ctx.createBufferSource();
    whisperSrc.buffer = whisperBuf;

    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(750, now);
    formant.frequency.linearRampToValueAtTime(1100, now + 0.6);
    formant.frequency.linearRampToValueAtTime(620, now + 1.2);
    formant.Q.setValueAtTime(4.5, now);

    const whisperGain = ctx.createGain();
    whisperGain.gain.setValueAtTime(0.001, now);
    whisperGain.gain.linearRampToValueAtTime(0.22, now + 0.2);
    whisperGain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

    whisperSrc.connect(formant);
    formant.connect(whisperGain);
    whisperGain.connect(masterGain);
    whisperGain.connect(delay);

    whisperSrc.start(now);
    whisperSrc.stop(now + 1.3);
  } catch {
    // Whisper fallback
  }

  // Also layer precached corridor whisper for organic human nuance
  let whisperAudioEl = null;
  try {
    whisperAudioEl = new Audio('/audio/corridor-whisper.wav');
    whisperAudioEl.volume = 0.22;
    whisperAudioEl.currentTime = 0;
    whisperAudioEl.play().catch(() => {});
  } catch {
    // Ignore element error
  }

  // 3. Eerie distorted atmospheric tone (detuned tritone dissonance + saturation)
  const oscTone1 = ctx.createOscillator();
  const oscTone2 = ctx.createOscillator();
  const toneGain = ctx.createGain();
  const shaper = ctx.createWaveShaper();
  const toneFilter = ctx.createBiquadFilter();

  oscTone1.type = 'triangle';
  oscTone1.frequency.setValueAtTime(174.6, now); // F3
  oscTone1.frequency.linearRampToValueAtTime(171.0, now + 1.4);

  oscTone2.type = 'sawtooth';
  oscTone2.frequency.setValueAtTime(246.9, now); // B3 (tritone dissonance)
  oscTone2.frequency.linearRampToValueAtTime(249.5, now + 1.4);

  toneFilter.type = 'lowpass';
  toneFilter.frequency.setValueAtTime(520, now);

  shaper.curve = createDistortionCurve(16);
  shaper.oversample = '2x';

  toneGain.gain.setValueAtTime(0.001, now);
  toneGain.gain.linearRampToValueAtTime(0.18, now + 0.12);
  toneGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

  oscTone1.connect(toneFilter);
  oscTone2.connect(toneFilter);
  toneFilter.connect(shaper);
  shaper.connect(toneGain);
  toneGain.connect(masterGain);
  toneGain.connect(delay);

  oscTone1.start(now);
  oscTone2.start(now);
  oscTone1.stop(now + 1.5);
  oscTone2.stop(now + 1.5);

  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    try {
      if (whisperAudioEl) {
        whisperAudioEl.pause();
        whisperAudioEl.currentTime = 0;
      }
      masterGain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      setTimeout(() => {
        try {
          ctx.close();
        } catch {}
      }, 80);
    } catch {}
  };

  // Auto close context when sound completes
  setTimeout(() => {
    if (!stopped) {
      stop();
    }
  }, 1900);

  return { stop };
}
