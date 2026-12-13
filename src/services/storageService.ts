import { WorkoutSession, UserProfile, PersonalRecord, TrainingProgram } from '../types/workout';
import { PDF_PROGRAM, getInitialDemoWorkouts } from '../data/defaultProgram';
import { calculate1RM } from '../utils/workoutMath';

const STORAGE_KEY_WORKOUTS = 'irontrack_workouts_v2';
const STORAGE_KEY_ACTIVE = 'irontrack_active_workout_v2';
const STORAGE_KEY_PROFILE = 'irontrack_profile_v3';
const STORAGE_KEY_PROGRAM = 'irontrack_program_v2';
const STORAGE_KEY_PRS = 'irontrack_prs_v2';
const STORAGE_KEY_SYNC_QUEUE = 'irontrack_sync_queue_v2';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export class StorageService {
  private listeners: Set<() => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined') {
      // Clear legacy profile caches
      try {
        localStorage.removeItem('irontrack_profile_v2');
        localStorage.removeItem('irontrack_profile');
      } catch {}
    }
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    // Schedule notification on microtask to prevent updating parent components during render
    queueMicrotask(() => {
      this.listeners.forEach((fn) => {
        try {
          fn();
        } catch (e) {
          console.error(e);
        }
      });
    });
  }

  // Profile Management
  public getProfile(): UserProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEY_PROFILE);
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed.oneRepMaxes && 'Гиперэкстензия' in parsed.oneRepMaxes) {
          delete parsed.oneRepMaxes['Гиперэкстензия'];
          localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(parsed));
        }
        return parsed;
      }
    } catch {}
    const defaultProfile: UserProfile = {
      id: generateId(),
      name: 'Атлет',
      bodyWeightKg: 0,
      barbellWeightKg: 0,
      restDurationSeconds: 90,
      soundEnabled: true,
      syncCode: 'LOCAL',
      oneRepMaxes: {
        'Жим штанги лежа': 0,
        'Приседания гаак': 0,
        'Становая тяга': 0,
        'Румынская тяга': 0,
        'Жим платформы': 0,
        'Жим в хаммере вверх': 0,
        'Жим в хаммере вниз': 0,
        'Жим штанги лежа узким хватом': 0,
        'Жим ногами на бицепс': 0,
      }
    };
    try {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(defaultProfile));
    } catch {}
    return defaultProfile;
  }

  public clearProfileData(): UserProfile {
    const current = this.getProfile();
    const zeroedProfile: UserProfile = {
      ...current,
      bodyWeightKg: 0,
      barbellWeightKg: 0,
      oneRepMaxes: {
        'Жим штанги лежа': 0,
        'Приседания гаак': 0,
        'Становая тяга': 0,
        'Румынская тяга': 0,
        'Жим платформы': 0,
        'Жим в хаммере вверх': 0,
        'Жим в хаммере вниз': 0,
        'Жим штанги лежа узким хватом': 0,
        'Жим ногами на бицепс': 0,
      }
    };
    delete zeroedProfile.oneRepMaxes['Гиперэкстензия'];
    this.saveProfile(zeroedProfile);
    return zeroedProfile;
  }

  public saveProfile(profile: UserProfile, shouldNotify = true) {
    try {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
      if (shouldNotify) {
        this.notify();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Workouts
  public getWorkouts(): WorkoutSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY_WORKOUTS);
      if (data !== null) {
        return JSON.parse(data);
      }
    } catch {}
    // Initial state: 0 workouts (clean slate for the user)
    try {
      localStorage.setItem(STORAGE_KEY_WORKOUTS, JSON.stringify([]));
    } catch {}
    return [];
  }

  public saveWorkouts(workouts: WorkoutSession[], shouldNotify = true) {
    try {
      localStorage.setItem(STORAGE_KEY_WORKOUTS, JSON.stringify(workouts));
      this.updatePersonalRecordsFromWorkouts(workouts);
      if (shouldNotify) {
        this.notify();
      }
    } catch (err) {
      console.error(err);
    }
  }

  public addWorkout(workout: WorkoutSession) {
    const list = this.getWorkouts();
    const existingIndex = list.findIndex(w => w.id === workout.id);
    if (existingIndex >= 0) {
      list[existingIndex] = { ...workout, updatedAt: Date.now() };
    } else {
      list.unshift({ ...workout, updatedAt: Date.now() });
    }
    this.saveWorkouts(list, true);
  }

  public deleteWorkout(id: string) {
    const list = this.getWorkouts().filter(w => w.id !== id);
    this.saveWorkouts(list, true);
  }

  private normalizePercentString(str: string): string {
    return str.replace(/(\d+)-\d+%/g, '$1%').replace(/\b75%/g, '80%');
  }

  // Active workout session in real-time
  public getActiveWorkout(): WorkoutSession | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY_ACTIVE);
      if (data) {
        const parsed = JSON.parse(data);
        let changed = false;
        if (parsed.title) {
          const nextTitle = this.normalizePercentString(parsed.title);
          if (nextTitle !== parsed.title) {
            parsed.title = nextTitle;
            changed = true;
          }
        }
        if (parsed.exercises) {
          parsed.exercises.forEach((ex: any) => {
            if (ex.name === 'Гиперэкстензия') {
              if (ex.targetDescription && ex.targetDescription.includes('%')) {
                ex.targetDescription = '3х12';
                changed = true;
              }
              ex.sets?.forEach((s: any) => {
                if (s.targetPercent) {
                  delete s.targetPercent;
                  changed = true;
                }
              });
            } else {
              if (ex.targetDescription) {
                const nextDesc = this.normalizePercentString(ex.targetDescription);
                if (nextDesc !== ex.targetDescription) {
                  ex.targetDescription = nextDesc;
                  changed = true;
                }
              }
              ex.sets?.forEach((s: any) => {
                if (s.targetPercent) {
                  const nextPct = this.normalizePercentString(s.targetPercent);
                  if (nextPct !== s.targetPercent) {
                    s.targetPercent = nextPct;
                    changed = true;
                  }
                }
              });
            }
          });
        }
        if (changed) {
          localStorage.setItem(STORAGE_KEY_ACTIVE, JSON.stringify(parsed));
        }
        return parsed;
      }
    } catch {}
    return null;
  }

  public saveActiveWorkout(workout: WorkoutSession | null, shouldNotify = false) {
    try {
      if (workout) {
        localStorage.setItem(STORAGE_KEY_ACTIVE, JSON.stringify(workout));
      } else {
        localStorage.removeItem(STORAGE_KEY_ACTIVE);
      }
      if (shouldNotify) {
        this.notify();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Training Program (Default: PDF Program)
  public getProgram(): TrainingProgram {
    try {
      const data = localStorage.getItem(STORAGE_KEY_PROGRAM);
      if (data) {
        const parsed = JSON.parse(data);
        let changed = false;
        if (parsed.description && (/\d+-\d+%/.test(parsed.description) || parsed.description.includes('75%'))) {
          parsed.description = PDF_PROGRAM.description;
          changed = true;
        }
        parsed.days?.forEach((d: any) => {
          if (d.dayTitle) {
            const nextTitle = this.normalizePercentString(d.dayTitle);
            if (nextTitle !== d.dayTitle) {
              d.dayTitle = nextTitle;
              changed = true;
            }
          }
          d.exercises?.forEach((ex: any) => {
            if (ex.name === 'Гиперэкстензия') {
              if (ex.targetPercent) {
                delete ex.targetPercent;
                changed = true;
              }
            } else if (ex.targetPercent) {
              const nextPct = this.normalizePercentString(ex.targetPercent);
              if (nextPct !== ex.targetPercent) {
                ex.targetPercent = nextPct;
                changed = true;
              }
            }
          });
        });
        if (changed) {
          localStorage.setItem(STORAGE_KEY_PROGRAM, JSON.stringify(parsed));
        }
        return parsed;
      }
    } catch {}
    try {
      localStorage.setItem(STORAGE_KEY_PROGRAM, JSON.stringify(PDF_PROGRAM));
    } catch {}
    return PDF_PROGRAM;
  }

  public saveProgram(program: TrainingProgram, shouldNotify = true) {
    try {
      localStorage.setItem(STORAGE_KEY_PROGRAM, JSON.stringify(program));
      if (shouldNotify) {
        this.notify();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Personal Records
  public getPersonalRecords(): Record<string, PersonalRecord> {
    try {
      const data = localStorage.getItem(STORAGE_KEY_PRS);
      if (data) {
        return JSON.parse(data);
      }
    } catch {}
    const prs = this.recalculatePersonalRecords(this.getWorkouts());
    try {
      localStorage.setItem(STORAGE_KEY_PRS, JSON.stringify(prs));
    } catch {}
    return prs;
  }

  public savePersonalRecords(prs: Record<string, PersonalRecord>, shouldNotify = false) {
    try {
      localStorage.setItem(STORAGE_KEY_PRS, JSON.stringify(prs));
      if (shouldNotify) {
        this.notify();
      }
    } catch (err) {}
  }

  private recalculatePersonalRecords(workouts: WorkoutSession[]): Record<string, PersonalRecord> {
    const prs: Record<string, PersonalRecord> = {};

    for (const w of workouts) {
      if (w.status !== 'completed') continue;
      for (const ex of w.exercises) {
        for (const set of ex.sets) {
          if (!set.completed || !set.weight || !set.reps) continue;
          const current1RM = calculate1RM(set.weight, set.reps);
          const existing = prs[ex.name];

          if (!existing || current1RM > existing.estimated1RM || set.weight > existing.maxWeight) {
            prs[ex.name] = {
              exerciseName: ex.name,
              maxWeight: Math.max(existing?.maxWeight || 0, set.weight),
              repsAtMax: set.weight >= (existing?.maxWeight || 0) ? set.reps : existing.repsAtMax,
              estimated1RM: Math.max(existing?.estimated1RM || 0, current1RM),
              date: w.date,
              workoutId: w.id
            };
          }
        }
      }
    }

    return prs;
  }

  private updatePersonalRecordsFromWorkouts(workouts: WorkoutSession[]) {
    const updated = this.recalculatePersonalRecords(workouts);
    this.savePersonalRecords(updated);
  }

  // Backup / Export JSON
  public exportDataJSON(): string {
    const data = {
      profile: this.getProfile(),
      workouts: this.getWorkouts(),
      program: this.getProgram(),
      prs: this.getPersonalRecords(),
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    return JSON.stringify(data, null, 2);
  }

  // Import JSON
  public importDataJSON(jsonStr: string): boolean {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.workouts && Array.isArray(parsed.workouts)) {
        this.saveWorkouts(parsed.workouts);
      }
      if (parsed.profile) {
        this.saveProfile(parsed.profile);
      }
      if (parsed.program) {
        this.saveProgram(parsed.program);
      }
      if (parsed.prs) {
        this.savePersonalRecords(parsed.prs);
      }
      return true;
    } catch {
      return false;
    }
  }

  // Clear all workout data (reset training history to zero)
  public clearAllWorkoutHistory() {
    try {
      localStorage.setItem(STORAGE_KEY_WORKOUTS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEY_PRS, JSON.stringify({}));
      localStorage.removeItem(STORAGE_KEY_ACTIVE);
    } catch {}
    this.saveWorkouts([], false);
    this.savePersonalRecords({}, false);
    this.saveActiveWorkout(null, false);
    this.notify();
  }

  // Reset to initial clean state
  public resetToDefault() {
    try {
      localStorage.clear();
      localStorage.setItem(STORAGE_KEY_WORKOUTS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEY_PRS, JSON.stringify({}));
    } catch {}
    this.saveWorkouts([], false);
    this.savePersonalRecords({}, false);
    this.saveActiveWorkout(null, false);
    this.saveProgram(PDF_PROGRAM, false);
    this.getProfile();
    this.notify();
  }
}

export const storage = new StorageService();
