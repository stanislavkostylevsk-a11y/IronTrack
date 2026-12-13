export type MuscleGroup =
  | 'Грудь'
  | 'Спина'
  | 'Ноги'
  | 'Плечи'
  | 'Бицепс'
  | 'Трицепс'
  | 'Пресс'
  | 'Трапеции'
  | 'Кардио / Другое';

export interface WorkoutSet {
  id: string;
  setNumber: number;
  weight: number; // in kg
  reps: number;
  targetReps?: number;
  targetPercent?: string; // e.g. "75-80%"
  completed: boolean;
  completedAt?: number;
  rpe?: number; // Rate of perceived exertion 6-10
  isWarmup?: boolean;
}

export interface ExerciseLog {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  targetDescription?: string; // e.g. "5х6 (75-80%)"
  sets: WorkoutSet[];
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  title: string;
  programName?: string;
  weekNumber?: number;
  dayNumber?: number;
  date: string; // ISO date string
  startTime: number;
  endTime?: number;
  durationSeconds: number;
  exercises: ExerciseLog[];
  totalTonnage: number; // total weight * reps
  totalSets: number;
  totalReps: number;
  status: 'active' | 'completed' | 'discarded';
  notes?: string;
  updatedAt: number;
}

export interface RoutineExerciseItem {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  defaultSets: number;
  defaultReps: number;
  targetPercent?: string;
  notes?: string;
}

export interface TrainingDayRoutine {
  id: string;
  week: number;
  day: number;
  dayTitle: string;
  exercises: RoutineExerciseItem[];
}

export interface TrainingProgram {
  id: string;
  title: string;
  description: string;
  weeksCount: number;
  daysPerWeek: number;
  days: TrainingDayRoutine[];
}

export interface PersonalRecord {
  exerciseName: string;
  maxWeight: number;
  repsAtMax: number;
  estimated1RM: number;
  date: string;
  workoutId?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  bodyWeightKg?: number;
  barbellWeightKg: number; // default 20kg Olympic bar
  restDurationSeconds: number; // default 90s
  soundEnabled: boolean;
  syncCode: string;
  oneRepMaxes: Record<string, number>; // exerciseName -> 1RM in kg
  lastSyncedAt?: number;
}
