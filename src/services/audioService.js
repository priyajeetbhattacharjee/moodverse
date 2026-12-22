/**
 * MindCare - Audio Service
 * Provides gentle, synthesised acoustic feedback (singing bowl / chime)
 * using the Web Audio API without requiring any external audio files.
 * Respects user preferences and low-sensory mode.
 */

import { storageService } from './storageService.js';

class AudioService {
  constructor() {
    this.ctx = null;
  }

  _initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  isEnabled() {
    const prefs = storageService.getPreferences();
    return prefs.soundEnabled && !prefs.lowSensory;
  }

  /**
   * Gentle resonant bell/chime for breath transitions.
   * When forceOptIn is true, respects explicit per-exercise toggle rather than global default.
   */
  playBreathChime(frequency = 396, { forceOptIn = false } = {}) {
    if (!forceOptIn && !this.isEnabled()) return;
    if (forceOptIn && storageService.getPreferences().lowSensory) return;
    try {
      this._initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(frequency * 0.98, this.ctx.currentTime + 1.2);

      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.06, this.ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 1.5);
    } catch (e) {
      console.warn('[AudioService] Chime error:', e);
    }
  }

  /**
   * Soothing pop sound for Bubble Pop Calm
   */
  playBubblePop() {
    if (!this.isEnabled()) return;
    try {
      this._initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      const startFreq = 440 + Math.random() * 200;
      osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 1.5, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.12);
    } catch (e) {
      console.warn('[AudioService] Pop error:', e);
    }
  }

  /**
   * Gentle water droplet ripple sound
   */
  playRippleSound() {
    if (!this.isEnabled()) return;
    try {
      this._initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    } catch (e) {
      console.warn('[AudioService] Ripple sound error:', e);
    }
  }

  /**
   * Locally generated ambient soundscapes (zero external files, zero tracking, zero mic access).
   */
  _createNoiseBuffer(seconds = 3, type = 'pink') {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.0;
      }
    } else {
      // Pink-ish noise for natural rain & wind
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  _ensureSoundscapeMaster() {
    this._initContext();
    if (!this.ctx) return false;
    if (!this._soundscapeNodes) {
      this._soundscapeNodes = {};
    }
    if (!this._soundscapeMaster) {
      this._soundscapeMaster = this.ctx.createGain();
      this._soundscapeMaster.gain.value = 1;
      this._soundscapeMaster.connect(this.ctx.destination);
    }
    if (typeof this._soundscapeMuted !== 'boolean') {
      this._soundscapeMuted = false;
    }
    return true;
  }

  setSoundscapeChannel(channelId, volume0to1) {
    const vol = Math.min(1, Math.max(0, Number(volume0to1) || 0));
    if (vol <= 0.001) {
      this.stopSoundscapeChannel(channelId);
      return true;
    }
    try {
      if (!this._ensureSoundscapeMaster()) return false;
      const now = this.ctx.currentTime;

      if (!this._soundscapeNodes[channelId]) {
        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(0.0001, now);
        gainNode.connect(this._soundscapeMaster);
        const disposables = [];

        if (channelId === 'rain') {
          const src = this.ctx.createBufferSource();
          src.buffer = this._createNoiseBuffer(3, 'pink');
          src.loop = true;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 1400;
          src.connect(filter);
          filter.connect(gainNode);
          src.start();
          disposables.push(src);
        } else if (channelId === 'wind') {
          const src = this.ctx.createBufferSource();
          src.buffer = this._createNoiseBuffer(4, 'pink');
          src.loop = true;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 340;
          filter.Q.value = 1.6;
          const lfo = this.ctx.createOscillator();
          lfo.type = 'sine';
          lfo.frequency.value = 0.09;
          const lfoGain = this.ctx.createGain();
          lfoGain.gain.value = 140;
          lfo.connect(lfoGain);
          lfoGain.connect(filter.frequency);
          src.connect(filter);
          filter.connect(gainNode);
          src.start();
          lfo.start();
          disposables.push(src, lfo);
        } else if (channelId === 'stream') {
          const src = this.ctx.createBufferSource();
          src.buffer = this._createNoiseBuffer(3, 'brown');
          src.loop = true;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 620;
          filter.Q.value = 0.8;
          src.connect(filter);
          filter.connect(gainNode);
          src.start();
          disposables.push(src);
        } else if (channelId === 'tone') {
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          osc1.type = 'sine';
          osc2.type = 'sine';
          osc1.frequency.value = 174;
          osc2.frequency.value = 261;
          const subGain = this.ctx.createGain();
          subGain.gain.value = 0.14;
          osc1.connect(subGain);
          osc2.connect(subGain);
          subGain.connect(gainNode);
          osc1.start();
          osc2.start();
          disposables.push(osc1, osc2);
        } else {
          gainNode.disconnect();
          return false;
        }

        this._soundscapeNodes[channelId] = { gainNode, disposables, volume: vol };
      } else {
        this._soundscapeNodes[channelId].volume = vol;
      }

      const maxScale = channelId === 'tone' ? 0.35 : channelId === 'stream' ? 0.25 : 0.45;
      const target = this._soundscapeMuted ? 0.0001 : Math.max(0.0001, vol * maxScale);
      const node = this._soundscapeNodes[channelId].gainNode;
      node.gain.cancelScheduledValues(now);
      node.gain.setTargetAtTime(target, now, 0.08);
      return true;
    } catch (e) {
      console.warn('[AudioService] Soundscape channel error:', e);
      return false;
    }
  }

  setSoundscapeMuted(muted) {
    this._soundscapeMuted = Boolean(muted);
    if (!this.ctx || !this._soundscapeMaster) return;
    const now = this.ctx.currentTime;
    this._soundscapeMaster.gain.cancelScheduledValues(now);
    this._soundscapeMaster.gain.setTargetAtTime(this._soundscapeMuted ? 0.0001 : 1, now, 0.06);
  }

  stopSoundscapeChannel(channelId) {
    const entry = this._soundscapeNodes?.[channelId];
    if (!entry) return;
    try {
      const now = this.ctx?.currentTime || 0;
      entry.gainNode.gain.cancelScheduledValues(now);
      entry.gainNode.gain.setTargetAtTime(0.0001, now, 0.04);
      setTimeout(() => {
        entry.disposables.forEach((d) => {
          try { d.stop(); } catch { /* already stopped */ }
          try { d.disconnect(); } catch { /* ignore */ }
        });
        try { entry.gainNode.disconnect(); } catch { /* ignore */ }
      }, 150);
    } catch {
      // ignore teardown errors
    }
    delete this._soundscapeNodes[channelId];
  }

  stopAllSoundscapes() {
    if (!this._soundscapeNodes) return;
    Object.keys(this._soundscapeNodes).forEach((id) => this.stopSoundscapeChannel(id));
  }
}

export const audioService = new AudioService();
