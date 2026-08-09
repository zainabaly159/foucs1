import { Injectable, signal } from '@angular/core';

export interface AmbientTrack {
  id: string;
  name: string;
  icon: string;
  description: string;
  volume: number; // 0 to 1
  isPlaying: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AudioService {
  private audioCtx: AudioContext | null = null;
  private isBrowser = typeof window !== 'undefined';

  // Signals for sound tracks state
  readonly tracks = signal<AmbientTrack[]>([
    {
      id: 'rain',
      name: 'Gentle Rain',
      icon: 'water_drop',
      description: 'Soothing rain drops against a windowpane',
      volume: 0.6,
      isPlaying: false,
    },
    {
      id: 'ocean',
      name: 'Ocean Waves',
      icon: 'waves',
      description: 'Rhythmic, calm tidal swells on the shore',
      volume: 0.5,
      isPlaying: false,
    },
    {
      id: 'pink_noise',
      name: 'Deep Focus Noise',
      icon: 'graphic_eq',
      description: 'Consistent pink noise that masks background noise',
      volume: 0.4,
      isPlaying: false,
    },
    {
      id: 'forest',
      name: 'Forest Birds',
      icon: 'nature',
      description: 'Soft woodland breeze and subtle songbirds',
      volume: 0.5,
      isPlaying: false,
    },
    {
      id: 'fireplace',
      name: 'Warm Fireplace',
      icon: 'local_fire_department',
      description: 'Cozy crackling hearth and warm embers',
      volume: 0.5,
      isPlaying: false,
    },
  ]);

  readonly masterVolume = signal<number>(0.8);
  readonly isMuted = signal<boolean>(false);

  // Audio Node references
  private activeNodes = new Map<
    string,
    {
      gainNode: GainNode;
      stopFn: () => void;
    }
  >();

  private getAudioContext(): AudioContext | null {
    if (!this.isBrowser) return null;
    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  toggleTrack(trackId: string): void {
    const currentTracks = this.tracks();
    const target = currentTracks.find((t) => t.id === trackId);
    if (!target) return;

    if (target.isPlaying) {
      this.stopTrackNodes(trackId);
      this.tracks.update((list) =>
        list.map((t) => (t.id === trackId ? { ...t, isPlaying: false } : t))
      );
    } else {
      this.startTrackNodes(trackId, target.volume);
      this.tracks.update((list) =>
        list.map((t) => (t.id === trackId ? { ...t, isPlaying: true } : t))
      );
    }
  }

  setTrackVolume(trackId: string, volume: number): void {
    this.tracks.update((list) =>
      list.map((t) => (t.id === trackId ? { ...t, volume } : t))
    );
    const nodes = this.activeNodes.get(trackId);
    if (nodes && this.audioCtx) {
      const effectiveVol = this.isMuted() ? 0 : volume * this.masterVolume();
      nodes.gainNode.gain.setValueAtTime(effectiveVol, this.audioCtx.currentTime);
    }
  }

  setMasterVolume(vol: number): void {
    this.masterVolume.set(vol);
    this.updateAllGains();
  }

  toggleMute(): void {
    this.isMuted.update((m) => !m);
    this.updateAllGains();
  }

  stopAll(): void {
    this.tracks.update((list) => list.map((t) => ({ ...t, isPlaying: false })));
    for (const id of Array.from(this.activeNodes.keys())) {
      this.stopTrackNodes(id);
    }
  }

  private updateAllGains(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const master = this.masterVolume();
    const muted = this.isMuted();

    for (const [id, nodes] of Array.from(this.activeNodes.entries())) {
      const track = this.tracks().find((t) => t.id === id);
      const vol = track ? track.volume : 0.5;
      const effective = muted ? 0 : vol * master;
      nodes.gainNode.gain.setValueAtTime(effective, ctx.currentTime);
    }
  }

  private startTrackNodes(id: string, initialVol: number): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    // Clean up if already running
    this.stopTrackNodes(id);

    const masterGain = ctx.createGain();
    const effectiveVol = this.isMuted() ? 0 : initialVol * this.masterVolume();
    masterGain.gain.setValueAtTime(effectiveVol, ctx.currentTime);
    masterGain.connect(ctx.destination);

    let stopFn = () => {
      // default no-op
    };

    if (id === 'rain') {
      stopFn = this.createRainSynthesizer(ctx, masterGain);
    } else if (id === 'ocean') {
      stopFn = this.createOceanSynthesizer(ctx, masterGain);
    } else if (id === 'pink_noise') {
      stopFn = this.createPinkNoiseSynthesizer(ctx, masterGain);
    } else if (id === 'forest') {
      stopFn = this.createForestSynthesizer(ctx, masterGain);
    } else if (id === 'fireplace') {
      stopFn = this.createFireplaceSynthesizer(ctx, masterGain);
    }

    this.activeNodes.set(id, { gainNode: masterGain, stopFn });
  }

  private stopTrackNodes(id: string): void {
    const nodes = this.activeNodes.get(id);
    if (nodes) {
      try {
        nodes.stopFn();
      } catch {
        // ignore errors on node stop
      }
      this.activeNodes.delete(id);
    }
  }

  // --- Web Audio Generators ---

  private createNoiseBuffer(ctx: AudioContext, durationSec = 5): AudioBuffer {
    const bufferSize = ctx.sampleRate * durationSec;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Pink noise filter algorithm
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private createRainSynthesizer(ctx: AudioContext, output: GainNode): () => void {
    const noiseBuffer = this.createNoiseBuffer(ctx, 4);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, ctx.currentTime);

    src.connect(filter);
    filter.connect(output);
    src.start();

    // Random raindrops
    const interval = setInterval(() => {
      if (ctx.state !== 'running') return;
      const osc = ctx.createOscillator();
      const dropGain = ctx.createGain();
      osc.type = 'sine';
      const freq = 1200 + Math.random() * 1800;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.3, ctx.currentTime + 0.05);

      dropGain.gain.setValueAtTime(0.03, ctx.currentTime);
      dropGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);

      osc.connect(dropGain);
      dropGain.connect(output);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    }, 120);

    return () => {
      clearInterval(interval);
      src.stop();
      src.disconnect();
    };
  }

  private createOceanSynthesizer(ctx: AudioContext, output: GainNode): () => void {
    const noiseBuffer = this.createNoiseBuffer(ctx, 6);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, ctx.currentTime);

    // LFO for wave swells
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // ~8 sec swell
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(250, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    src.connect(filter);
    filter.connect(output);

    src.start();
    lfo.start();

    return () => {
      src.stop();
      lfo.stop();
      src.disconnect();
      lfo.disconnect();
    };
  }

  private createPinkNoiseSynthesizer(ctx: AudioContext, output: GainNode): () => void {
    const noiseBuffer = this.createNoiseBuffer(ctx, 5);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, ctx.currentTime);

    src.connect(filter);
    filter.connect(output);
    src.start();

    return () => {
      src.stop();
      src.disconnect();
    };
  }

  private createForestSynthesizer(ctx: AudioContext, output: GainNode): () => void {
    // Wind background
    const noiseBuffer = this.createNoiseBuffer(ctx, 5);
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(400, ctx.currentTime);
    windFilter.Q.setValueAtTime(2.0, ctx.currentTime);

    windSrc.connect(windFilter);
    windFilter.connect(output);
    windSrc.start();

    // Occasional bird chirps
    const interval = setInterval(() => {
      if (ctx.state !== 'running') return;
      if (Math.random() > 0.4) {
        const chirpCount = 2 + Math.floor(Math.random() * 3);
        const baseFreq = 2200 + Math.random() * 1200;

        for (let i = 0; i < chirpCount; i++) {
          const osc = ctx.createOscillator();
          const chirpGain = ctx.createGain();
          const startTime = ctx.currentTime + i * 0.08;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq, startTime);
          osc.frequency.linearRampToValueAtTime(baseFreq + 400, startTime + 0.04);
          osc.frequency.linearRampToValueAtTime(baseFreq - 200, startTime + 0.07);

          chirpGain.gain.setValueAtTime(0.04, startTime);
          chirpGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.07);

          osc.connect(chirpGain);
          chirpGain.connect(output);

          osc.start(startTime);
          osc.stop(startTime + 0.07);
        }
      }
    }, 2500);

    return () => {
      clearInterval(interval);
      windSrc.stop();
      windSrc.disconnect();
    };
  }

  private createFireplaceSynthesizer(ctx: AudioContext, output: GainNode): () => void {
    // Warm low rumble
    const noiseBuffer = this.createNoiseBuffer(ctx, 5);
    const rumbleSrc = ctx.createBufferSource();
    rumbleSrc.buffer = noiseBuffer;
    rumbleSrc.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.setValueAtTime(220, ctx.currentTime);

    rumbleSrc.connect(rumbleFilter);
    rumbleFilter.connect(output);
    rumbleSrc.start();

    // Fire crackles
    const interval = setInterval(() => {
      if (ctx.state !== 'running') return;
      if (Math.random() > 0.3) {
        const osc = ctx.createOscillator();
        const crackleGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(100 + Math.random() * 300, ctx.currentTime);

        crackleGain.gain.setValueAtTime(0.08, ctx.currentTime);
        crackleGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.02);

        osc.connect(crackleGain);
        crackleGain.connect(output);
        osc.start();
        osc.stop(ctx.currentTime + 0.02);
      }
    }, 100);

    return () => {
      clearInterval(interval);
      rumbleSrc.stop();
      rumbleSrc.disconnect();
    };
  }

  // --- Completion Victory Chime ---
  playCompletionChime(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [329.63, 415.3, 493.88, 659.25, 830.61]; // E4, G#4, B4, E5, G#5

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = now + idx * 0.12;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.18 * this.masterVolume(), startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.6);
    });
  }
}
