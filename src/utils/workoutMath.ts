import { WorkoutSession, WorkoutSet, ExerciseLog } from '../types/workout';

/**
 * Calculate Estimated 1 Rep Max using the standard Epley formula:
 * 1RM = weight * (1 + reps / 30)
 */
export function calculate1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weight * 10) / 10;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

/**
 * Parse a percentage string like "75%" or "60%" and compute exact suggested weight
 */
export function parseTargetPercent(percentStr?: string): { minPct: number; maxPct: number } | null {
  if (!percentStr) return null;
  const match = percentStr.match(/(\d+)(?:-\d+)?%/);
  if (!match) return null;
  const pct = parseInt(match[1], 10);
  return { minPct: pct, maxPct: pct };
}

export function computeSuggestedWeights(oneRepMax: number, percentStr?: string): { minKg: number; maxKg: number; display: string } | null {
  const p = parseTargetPercent(percentStr);
  if (!p || oneRepMax <= 0) return null;
  const exactKg = Math.round((oneRepMax * (p.minPct / 100)) / 0.5) * 0.5;
  return { minKg: exactKg, maxKg: exactKg, display: `${exactKg} кг` };
}

/**
 * Barbell Plate Calculator for loaded barbell
 * Standard Olympic bar: 20kg (or 15kg / custom)
 * Plates per side in kg: [25, 20, 15, 10, 5, 2.5, 1.25]
 */
export interface PlateBreakdown {
  weight: number;
  count: number;
  color: string;
}

export function calculatePlates(targetTotalWeight: number, barWeight = 20): {
  platesPerSide: PlateBreakdown[];
  actualTotalWeight: number;
  barWeight: number;
} {
  const targetPerSide = Math.max(0, (targetTotalWeight - barWeight) / 2);
  const availablePlates = [
    { weight: 25, color: '#ef4444' }, // Red
    { weight: 20, color: '#3b82f6' }, // Blue
    { weight: 15, color: '#eab308' }, // Yellow
    { weight: 10, color: '#22c55e' }, // Green
    { weight: 5, color: '#f97316' },  // Orange
    { weight: 2.5, color: '#06b6d4' }, // Cyan
    { weight: 1.25, color: '#94a3b8' } // Silver
  ];

  let remaining = targetPerSide;
  const platesPerSide: PlateBreakdown[] = [];

  for (const plate of availablePlates) {
    if (remaining >= plate.weight) {
      const count = Math.floor(remaining / plate.weight);
      if (count > 0) {
        platesPerSide.push({
          weight: plate.weight,
          count,
          color: plate.color
        });
        remaining -= count * plate.weight;
      }
    }
  }

  const loadedPerSide = platesPerSide.reduce((sum, p) => sum + p.weight * p.count, 0);
  const actualTotalWeight = barWeight + loadedPerSide * 2;

  return {
    platesPerSide,
    actualTotalWeight,
    barWeight
  };
}

/**
 * Tonnage & Stats calculation
 */
export function computeSessionStats(exercises: ExerciseLog[]): {
  totalTonnage: number;
  totalSets: number;
  totalReps: number;
} {
  let totalTonnage = 0;
  let totalSets = 0;
  let totalReps = 0;

  for (const ex of exercises) {
    for (const set of ex.sets) {
      if (set.completed) {
        totalSets++;
        totalReps += set.reps || 0;
        totalTonnage += (set.weight || 0) * (set.reps || 0);
      }
    }
  }

  return {
    totalTonnage: Math.round(totalTonnage),
    totalSets,
    totalReps
  };
}

/**
 * Format duration in seconds to "HH:MM:SS" or "MM:SS"
 */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

/**
 * Web Audio API synthesizer for timer chimes and beeps (works 100% offline without network)
 */
class SoundService {
  private ctx: AudioContext | null = null;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public playTick() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {}
  }

  public playTimerFinish() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Dual-tone pleasant gym bell chime
      const freqs = [587.33, 880, 1174.66]; // D5, A5, D6
      freqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.18, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.8);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.85);
      });
    } catch {}
  }

  public playSuccessFanfare() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const now = this.ctx.currentTime;
      notes.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0.15, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.1 + 0.5);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.55);
      });
    } catch {}
  }
}

export const sounds = new SoundService();
