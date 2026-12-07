/**
 * G&G Corsairs Charter — Balearic Downtempo Soundscape Engine
 * Synthesizes warm atmospheric pads, undulating analog basslines,
 * gentle acoustic plucks, and Mediterranean surf in pure Web Audio API.
 * Reacts dynamically to scroll depth (sub-aquatic low-pass sweep underwater).
 */
(function (global) {
  'use strict';

  class BalearicSoundEngine {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.masterGain = null;
      this.depthFilter = null;
      this.delayNodeL = null;
      this.delayNodeR = null;
      this.schedulerTimer = null;
      this.oceanSource = null;
      this.oceanLfo = null;
      this.stepIndex = 0;
      this.targetCutoff = 2400;
      this.bpm = 90;

      // Lush Balearic progression: Fmaj9 -> Dm9 -> Bbmaj7 -> C6(9)
      this.chords = [
        { bass: 87.31, pad: [174.61, 220.00, 261.63, 329.63, 392.00], arp: [349.23, 440.00, 523.25, 659.25, 783.99] },
        { bass: 73.42, pad: [146.83, 174.61, 220.00, 261.63, 329.63], arp: [293.66, 349.23, 440.00, 523.25, 659.25] },
        { bass: 58.27, pad: [116.54, 174.61, 220.00, 293.66, 349.23], arp: [233.08, 349.23, 440.00, 587.33, 698.46] },
        { bass: 65.41, pad: [130.81, 196.00, 220.00, 293.66, 329.63], arp: [261.63, 392.00, 440.00, 587.33, 659.25] }
      ];
    }

    initContext() {
      if (this.ctx) return;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master compressor to keep everything velvety
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 3;
      this.compressor.attack.value = 0.02;
      this.compressor.release.value = 0.25;

      // Scroll-reactive depth filter (underwater muffle effect)
      this.depthFilter = this.ctx.createBiquadFilter();
      this.depthFilter.type = 'lowpass';
      this.depthFilter.frequency.value = this.targetCutoff;
      this.depthFilter.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      // Stereo dotted-eighth Balearic echo bus
      this.echoBus = this.ctx.createGain();
      this.echoBus.gain.value = 0.34;

      const delayL = this.ctx.createDelay(2.0);
      const delayR = this.ctx.createDelay(2.0);
      delayL.delayTime.value = 0.333; // 8th note at 90bpm
      delayR.delayTime.value = 0.500; // dotted 8th

      const fbL = this.ctx.createGain();
      const fbR = this.ctx.createGain();
      fbL.gain.value = 0.34;
      fbR.gain.value = 0.30;

      const echoFilter = this.ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 1400;

      const merger = this.ctx.createChannelMerger(2);
      this.echoBus.connect(echoFilter);
      echoFilter.connect(delayL);
      echoFilter.connect(delayR);
      delayL.connect(fbR);
      fbR.connect(delayR);
      delayR.connect(fbL);
      fbL.connect(delayL);
      delayL.connect(merger, 0, 0);
      delayR.connect(merger, 0, 1);

      merger.connect(this.depthFilter);
      this.depthFilter.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.setupOceanBed();
    }

    setupOceanBed() {
      const bufferSize = this.ctx.sampleRate * 4;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.8;
      }

      this.oceanSource = this.ctx.createBufferSource();
      this.oceanSource.buffer = noiseBuffer;
      this.oceanSource.loop = true;

      const oceanFilter = this.ctx.createBiquadFilter();
      oceanFilter.type = 'bandpass';
      oceanFilter.frequency.value = 340;
      oceanFilter.Q.value = 0.55;

      const oceanGain = this.ctx.createGain();
      oceanGain.gain.value = 0.09;

      // Gentle 11-second wave swell LFO
      this.oceanLfo = this.ctx.createOscillator();
      this.oceanLfo.frequency.value = 0.09;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 180;
      this.oceanLfo.connect(lfoGain);
      lfoGain.connect(oceanFilter.frequency);

      this.oceanSource.connect(oceanFilter);
      oceanFilter.connect(oceanGain);
      oceanGain.connect(this.depthFilter);

      this.oceanSource.start();
      this.oceanLfo.start();
    }

    playPad(freqs, startTime, duration) {
      freqs.forEach((freq, idx) => {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 1.003, startTime);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(380, startTime);
        filter.frequency.exponentialRampToValueAtTime(980, startTime + duration * 0.45);
        filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

        const env = this.ctx.createGain();
        const peak = idx === 0 ? 0.055 : 0.036;
        env.gain.setValueAtTime(0.0001, startTime);
        env.gain.linearRampToValueAtTime(peak, startTime + 1.4);
        env.gain.setValueAtTime(peak * 0.85, startTime + duration - 1.2);
        env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        const pan = this.ctx.createStereoPanner();
        pan.pan.value = (idx % 2 === 0 ? -0.35 : 0.35) * (idx / freqs.length);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(env);
        env.connect(pan);
        pan.connect(this.depthFilter);
        pan.connect(this.echoBus);

        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(startTime + duration + 0.1);
        osc2.stop(startTime + duration + 0.1);
      });
    }

    playBass(freq, startTime, duration, accent) {
      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      sub.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      sub.frequency.setValueAtTime(freq * 0.5, startTime);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(accent ? 320 : 210, startTime);
      filter.frequency.exponentialRampToValueAtTime(110, startTime + duration);

      const env = this.ctx.createGain();
      const vol = accent ? 0.16 : 0.11;
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(vol, startTime + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      filter.connect(env);
      sub.connect(env);
      env.connect(this.depthFilter);

      osc.start(startTime);
      sub.start(startTime);
      osc.stop(startTime + duration + 0.05);
      sub.stop(startTime + duration + 0.05);
    }

    playAcousticPluck(freq, startTime, panPos) {
      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      osc.type = 'triangle';
      harmonic.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      harmonic.frequency.setValueAtTime(freq * 2, startTime);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, startTime);
      filter.frequency.exponentialRampToValueAtTime(480, startTime + 0.85);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.065, startTime + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.15);

      const harmGain = this.ctx.createGain();
      harmGain.gain.value = 0.25;

      const pan = this.ctx.createStereoPanner();
      pan.pan.value = panPos;

      osc.connect(filter);
      harmonic.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(env);
      env.connect(pan);
      pan.connect(this.depthFilter);
      pan.connect(this.echoBus);

      osc.start(startTime);
      harmonic.start(startTime);
      osc.stop(startTime + 1.25);
      harmonic.stop(startTime + 1.25);
    }

    scheduleStep() {
      if (!this.isPlaying || !this.ctx) return;
      const eighth = 60 / this.bpm / 2; // ~0.333s
      const barSteps = 16; // 2 bars per chord
      const chordIdx = Math.floor(this.stepIndex / barSteps) % this.chords.length;
      const stepInBar = this.stepIndex % barSteps;
      const chord = this.chords[chordIdx];
      const now = this.ctx.currentTime + 0.05;

      // Trigger pad on start of 2-bar chord
      if (stepInBar === 0) {
        this.playPad(chord.pad, now, eighth * barSteps);
      }

      // Warm undulating bassline pattern (syncopated Balearic groove)
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 8 || stepInBar === 14) {
        const bassNote = stepInBar === 14 ? chord.bass * 1.5 : chord.bass;
        this.playBass(bassNote, now, eighth * 2.4, stepInBar === 0 || stepInBar === 8);
      }

      // Gentle acoustic plucked notes
      const arpPattern = [0, -1, 2, 4, -1, 3, 1, -1, 2, -1, 4, 3, -1, 1, 0, -1];
      const notePick = arpPattern[stepInBar];
      if (notePick >= 0) {
        const freq = chord.arp[notePick % chord.arp.length];
        const panPos = ((stepInBar % 4) - 1.5) * 0.35;
        this.playAcousticPluck(freq, now, panPos);
      }

      this.stepIndex++;
      this.schedulerTimer = setTimeout(() => this.scheduleStep(), eighth * 1000);
    }

    async toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      } else {
        await this.start();
        return true;
      }
    }

    async start() {
      this.initContext();
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.isPlaying) return;
      this.isPlaying = true;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.75, now + 1.8);
      this.scheduleStep();
    }

    stop() {
      if (!this.ctx || !this.isPlaying) return;
      this.isPlaying = false;
      clearTimeout(this.schedulerTimer);
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.8);
    }

    /**
     * Adjusts acoustic warmth based on underwater depth (0 = surface, 1 = submerged)
     */
    setSubmerged(depthFactor) {
      if (!this.depthFilter || !this.ctx) return;
      const clamped = Math.max(0, Math.min(1, depthFactor));
      const cutoff = 2400 - clamped * 1920; // 2400Hz surface -> 480Hz submerged
      this.depthFilter.frequency.setTargetAtTime(cutoff, this.ctx.currentTime, 0.18);
    }
  }

  global.BalearicSoundEngine = BalearicSoundEngine;
})(window);
