/**
 * Pure Web Audio API Christmas Music Box & Interactive Sound Effects Engine
 * Zero external audio assets required.
 */
(function (global) {
  'use strict';

  const NOTE_FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98
  };

  // Medley: "We Wish You a Merry Christmas" + "Jingle Bells" chorus
  // Format: [melodyNote, durationInBeats, bassNote (optional)]
  const MELODY_SEQUENCE = [
    // We Wish You a Merry Christmas
    ['D5', 1, 'G4'],
    ['G5', 1, 'B4'], ['G5', 0.5, null], ['A5', 0.5, null], ['G5', 0.5, null], ['Fs5', 0.5, null],
    ['E5', 1, 'C4'], ['E5', 1, null], ['E5', 1, null],
    ['A5', 1, 'A4'], ['A5', 0.5, null], ['B5', 0.5, null], ['A5', 0.5, null], ['G5', 0.5, null],
    ['Fs5', 1, 'D4'], ['D5', 1, null], ['D5', 1, null],
    ['B5', 1, 'G4'], ['B5', 0.5, null], ['C6', 0.5, null], ['B5', 0.5, null], ['A5', 0.5, null],
    ['G5', 1, 'E4'], ['E5', 1, null], ['D5', 0.5, null], ['D5', 0.5, null],
    ['E5', 1, 'C4'], ['A5', 1, 'D4'], ['Fs5', 1, 'D4'],
    ['G5', 2.5, 'G4'], [null, 0.5, null],

    // Jingle Bells Chorus
    ['E5', 1, 'C4'], ['E5', 1, null], ['E5', 2, 'G4'],
    ['E5', 1, 'C4'], ['E5', 1, null], ['E5', 2, 'G4'],
    ['E5', 1, 'C4'], ['G5', 1, null], ['C5', 1.5, 'E4'], ['D5', 0.5, null],
    ['E5', 3.5, 'C4'], [null, 0.5, null],
    ['F5', 1, 'F4'], ['F5', 1, null], ['F5', 1.5, 'A4'], ['F5', 0.5, null],
    ['F5', 1, 'C4'], ['E5', 1, null], ['E5', 1, 'G4'], ['E5', 0.5, null], ['E5', 0.5, null],
    ['E5', 1, 'D4'], ['D5', 1, null], ['D5', 1, 'G4'], ['E5', 1, null],
    ['D5', 2, 'G4'], ['G5', 2, 'B4'],

    // Jingle Bells Finale
    ['E5', 1, 'C4'], ['E5', 1, null], ['E5', 2, 'G4'],
    ['E5', 1, 'C4'], ['E5', 1, null], ['E5', 2, 'G4'],
    ['E5', 1, 'C4'], ['G5', 1, null], ['C5', 1.5, 'E4'], ['D5', 0.5, null],
    ['E5', 3.5, 'C4'], [null, 0.5, null],
    ['F5', 1, 'F4'], ['F5', 1, null], ['F5', 1.5, 'A4'], ['F5', 0.5, null],
    ['F5', 1, 'C4'], ['E5', 1, null], ['E5', 1, 'G4'], ['E5', 0.5, null], ['E5', 0.5, null],
    ['G5', 1, 'G4'], ['G5', 1, null], ['F5', 1, 'D4'], ['D5', 1, 'G4'],
    ['C5', 3.5, 'C4'], [null, 1.5, null]
  ];

  class ChristmasAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.delayNode = null;
      this.isPlaying = false;
      this.stepIndex = 0;
      this.timerId = null;
      this.tempo = 152; // BPM
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        return;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.42;

      // Soft ambient echo for dreamy music-box atmosphere
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.28;

      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.24;

      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 2600;

      this.delayNode.connect(wetFilter);
      wetFilter.connect(feedback);
      feedback.connect(this.delayNode);
      wetFilter.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
    }

    playMusicBoxTone(freq, startTime, duration = 1.1, velocity = 0.22) {
      if (!this.ctx || !freq) return;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Fundamental sine + bright metallic 2x/3x overtone
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(velocity * 0.28, startTime);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration * 0.42);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(velocity, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

      osc1.connect(gain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(gain);

      gain.connect(this.masterGain);
      gain.connect(this.delayNode);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.05);
      osc2.stop(startTime + duration + 0.05);
    }

    startMusic() {
      this.init();
      if (!this.ctx || this.isPlaying) return;
      this.isPlaying = true;
      this._scheduleNext();
    }

    stopMusic() {
      this.isPlaying = false;
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
    }

    toggleMusic() {
      if (this.isPlaying) {
        this.stopMusic();
        return false;
      }
      this.startMusic();
      return true;
    }

    _scheduleNext() {
      if (!this.isPlaying || !this.ctx) return;

      const [note, beats, bass] = MELODY_SEQUENCE[this.stepIndex];
      const beatSec = 60 / this.tempo;
      const stepDurationSec = beats * beatSec;
      const now = this.ctx.currentTime + 0.03;

      if (note && NOTE_FREQ[note]) {
        this.playMusicBoxTone(NOTE_FREQ[note], now, Math.max(0.8, stepDurationSec * 2.1), 0.19);
      }
      if (bass && NOTE_FREQ[bass]) {
        this.playMusicBoxTone(NOTE_FREQ[bass] * 0.5, now, Math.max(1.2, stepDurationSec * 2.5), 0.11);
      }

      this.stepIndex = (this.stepIndex + 1) % MELODY_SEQUENCE.length;
      this.timerId = setTimeout(() => this._scheduleNext(), stepDurationSec * 1000);
    }

    playIgniteChord() {
      this.init();
      if (!this.ctx) return;
      const chord = [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.B5, NOTE_FREQ.D6, NOTE_FREQ.G6];
      const now = this.ctx.currentTime;
      chord.forEach((f, idx) => {
        this.playMusicBoxTone(f, now + idx * 0.085, 1.9, 0.18);
      });
    }

    playStarChime() {
      this.init();
      if (!this.ctx) return;
      const notes = [NOTE_FREQ.G5, NOTE_FREQ.B5, NOTE_FREQ.D6, NOTE_FREQ.G6];
      const now = this.ctx.currentTime;
      notes.forEach((f, idx) => {
        this.playMusicBoxTone(f, now + idx * 0.055, 1.2, 0.14);
      });
    }

    playCardOpen() {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.playMusicBoxTone(NOTE_FREQ.E5, now, 1.1, 0.14);
      this.playMusicBoxTone(NOTE_FREQ.G5, now + 0.07, 1.2, 0.15);
      this.playMusicBoxTone(NOTE_FREQ.C6, now + 0.14, 1.5, 0.16);
    }

    playFireworkPop() {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;

      // Soft warm thump + sparkling top harmonics
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.24);

      const sparkleNotes = [NOTE_FREQ.C6, NOTE_FREQ.D6, NOTE_FREQ.E6, NOTE_FREQ.G6];
      const pick = sparkleNotes[Math.floor(Math.random() * sparkleNotes.length)];
      this.playMusicBoxTone(pick, now + 0.02, 0.7, 0.07);
    }
  }

  global.ChristmasAudioEngine = ChristmasAudioEngine;
})(window);
